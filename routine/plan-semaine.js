#!/usr/bin/env node
/* Coach Claire : le plan des semaines autour d'une date, tel que la page l'affiche (web/run.js + sport.json).
   Usage : node routine/plan-semaine.js [AAAA-MM-JJ] [nombre de semaines, 3 par défaut]
   Donne, à partir de la semaine d'avant : pour chaque semaine ses 3 séances (texte du plan sans HTML, km, dure ou pas,
   statut lu dans sport.json, changement du coach, jours encore possibles d'après son planning et son cours du jeudi).
   sport.json est lu dans le clone voisin ../coach-claire-data (ou COACH_CLAIRE_DATA). Aucun appel réseau. */
"use strict";
const fs = require("fs"), path = require("path");
const Run = require(path.join(__dirname, "..", "web", "run.js"));
const DATA = process.env.COACH_CLAIRE_DATA || path.join(__dirname, "..", "..", "coach-claire-data");
let sport = {};
try { sport = JSON.parse(fs.readFileSync(path.join(DATA, "data", "sport.json"), "utf8")); } catch (e) { /* pas encore de fichier */ }
const run = sport.run || {}, seances = run.seances || {};
Run.setPlanning(run.planning);

const paris = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const date = /^\d{4}-\d{2}-\d{2}$/.test(process.argv[2] || "") ? process.argv[2] : paris;
const n = Number(process.argv[3]) || 3;
const strip = s => String(s).replace(/<[^>]+>/g, "");
const wi0 = Math.max(0, Run.weekIndex(date) - 1);
const out = { aujourdhui: date, semaine_actuelle: Run.W[Run.weekIndex(date)] ? Run.W[Run.weekIndex(date)].n : null,
  prochaine: (Run.nextSession(date, seances) || {}).id || null, planning: Run.PLANNING, objectif: run.objectif || Run.OBJECTIF, semaines: [] };
for (let wi = wi0; wi < Math.min(Run.W.length, wi0 + n); wi++) {
  const w = Run.W[wi];
  out.semaines.push({ n: w.n, du: w.d, au: Run.addDays(w.d, 6), phase: Run.PHASES[w.ph].nom, tag: w.tag || "", km: w.km,
    seances: Run.weekSessions(wi).map(s => {
      const a = seances[s.id] || {}, v = Run.actual(s, a);
      return { id: s.id, type: s.kindName, plan: s.lines.map(strip), km: s.km, dure: s.dur, jour_fixe: s.date,
        statut: Run.statusOf(s, seances) || null, fait_le: a.fait_le || null, effort_id: a.effort_id || null,
        changement: v.changed ? { texte: strip(v.text), pourquoi: v.why, km: v.km } : null, jour_propose: a.jour || null,
        jours_possibles: Run.statusOf(s, seances) ? [] : Run.daysFor(s, date > w.d ? date : w.d) };
    }) });
}
process.stdout.write(JSON.stringify(out, null, 2) + "\n");
