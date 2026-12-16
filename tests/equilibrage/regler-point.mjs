// 15/12 (grande phase d'équilibrage) : réglage AUTOMATIQUE de la table POINT (src/data/pieces.js) pour les stats qui comptent en duel
// (validées contre la vraie physique : tests/equilibrage/caler-duel.mjs). Chaque tour : valeur de +2 points de chaque stat en parties
// complètes (valeur-points.mjs), puis POINT[stat] × (valeur visée ÷ valeur mesurée)^0,8 ; visée = valeur de +2 points des stats de référence (Rotation, Lames, Élan, Poids) au même tour ; elles ne sont pas réglées (l'échelle du jeu ne bouge pas).
// Les stats d'argent / de cafards ne sont PAS réglées ici (le modèle des bots pour les cafards n'est pas validé contre la physique).
// Usage : node tests/equilibrage/regler-point.mjs [tours = 3] [parties par cœur = 700]  → sorties/regler-point.json
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url));
const { POINT } = await import('../../src/data/pieces.js');
const GROUPE = process.env.GROUPE ? [...new Set([...process.env.GROUPE.split(','), 'poids', 'lames', 'puissance', 'elan'])] : ['endurance', 'inertie', 'equilibre', 'souffle', 'laser', 'arc', 'feu', 'toile', 'blocage', 'rebond', 'poids', 'lames', 'puissance', 'elan']; // 16/12 : GROUPE=nid,prime,… (stats d'argent / cafards, modèle des cafards recalé sur la physique) ; la référence est toujours ajoutée
const TOURS = +(process.argv[2] || 3), PAR = process.argv[3] || '700';
const p = Object.fromEntries(GROUPE.map(s => [s, POINT[s]])), histo = [];
for (let t = 0; t <= TOURS; t++) {
  execFileSync(process.execPath, [path.join(ICI, 'valeur-points.mjs'), PAR, '2'], { env: { ...process.env, STATS: GROUPE.join(','), POINT: JSON.stringify(p) }, stdio: 'ignore' });
  const { val } = JSON.parse(fs.readFileSync(path.join(ICI, 'sorties', 'valeur-points.json'), 'utf8'));
  const REF = process.env.REF ? process.env.REF.split(',').filter(Boolean) : ['puissance', 'lames', 'elan', 'poids']; // 16/12 : REF= (vide) → toutes réglées, visée = médiane // référence : pas réglées ; la valeur d'un point dépend du reste du jeu, donc la visée est mesurée à CHAQUE tour
  const tri = GROUPE.map(s => val[s]).sort((x, y) => x - y), vise = REF.length ? REF.reduce((a, s) => a + val[s], 0) / REF.length : tri[Math.floor(tri.length / 2)];
  const MAXP = JSON.parse(process.env.MAXPOINT || '{}'), MINP = JSON.parse(process.env.MINPOINT || '{}'); // 16/12 : bornes de bon sens (ex. Nid : 1 point = 4 cafards au plus)
  histo.push({ tour: t, point: { ...p }, val, vise });
  console.log(`tour ${t} : visée ${vise.toFixed(3)} · ` + GROUPE.map(s => `${s} ${val[s].toFixed(2)}`).join(' · '));
  if (t < TOURS) for (const s of GROUPE.filter(s => !REF.includes(s))) p[s] = +Math.min(MAXP[s] ?? Infinity, Math.max(MINP[s] ?? 0, p[s] * Math.min(2.5, Math.max(0.4, Math.pow(Math.max(0.02, vise) / Math.max(0.02, val[s]), 0.8))))).toPrecision(3);
  fs.writeFileSync(path.join(ICI, 'sorties', process.env.GROUPE ? 'regler-point-argent.json' : 'regler-point.json'), JSON.stringify({ propose: p, histo }, null, 1));
}
console.log('POINT proposé', JSON.stringify(p));
