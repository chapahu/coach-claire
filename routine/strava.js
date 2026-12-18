#!/usr/bin/env node
/* Coach Claire : lecture de ses courses sur Strava (API v3), pour le coach.
   Les identifiants ne sont JAMAIS dans Git : ils sont dans le dossier .strava-claire du profil Windows de Hugo
   (ou STRAVA_CLAIRE_DIR) :
     app.json    : { client_id, client_secret }, tapés par Claire (ou Hugo) avec « setup », jamais par Claude
     tokens.json : { access_token, refresh_token, expires_at, athlete }, écrit par « auth », renouvelé tout seul
     etat.json   : activités déjà vues par le coach et compteur d'appels (limites de Strava)
   Commandes (node routine/strava.js …) :
     setup                      Claire colle le Client ID et le Client Secret de son application Strava
     auth                       Claire autorise l'accès (activity:read_all) dans le navigateur ; le jeton est gardé
     lien  /  code "<adresse>"  plan B à distance : le lien d'autorisation à envoyer à Claire, puis l'adresse qu'elle renvoie
     moi                        qui est connecté (pour vérifier que c'est bien Claire)
     activites [--depuis AAAA-MM-JJ] [--n 30]   ses dernières activités, résumées
     nouvelles                  les courses pas encore vues par le coach (sort 0 si aucune)
     marquer <id> [<id>…]       le coach les a lues
     detail <id>                une activité en entier : km par km (splits_metric), tours, cardio, description, effort perçu
     streams <id>               les courbes (temps, distance, allure, cardio, altitude), si le détail ne suffit pas
     limites                    les appels utilisés (Strava, en lecture : 100 par 15 min, 1 000 par jour)
   Sortie : du JSON sur la sortie standard ; les messages sur la sortie d'erreur. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), http = require("http"), readline = require("readline");
const { execFile } = require("child_process");

const DIR = process.env.STRAVA_CLAIRE_DIR || path.join(os.homedir(), ".strava-claire");
const F = { app: path.join(DIR, "app.json"), tokens: path.join(DIR, "tokens.json"), etat: path.join(DIR, "etat.json") };
const API = "https://www.strava.com/api/v3";
const PORT = 8723, REDIRECT = `http://localhost:${PORT}/strava`;
const SCOPE = "read,activity:read_all";
// On s'arrête avant les limites de Strava (100 par 15 min, 1 000 par jour)
const MAX15 = 90, MAXJOUR = 900;

const say = (...a) => console.error(...a);
const out = x => process.stdout.write(JSON.stringify(x, null, 2) + "\n");
const read = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return null; } };
function write(f, x) { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(f, JSON.stringify(x, null, 2) + "\n", { mode: 0o600 }); }
function fail(msg, code = 1) { say("✗ " + msg); process.exit(code); }

/* ---------- Compteur d'appels ---------- */
function etat() { const e = read(F.etat) || {}; return { vus: Array.isArray(e.vus) ? e.vus : [], appels: Array.isArray(e.appels) ? e.appels : [], usage: e.usage || null }; }
function compter() {
  const e = etat(), now = Date.now();
  e.appels = e.appels.filter(t => now - t < 86400000);
  const q = e.appels.filter(t => now - t < 900000).length;
  if (q >= MAX15) fail(`Limite de Strava presque atteinte (${q} appels en 15 min) : réessaie dans un quart d'heure.`, 3);
  if (e.appels.length >= MAXJOUR) fail(`Limite de Strava presque atteinte (${e.appels.length} appels aujourd'hui) : réessaie demain.`, 3);
  e.appels.push(now);
  write(F.etat, e);
}

/* ---------- Jetons ---------- */
async function oauth(body) {
  const r = await fetch("https://www.strava.com/oauth/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) fail(`Strava refuse (${r.status}) : ${j.message || ""} ${JSON.stringify(j.errors || "")}`, 2);
  return j;
}
function appInfo() {
  const a = read(F.app);
  if (!a || !a.client_id || !a.client_secret) fail(`Pas d'application Strava : lance d'abord « node routine/strava.js setup » (voir docs/strava-claire.md).`, 2);
  return a;
}
async function accessToken() {
  const t = read(F.tokens);
  if (!t || !t.refresh_token) fail(`Claire n'a pas encore autorisé l'accès : lance « node routine/strava.js auth ».`, 2);
  if (t.access_token && t.expires_at * 1000 > Date.now() + 5 * 60000) return t.access_token;
  const a = appInfo();
  compter();
  const n = await oauth({ client_id: a.client_id, client_secret: a.client_secret, grant_type: "refresh_token", refresh_token: t.refresh_token });
  write(F.tokens, { ...t, access_token: n.access_token, refresh_token: n.refresh_token || t.refresh_token, expires_at: n.expires_at });
  return n.access_token;
}
async function get(p, q) {
  const tok = await accessToken();
  compter();
  const url = API + p + (q ? "?" + new URLSearchParams(q) : "");
  const r = await fetch(url, { headers: { Authorization: `Bearer ${tok}` } });
  const usage = r.headers.get("x-ratelimit-usage") || r.headers.get("x-readratelimit-usage");
  if (usage) { const e = etat(); e.usage = { usage, limite: r.headers.get("x-ratelimit-limit") || r.headers.get("x-readratelimit-limit"), le: new Date().toISOString() }; write(F.etat, e); }
  if (r.status === 401) fail("Strava refuse le jeton (401) : Claire a peut-être retiré l'accès. Relancer « auth ».", 2);
  if (r.status === 429) fail("Strava : trop d'appels (429). Réessayer dans un quart d'heure.", 3);
  if (!r.ok) fail(`Strava a répondu ${r.status} sur ${p}`, 1);
  return r.json();
}

/* ---------- Mise en forme ---------- */
const pace = (m, s) => { if (!(m > 0) || !(s > 0)) return ""; const t = Math.round(s / (m / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
const dur = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(r).padStart(2, "0"); };
const isRun = a => /Run/i.test(a.sport_type || a.type || "");
function resume(a) {
  return {
    id: a.id, date: String(a.start_date_local || "").slice(0, 10), heure: String(a.start_date_local || "").slice(11, 16),
    sport: a.sport_type || a.type, nom: a.name, distance_km: Math.round((a.distance || 0) / 10) / 100,
    duree: dur(a.moving_time), allure: pace(a.distance, a.moving_time) ? pace(a.distance, a.moving_time) + "/km" : "",
    denivele: a.total_elevation_gain != null ? Math.round(a.total_elevation_gain) : null,
    fc: a.average_heartrate ? Math.round(a.average_heartrate) : null, fc_max: a.max_heartrate || null,
    effort_percu: a.perceived_exertion || null, appareil: a.device_name || null, manuel: !!a.manual,
  };
}

/* ---------- Commandes ---------- */
function ask(q, hidden) {
  return new Promise(res => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stderr, terminal: true });
    if (hidden) rl._writeToOutput = s => { if (s.includes(q)) process.stderr.write(s); else process.stderr.write("*"); };
    rl.question(q, a => { rl.close(); if (hidden) process.stderr.write("\n"); res(a.trim()); });
  });
}
async function setup() {
  say("Application Strava de Claire (strava.com/settings/api). Ces deux valeurs restent sur ce PC, dans " + DIR + ".");
  const id = await ask("Client ID : "), secret = await ask("Client Secret : ", true);
  if (!/^\d+$/.test(id) || !/^[0-9a-f]{40}$/i.test(secret)) fail("Ce ne sont pas les valeurs de Strava (Client ID = un nombre, Client Secret = 40 caractères).");
  write(F.app, { client_id: id, client_secret: secret });
  say("✓ Enregistré. Étape suivante : node routine/strava.js auth");
}
async function auth() {
  const a = appInfo();
  const url = `https://www.strava.com/oauth/authorize?client_id=${a.client_id}&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT)}&approval_prompt=force&scope=${SCOPE}`;
  const code = await new Promise((res, rej) => {
    const srv = http.createServer((req, resp) => {
      const u = new URL(req.url, REDIRECT);
      if (u.pathname !== "/strava") { resp.writeHead(404); return resp.end(); }
      const c = u.searchParams.get("code"), err = u.searchParams.get("error"), scope = u.searchParams.get("scope") || "";
      resp.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      if (err || !c) { resp.end("<h2>Accès refusé.</h2><p>Tu peux fermer cette page.</p>"); srv.close(); return rej(new Error("accès refusé sur Strava")); }
      if (!scope.includes("activity:read_all")) { resp.end("<h2>Il manque une case.</h2><p>Coche « Voir les données de vos activités privées » et recommence.</p>"); srv.close(); return rej(new Error("la case des activités n'était pas cochée")); }
      resp.end("<h2>C'est bon, merci Claire !</h2><p>Le coach peut lire tes courses. Tu peux fermer cette page.</p>");
      srv.close(); res(c);
    }).listen(PORT, "127.0.0.1", () => {
      say("Claire se connecte à Strava et clique sur « Autoriser » dans la page qui s'ouvre. Sinon, ouvrir :\n" + url);
      execFile("cmd", ["/c", "start", "", url.replace(/&/g, "^&")], () => {});
    });
    setTimeout(() => { srv.close(); rej(new Error("pas de réponse en 10 minutes")); }, 600000).unref();
  }).catch(e => fail(e.message));
  await exchange(a, code);
}
// Plan B, à distance : Claire autorise sur son téléphone, tombe sur une page « introuvable » (localhost), copie
// l'adresse de cette page et l'envoie à Hugo, qui la colle : node routine/strava.js code "<adresse>" (valable quelques minutes)
async function codeColle(u) {
  const a = appInfo();
  let p; try { p = new URL(u).searchParams; } catch (e) { fail("Colle l'adresse entière de la page (elle commence par http://localhost)."); }
  if (!p.get("code")) fail("Pas de code dans cette adresse : Claire doit d'abord cliquer sur « Autoriser ».");
  if (!(p.get("scope") || "").includes("activity:read_all")) fail("La case des activités privées n'était pas cochée : recommencer l'autorisation.");
  await exchange(a, p.get("code"));
}
function lienAuth() {
  const a = appInfo();
  out({ lien: `https://www.strava.com/oauth/authorize?client_id=${a.client_id}&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT)}&approval_prompt=force&scope=${SCOPE}` });
}
async function exchange(a, code) {
  compter();
  const t = await oauth({ client_id: a.client_id, client_secret: a.client_secret, code, grant_type: "authorization_code" });
  const ath = t.athlete || {};
  write(F.tokens, { access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at, athlete: { id: ath.id, prenom: ath.firstname } });
  say(`✓ Accès autorisé pour ${ath.firstname || "?"} (athlète ${ath.id}). Le jeton se renouvelle tout seul.`);
}
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
async function activites(onlyNew) {
  const depuis = arg("depuis", onlyNew ? new Date(Date.now() - 21 * 86400000).toISOString().slice(0, 10) : null);
  const q = { per_page: Math.min(100, Number(arg("n", 30)) || 30) };
  if (depuis) q.after = Math.floor(new Date(depuis + "T00:00:00Z").getTime() / 1000) - 86400;
  let list = (await get("/athlete/activities", q)).map(resume);
  if (depuis) list = list.filter(a => a.date >= depuis);
  if (onlyNew) {
    const vus = new Set(etat().vus.map(String));
    list = list.filter(a => isRun({ sport_type: a.sport }) && !vus.has(String(a.id)));
    out(list);
    process.exit(list.length ? 0 : 10);   // 10 : rien de nouveau, le coach s'arrête
  }
  out(list);
}
function marquer(ids) {
  if (!ids.length) fail("Donne les id des activités lues.");
  const e = etat();
  e.vus = [...new Set([...e.vus.map(String), ...ids.map(String)])].slice(-500);
  write(F.etat, e);
  say(`✓ ${ids.length} activité(s) marquée(s) comme lue(s).`);
}
async function detail(id) {
  const a = await get(`/activities/${id}`, { include_all_efforts: "false" });
  out({
    ...resume(a), description: a.description || "", calories: a.calories || null, cadence: a.average_cadence ? Math.round(a.average_cadence * 2) : null,
    splits: (a.splits_metric || []).map(s => ({ km: s.split, distance_m: Math.round(s.distance), allure: pace(s.distance, s.moving_time), fc: s.average_heartrate ? Math.round(s.average_heartrate) : null, denivele: s.elevation_difference })),
    tours: (a.laps || []).map(l => ({ n: l.lap_index, distance_m: Math.round(l.distance), duree: dur(l.moving_time), allure: pace(l.distance, l.moving_time), fc: l.average_heartrate ? Math.round(l.average_heartrate) : null })),
  });
}
async function streams(id) {
  const s = await get(`/activities/${id}/streams`, { keys: "time,distance,velocity_smooth,heartrate,altitude,cadence", key_by_type: "true", resolution: arg("resolution", "medium") });
  const o = {};
  for (const [k, v] of Object.entries(s)) o[k] = v.data;
  out(o);
}
async function main() {
  const [cmd, ...rest] = process.argv.slice(2).filter((x, i, a) => !x.startsWith("--") && !(i > 0 && a[i - 1].startsWith("--")));
  switch (cmd) {
    case "setup": return setup();
    case "auth": return auth();
    case "lien": return lienAuth();
    case "code": if (!rest[0]) fail('code "<adresse de la page après Autoriser>"'); return codeColle(rest[0]);
    case "moi": { const a = await get("/athlete"); return out({ id: a.id, prenom: a.firstname, nom: a.lastname ? a.lastname[0] + "." : "", ville: a.city || "" }); }
    case "activites": return activites(false);
    case "nouvelles": return activites(true);
    case "marquer": return marquer(rest);
    case "detail": if (!rest[0]) fail("detail <id>"); return detail(rest[0]);
    case "streams": if (!rest[0]) fail("streams <id>"); return streams(rest[0]);
    case "limites": { const e = etat(), now = Date.now(); return out({ quinze_min: e.appels.filter(t => now - t < 900000).length, jour: e.appels.filter(t => now - t < 86400000).length, strava: e.usage }); }
    default: say(fs.readFileSync(__filename, "utf8").split("*/")[0].replace(/^#!.*\n\/\*\s?/, "")); process.exit(cmd ? 1 : 0);
  }
}
main().catch(e => fail(e && e.message || String(e)));
