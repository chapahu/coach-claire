/* Coach Claire : son plan « Semi de Paris · dimanche 7 mars 2027 », préparé par Hugo (docs/plan-claire.pdf),
   recopié mot pour mot : textes des séances (gras compris), km, phases et légende.
   - 14 semaines, du lundi 30 novembre 2026 au dimanche 7 mars 2027. Objectif 1h50, soit 5:13/km.
   - 3 séances par semaine : Vitesse / seuil (V), Allure semi / tempo (T), Sortie longue (L). Claire les fait
     dans l'ordre et aux jours qu'elle veut : pas de jour fixe (sauf la veille du semi et le semi lui-même).
   - Allures en min/km (pas de bpm) : EF = 6:05–6:45/km.
   - Règle du plan : pas de vitesse, de seuil ni d'allure semi la veille et le lendemain de son cours du jeudi
     (séances marquées dur: true).
   - montre : la fiche « Sur ta montre », dans l'ordre de l'appli Exercice → Séance personnalisée
     (échauffement, blocs d'effort et de récup, retour au calme). Elle se déduit du texte, sans rien ajouter.
   Les changements du coach ne modifient jamais ce plan : ils sont lus dans sport.json (run.seances). */
(function (root) {
  "use strict";

  const START = "2026-11-30";   // lundi de S1
  const RACE = "2027-03-07";
  const OBJECTIF = { temps: "1:50:00", allure: "5:13" };
  const EF = "6:05–6:45";        // allure de l'EF (footing facile), en min/km

  /* ---------- Dates ---------- */
  function addDays(iso, n) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }
  function daysBetween(a, b) {
    const t = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
    return Math.round((t(b) - t(a)) / 86400000);
  }
  const weekday = iso => (daysBetween(START, iso) % 7 + 7) % 7;   // 0 = lundi … 3 = jeudi … 6 = dimanche

  /* ---------- Fiche « Sur ta montre » ----------
     Une étape : { km } ou { m } (distance), { min } ou { s } (durée), ou { ouvert: true } ; a = allure :
     "EF" (plage 6:05–6:45), "lent" (footing lent, sans alerte), "5:13" (allure cible), "" (sans alerte).
     note : précision du plan (« relâchées », « jusqu'à 9 km »…).
     Fiche : { ech, blocs: [{ x: répétitions, pas: [{ type: "effort" | "recup", … }] }], calme } ;
     course: true pour le semi (Course en extérieur, pas de séance personnalisée). */
  const ef = (km, note) => note ? { km, a: "EF", note } : { km, a: "EF" };
  const lent = min => ({ type: "recup", min, a: "lent" });
  const eff = (o, a) => ({ type: "effort", ...o, a });
  const fiche = (ech, blocs, calme) => ({ ech, blocs, calme });
  const footing = km => ({ ech: null, blocs: [{ x: 1, pas: [{ type: "effort", km, a: "EF" }] }], calme: null });

  /* ---------- Le plan (mot pour mot) ----------
     Une semaine : n, d (lundi), du (dates du PDF), ph (phase), tag (allégée, pic…), km (total du PDF), s (3 séances).
     Une séance : [clé, lignes du PDF (HTML simple), km, dur, fiche montre, jour fixe?] */
  const W = [
    { n: "S1", d: "2026-11-30", du: "30 nov. → 6 déc.", ph: "base", km: 19, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>6 × 1' à 5:00</b> · récup 1'30 en footing lent", "<b>1 km EF</b> lent (retour au calme) = 5 km"], 5, true,
        fiche(ef(2), [{ x: 6, pas: [eff({ min: 1 }, "5:00"), lent(1.5)] }], ef(1))],
      ["T", ["<b>5 km EF</b>, tout en footing facile"], 5, false, footing(5)],
      ["L", ["<b>9 km EF</b>, tout en footing facile"], 9, false, footing(9)]] },
    { n: "S2", d: "2026-12-07", du: "7 déc. → 13 déc.", ph: "base", km: 23, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>6 × 2' à 4:40</b> · récup 1'30 en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 7 km"], 7, true,
        fiche(ef(2), [{ x: 6, pas: [eff({ min: 2 }, "4:40"), lent(1.5)] }], ef(1.5))],
      ["T", ["<b>6 km EF</b> en footing facile", "puis 4 lignes droites de 20\" relâchées", "(1 min de footing lent entre chaque)"], 6, false,
        fiche(ef(6), [{ x: 4, pas: [{ type: "effort", s: 20, a: "", note: "relâchées" }, lent(1)] }], null)],
      ["L", ["<b>10 km EF</b>, tout en footing facile"], 10, false, footing(10)]] },
    { n: "S3", d: "2026-12-14", du: "14 déc. → 20 déc.", ph: "base", km: 26, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>5 × 3' à 4:40</b> · récup 2' en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 8 km"], 8, true,
        fiche(ef(2), [{ x: 5, pas: [eff({ min: 3 }, "4:40"), lent(2)] }], ef(1.5))],
      ["T", ["<b>2.5 km EF</b> (échauffement)", "<b>15' à 5:27 (allure marathon)</b>", "<b>1.5 km EF</b> lent (retour au calme) = 7 km"], 7, true,
        fiche(ef(2.5), [{ x: 1, pas: [eff({ min: 15 }, "5:27")] }], ef(1.5))],
      ["L", ["<b>11 km EF</b>, tout en footing facile"], 11, false, footing(11)]] },
    { n: "S4", d: "2026-12-21", du: "21 déc. → 27 déc.", ph: "base", tag: "allégée", km: 21, s: [
      ["V", ["<b>2.5 km EF</b> (échauffement)", "<b>8 × 1' à 5:00</b> · récup 1' en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 7 km"], 7, true,
        fiche(ef(2.5), [{ x: 8, pas: [eff({ min: 1 }, "5:00"), lent(1)] }], ef(1.5))],
      ["T", ["<b>5 km EF</b>, tout en footing facile"], 5, false, footing(5)],
      ["L", ["<b>9 km EF</b>, tout en footing facile"], 9, false, footing(9)]] },
    { n: "S5", d: "2026-12-28", du: "28 déc. → 3 janv.", ph: "base", km: 28, s: [
      ["V", ["<b>2.5 km EF</b> (échauffement)", "<b>3 × 6' à 5:06</b> · récup 1'30 en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 8 km"], 8, true,
        fiche(ef(2.5), [{ x: 3, pas: [eff({ min: 6 }, "5:06"), lent(1.5)] }], ef(1.5))],
      ["T", ["<b>2.5 km EF</b> (échauffement)", "<b>20' à 5:27 (allure marathon)</b>", "<b>1.5 km EF</b> lent (retour au calme) = 8 km"], 8, true,
        fiche(ef(2.5), [{ x: 1, pas: [eff({ min: 20 }, "5:27")] }], ef(1.5))],
      ["L", ["<b>12 km EF</b>, tout en footing facile"], 12, false, footing(12)]] },
    { n: "S6", d: "2027-01-04", du: "4 janv. → 10 janv.", ph: "spe", km: 31, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>5 × 1000 m à 4:40</b> · récup 1'30 en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 9 km"], 9, true,
        fiche(ef(2), [{ x: 5, pas: [eff({ m: 1000 }, "4:40"), lent(1.5)] }], ef(1.5))],
      ["T", ["<b>1.5 km EF</b> (échauffement)", "<b>2 × 15' à 5:13 · récup 3' footing lent</b>", "<b>1 km EF</b> lent (retour au calme) = 9 km"], 9, true,
        fiche(ef(1.5), [{ x: 2, pas: [eff({ min: 15 }, "5:13"), lent(3)] }], ef(1))],
      ["L", ["<b>13 km EF</b>, tout en footing facile"], 13, false, footing(13)]] },
    { n: "S7", d: "2027-01-11", du: "11 janv. → 17 janv.", ph: "spe", km: 33, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>4 × 8' à 5:06</b> · récup 2' en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 11 km"], 11, true,
        fiche(ef(2), [{ x: 4, pas: [eff({ min: 8 }, "5:06"), lent(2)] }], ef(1.5))],
      ["T", ["<b>1.5 km EF</b> (échauffement)", "<b>3 × 10' à 5:13 · récup 2' footing lent</b>", "<b>1 km EF</b> lent (retour au calme) = 9 km"], 9, true,
        fiche(ef(1.5), [{ x: 3, pas: [eff({ min: 10 }, "5:13"), lent(2)] }], ef(1))],
      ["L", ["<b>10 km EF</b>, puis <b>4 km à 5:13</b> pour finir", "= 14 km"], 14, true,
        fiche(ef(10), [{ x: 1, pas: [eff({ km: 4 }, "5:13")] }], null)]] },
    { n: "S8", d: "2027-01-18", du: "18 janv. → 24 janv.", ph: "spe", tag: "allégée", km: 23, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>4 × 4' à 5:06</b> · récup 1'30 en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 7 km"], 7, true,
        fiche(ef(2), [{ x: 4, pas: [eff({ min: 4 }, "5:06"), lent(1.5)] }], ef(1.5))],
      ["T", ["<b>4 km EF</b>, tout en footing facile"], 4, false, footing(4)],
      ["L", ["<b>9 km EF</b>, puis <b>3 km à 5:13</b> pour finir", "= 12 km"], 12, true,
        fiche(ef(9), [{ x: 1, pas: [eff({ km: 3 }, "5:13")] }], null)]] },
    { n: "S9", d: "2027-01-25", du: "25 janv. → 31 janv.", ph: "spe", km: 34, s: [
      ["V", ["<b>1.5 km EF</b> (échauffement)", "<b>3 × 10' à 5:06</b> · récup 2' en footing lent", "<b>1 km EF</b> lent (retour au calme) = 9 km"], 9, true,
        fiche(ef(1.5), [{ x: 3, pas: [eff({ min: 10 }, "5:06"), lent(2)] }], ef(1))],
      ["T", ["<b>1.5 km EF</b> (échauffement)", "<b>3 × 12' à 5:13 · récup 2' footing lent</b>", "<b>1 km EF</b> lent (retour au calme) = 10 km"], 10, true,
        fiche(ef(1.5), [{ x: 3, pas: [eff({ min: 12 }, "5:13"), lent(2)] }], ef(1))],
      ["L", ["<b>3 km EF</b> · <b>3 km à 5:13</b> · 1,5 km EF · <b>3 km à 5:13</b> · 4,5 km EF", "= 15 km"], 15, true,
        fiche(ef(3), [{ x: 1, pas: [eff({ km: 3 }, "5:13"), { type: "recup", km: 1.5, a: "EF" }, eff({ km: 3 }, "5:13")] }], ef(4.5))]] },
    { n: "S10", d: "2027-02-01", du: "1 févr. → 7 févr.", ph: "spe", km: 35, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>5 × 1000 m à 4:40</b> · récup 1'30 en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 9 km"], 9, true,
        fiche(ef(2), [{ x: 5, pas: [eff({ m: 1000 }, "4:40"), lent(1.5)] }], ef(1.5))],
      ["T", ["<b>2 km EF</b> (échauffement)", "<b>30' d'affilée à 5:13 (allure semi)</b>", "<b>1.5 km EF</b> lent (retour au calme) = 9 km"], 9, true,
        fiche(ef(2), [{ x: 1, pas: [eff({ min: 30 }, "5:13")] }], ef(1.5))],
      ["L", ["<b>3 km EF</b> · <b>4 km à 5:13</b> · 1,5 km EF · <b>4 km à 5:13</b> · 3,5 km EF", "= 16 km"], 16, true,
        fiche(ef(3), [{ x: 1, pas: [eff({ km: 4 }, "5:13"), { type: "recup", km: 1.5, a: "EF" }, eff({ km: 4 }, "5:13")] }], ef(3.5))]] },
    { n: "S11", d: "2027-02-08", du: "8 févr. → 14 févr.", ph: "spe", tag: "pic", km: 36, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>5 × 1000 m à 5:00</b> · récup 2' en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 10 km"], 10, true,
        fiche(ef(2), [{ x: 5, pas: [eff({ m: 1000 }, "5:00"), lent(2)] }], ef(1.5))],
      ["T", ["<b>3 km EF</b> (échauffement)", "<b>15' d'affilée à 5:06 (seuil)</b>", "<b>2 km EF</b> lent (retour au calme) = 8 km"], 8, true,
        fiche(ef(3), [{ x: 1, pas: [eff({ min: 15 }, "5:06")] }], ef(2))],
      ["L", ["<b>4 km EF</b> · <b>10 km à 5:13</b> d'affilée · 4 km EF", "= 18 km (répétition générale)"], 18, true,
        fiche(ef(4), [{ x: 1, pas: [eff({ km: 10 }, "5:13")] }], ef(4))]] },
    { n: "S12", d: "2027-02-15", du: "15 févr. → 21 févr.", ph: "aff", km: 29, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>3 × 8' à 5:06</b> · récup 2' en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 9 km"], 9, true,
        fiche(ef(2), [{ x: 3, pas: [eff({ min: 8 }, "5:06"), lent(2)] }], ef(1.5))],
      ["T", ["<b>1.5 km EF</b> (échauffement)", "<b>2 × 10' à 5:13 · récup 2' footing lent</b>", "<b>1 km EF</b> lent (retour au calme) = 7 km"], 7, true,
        fiche(ef(1.5), [{ x: 2, pas: [eff({ min: 10 }, "5:13"), lent(2)] }], ef(1))],
      ["L", ["<b>4 km EF</b> · <b>6 km à 5:13</b> · 4 km EF", "= 14 km"], 14, true,
        fiche(ef(4), [{ x: 1, pas: [eff({ km: 6 }, "5:13")] }], ef(4))]] },
    { n: "S13", d: "2027-02-22", du: "22 févr. → 28 févr.", ph: "aff", km: 23, s: [
      ["V", ["<b>2 km EF</b> (échauffement)", "<b>4 × 1000 m à 5:00</b> · récup 2' en footing lent", "<b>1.5 km EF</b> lent (retour au calme) = 8 km"], 8, true,
        fiche(ef(2), [{ x: 4, pas: [eff({ m: 1000 }, "5:00"), lent(2)] }], ef(1.5))],
      ["T", ["<b>2 km EF</b> (échauffement)", "<b>15' d'affilée à 5:13 (allure semi)</b>", "<b>1 km EF</b> lent (retour au calme) = 6 km"], 6, true,
        fiche(ef(2), [{ x: 1, pas: [eff({ min: 15 }, "5:13")] }], ef(1))],
      ["L", ["<b>3 km EF</b>, puis 3 × (<b>2' à 5:13</b> + 2' footing lent),", "puis EF jusqu'à 9 km"], 9, true,
        fiche(ef(3), [{ x: 3, pas: [eff({ min: 2 }, "5:13"), lent(2)] }], { ouvert: true, a: "EF", note: "jusqu'à 9 km" })]] },
    { n: "S14", d: "2027-03-01", du: "1 mars → 7 mars", ph: "semi", tag: "semaine du semi", km: 30, s: [
      ["V", ["<b>2.5 km EF</b> (échauffement)", "<b>4 × 1' à 5:00</b> · récup 1'30 en footing lent", "<b>2 km EF</b> lent (retour au calme) = 6 km"], 6, true,
        fiche(ef(2.5), [{ x: 4, pas: [eff({ min: 1 }, "5:00"), lent(1.5)] }], ef(2))],
      ["T", ["<b>3 km EF</b> très facile + 3 lignes droites de 15\"", "(la veille du semi)"], 3, false,
        fiche(ef(3, "très facile"), [{ x: 3, pas: [{ type: "effort", s: 15, a: "" }] }], null), "2027-03-06"],
      ["L", ["<b>SEMI DE PARIS</b> · dimanche 7 mars", "<b>21,1 km à 5:13</b> en moyenne"], 21.1, true,
        { course: true, km: 21.1, a: "5:13" }, RACE]] },
  ];

  const KINDS = { V: "Vitesse / seuil", T: "Allure semi / tempo", L: "Sortie longue" };
  const SHORT = { V: "Vitesse", T: "Tempo", L: "Longue" };
  // Couleur de la page (classes c-Q, c-TEST, c-SL, c-RACE du design de Théo)
  const TYPE = { V: "Q", T: "TEST", L: "SL" };
  const PHASES = {   // les 4 couleurs de la légende du PDF (bleu, orange, vert, rouge), aux teintes de la page
    base: { nom: "Base", couleur: "#6FA8F5" },
    spe: { nom: "Spécifique", couleur: "#FFA24D" },
    aff: { nom: "Affûtage", couleur: "#5DD39E" },
    semi: { nom: "Semaine du semi", couleur: "#FF6B6B" },
  };

  /* ---------- Textes du plan (mot pour mot) ---------- */
  const TEXT = {
    title: "Plan Semi de Paris · dimanche 7 mars 2027",
    sub: "Objectif 1h50 · 5:13/km · 3 séances par semaine, dans l'ordre et aux jours que tu veux",
    legend: "<b>EF</b> = footing facile à 6:05-6:45/km (tu peux parler) · <b>footing lent</b> = encore plus tranquille, sans marcher · allures en min/km · km total = échauffement + séance + retour au calme · évite les séances de vitesse, de seuil ou d'allure semi la veille et le lendemain du cours du jeudi. Bleu : base · Orange : spécifique · Vert : affûtage · Rouge : semaine du semi.",
    foot: "Barre chaque séance une fois faite",
  };

  /* ---------- Séances ---------- */
  const weekKm = w => w.km;                               // le total écrit dans le PDF
  const weekKmSum = w => w.s.reduce((a, s) => a + s[2], 0); // la somme des 3 séances (contrôle)
  // Index de la semaine (0 = S1) ; -1 avant le plan, W.length après
  function weekIndex(date) {
    const days = daysBetween(START, date);
    if (days < 0) return -1;
    return Math.min(W.length, Math.floor(days / 7));
  }
  const sessionId = (wi, k) => W[wi].n + "-" + k;          // « S3-L » : clé de run.seances dans sport.json
  function session(wi, s) {
    const w = W[wi];
    const race = s[5] === RACE;
    return { id: sessionId(wi, s[0]), week: w.n, wi, kind: s[0], kindName: race ? "Le semi" : KINDS[s[0]], short: race ? "Semi" : SHORT[s[0]],
      type: race ? "RACE" : TYPE[s[0]], lines: s[1], text: s[1].join("<br>"), km: s[2], dur: s[3], montre: s[4], date: s[5] || null, ph: w.ph };
  }
  const weekSessions = wi => W[wi] ? W[wi].s.map(s => session(wi, s)) : [];
  function sessionById(id) {
    const m = String(id || "").match(/^S(\d+)-([VTL])$/);
    if (!m || !W[m[1] - 1]) return null;
    return weekSessions(m[1] - 1).find(s => s.kind === m[2]) || null;
  }
  // Fait : run.seances[id].fait_le (date de la course Strava reliée par le coach)
  // statut (écrit par le coach) : "fait", "partiel" ou "manqué" ; fait_le suffit pour « fait »
  const statusOf = (s, seances) => { const a = (seances || {})[s.id] || {}; return a.statut === "manqué" ? "miss" : a.statut === "partiel" ? "part" : a.fait_le || a.statut === "fait" ? "ok" : ""; };
  const isDone = (s, seances) => ["ok", "part"].includes(statusOf(s, seances));
  // La prochaine séance à faire : la première ni faite ni manquée de la semaine, dans l'ordre du plan
  function nextSession(date, seances) {
    const wi = weekIndex(date);
    if (wi < 0) return weekSessions(0)[0];
    if (wi >= W.length) return null;
    return weekSessions(wi).find(s => !statusOf(s, seances)) || null;
  }

  /* ---------- Son planning et la règle du cours du jeudi ----------
     Une séance dure (vitesse, seuil, allure semi) ne se fait pas la veille (mercredi) ni le lendemain (vendredi)
     de son cours du jeudi. Le planning durable vient de sport.json → run.planning, écrit par le coach :
     { jours_cours: ["jeu"] (le jour de son cours, jeudi par défaut), jours_off: ["lun", …] (jours où elle ne court
     jamais), depuis?, jusqu_au?, pourquoi }. Les changements d'une fois passent par run.seances (« ↻ Changée »). */
  const DAYKEY = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  const dayNum = d => typeof d === "number" ? d : DAYKEY.indexOf(String(d).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 3));
  let PLANNING = { cours: [3], off: [], depuis: START, jusqu: null, pourquoi: "" };
  function setPlanning(p) {
    p = p && typeof p === "object" ? p : {};
    const days = a => [...new Set((Array.isArray(a) ? a : []).map(dayNum))].filter(d => d >= 0 && d <= 6).sort();
    PLANNING = { cours: Array.isArray(p.jours_cours) ? days(p.jours_cours) : [3], off: days(p.jours_off),
      depuis: ISO.test(p.depuis) ? p.depuis : START, jusqu: ISO.test(p.jusqu_au) ? p.jusqu_au : null, pourquoi: typeof p.pourquoi === "string" ? p.pourquoi : "" };
    return PLANNING;
  }
  const planningOn = date => date >= PLANNING.depuis && (!PLANNING.jusqu || date <= PLANNING.jusqu);
  // Pas de vitesse / seuil / allure semi ce jour-là (veille ou lendemain de son cours) ?
  const nearCours = date => PLANNING.cours.some(c => { const d = weekday(date); return d === (c + 6) % 7 || d === (c + 1) % 7; });
  function dayOk(s, date) {
    if (s.date) return date === s.date;
    if (planningOn(date) && PLANNING.off.includes(weekday(date))) return false;
    return !s.dur || !nearCours(date);
  }
  // Les jours qui restent cette semaine (à partir de from) où la séance peut se faire
  function daysFor(s, from) {
    const w = W[s.wi], out = [];
    for (let k = 0; k < 7; k++) { const d = addDays(w.d, k); if (d >= from && dayOk(s, d)) out.push(d); }
    return out;
  }

  /* ---------- Les séances faites (sport.json → run.seances), pour le renfo ----------
     sessionOn(date) : la séance courue ce jour-là ({ type: "Q" | "SL" | "EF" … }), sinon null. */
  let SEANCES = {};
  function setSeances(m) { SEANCES = m && typeof m === "object" ? m : {}; }
  function sessionOn(date) {
    for (let wi = 0; wi < W.length; wi++) for (const s of weekSessions(wi)) {
      const a = SEANCES[s.id] || {};
      if (a.fait_le === date || (!a.fait_le && a.jour === date) || (s.date === date)) return { ...s, type: s.type === "RACE" ? "RACE" : s.kind === "L" ? "SL" : s.dur ? "Q" : "EF" };
    }
    return null;
  }
  const renfoOn = () => null;   // pas de jour fixe pour le renfo : 2 séances par semaine, quand elle veut

  /* ---------- La séance réelle ----------
     Quand le coach change une séance (sport.json → run.seances[id].changement, avec « Pourquoi : … » ou pourquoi),
     la page montre la nouvelle, avec « ↻ Changée » et la raison. Le coach peut écrire km, dur et montre lui-même.
     Le texte du plan (W), lui, ne change jamais. */
  function actual(s, a) {
    if (!s) return null;
    a = a && typeof a === "object" ? a : {};
    const ch = String(a.changement || "").trim();
    if (!ch) return { ...s, changed: false, why: "" };
    const m = ch.match(/^([\s\S]*?)\s*Pourquoi\s*:\s*([\s\S]*)$/i);
    const text = String(m ? m[1] : ch).replace(/[,;]?\s*(au lieu d|à la place d)[\s\S]*$/i, "").trim().replace(/[\s.]+$/, "");
    const km = Number.isFinite(Number(a.km)) && a.km !== "" && a.km !== null ? Number(a.km) : s.km;
    const why = String(a.pourquoi || (m ? m[2] : "")).trim().replace(/^./, c => c.toUpperCase());
    return { ...s, lines: text.split(/\n/), text: text.replace(/\n/g, "<br>"), km, dur: typeof a.dur === "boolean" ? a.dur : s.dur,
      montre: a.montre && typeof a.montre === "object" ? a.montre : null, changed: true, why };
  }

  /* ---------- Ce que le coach écrit sur une course (efforts de sport.json), repris de Coach Théo ---------- */
  const toSec = (m, s) => Number(m) * 60 + Number(s);
  function analysisParts(text) {
    return String(text || "").trim().split(/\n\s*\n/).filter(Boolean).map(p => {
      const m = p.match(/^\*\*(.+?)\*\*\s*:?\s*([\s\S]*)$/);
      return m ? { t: m[1].trim(), x: m[2].trim() } : { t: "", x: p.trim() };
    });
  }
  function effortSplits(e) {
    e = e || {};
    let v = Array.isArray(e.splits) ? e.splits.map(x => { const p = String(x).match(/^(\d{1,2}):(\d{2})$/); return p ? toSec(p[1], p[2]) : null; }).filter(x => x !== null) : [];
    if (!v.length) {
      const sec = analysisParts(e.analyse).find(p => /km par km/i.test(p.t));
      if (sec) v = [...sec.x.matchAll(/\b(\d{1,2}):(\d{2})\b/g)].map(m => toSec(m[1], m[2])).filter(x => x > 150 && x < 600)
        .slice(0, Math.round(Number(e.distance_km) || 0) + 1);
    }
    return v.length >= 3 ? v : null;
  }
  function effortFc(e) {
    e = e || {};
    if (Number(e.fc) > 0) return Number(e.fc);
    const m = String(e.analyse || "").match(/FC moyenne (\d{2,3})/i);
    return m ? Number(m[1]) : null;
  }

  const api = {
    START, RACE, OBJECTIF, EF, W, KINDS, SHORT, TYPE, PHASES, TEXT, DAYKEY,
    addDays, daysBetween, weekday, weekKm, weekKmSum, weekIndex, sessionId, weekSessions, sessionById, statusOf, isDone, nextSession,
    setPlanning, nearCours, dayOk, daysFor, setSeances, sessionOn, renfoOn, actual, analysisParts, effortSplits, effortFc,
    get PLANNING() { return PLANNING; },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Run = api;
})(typeof window !== "undefined" ? window : globalThis);
