// Tournoi RAPIDE des stratégies de bots (7/12, Louis : « des stratégies pour chaque toupie, puis équilibrer les toupies entre elles »).
// Des parties complètes à 8 bots, chacun avec une stratégie de src/data/strategies.js (pièces de la stratégie, niveau de pièce
// NIV), jouées avec le modèle SANS PHYSIQUE des bots du jeu (bots.js : jouerLancerBot, finMancheBot, duelSimule).
// Sortie : place moyenne, % de top 1 / top 4, argent dépensé et intérêts touchés, par stratégie (cible équilibrée : 4,5).
// ⚠️ Modèle de duel simplifié (forceDuel) : pour l'équilibrage final, refaire avec la vraie physique (tests/monte-carlo.js
// STRATEGIES=1, session Cloud). Ce tournoi sert à repérer vite ce qui est trop fort ou trop faible.
// Usage : node tests/equilibrage/tournoi-strategies.mjs [parties = 400] [niveau des pièces = 3] [reste = jeu|reel]
//   reste = jeu  : PV perdus entre bots comme dans le jeu (resteSimule : 2 à 10 % → souvent le minimum de 5 PV)
//   reste = reel : 20 à 70 % (ordre de grandeur des vrais duels joués)
if (process.env.PENTE) globalThis.__PENTE_GLOBALE = +process.env.PENTE;
if (process.env.POINT) globalThis.__POINT = JSON.parse(process.env.POINT); // 15/12 : essayer une table POINT sans toucher au fichier
if (process.env.AUG_FX) globalThis.__AUG_FX = JSON.parse(require_fs().readFileSync(process.env.AUG_FX, 'utf8')); // 15/12 : réglage automatique des augmentes
function require_fs() { return globalThis.process.getBuiltinModule('fs'); }
const { PARTIE } = await import('../../src/config.js');
const { creerBot, jouerLancerBot, finMancheBot, duelSimule } = await import('../../src/bots.js');
const { STRATEGIES, piecesDe } = await import('../../src/strategies.js');
if (process.env.STRAT) { const o = JSON.parse(process.env.STRAT); Object.assign(STRATEGIES.find(s => s.id === o.id), o); } // 16/12 : essayer une variante de stratégie (STRAT='{"id":"interets","phases":[…]}')
const { pvDepart, statsToupie } = await import('../../src/stats.js');
const { PIECE: PIECE_PAR_ID } = await import('../../src/data/pieces.js');
// 15/12 : AUGMENTES (AUG=0 pour les couper) : scénario de raretés par partie, chaque bot choisit 1 augmente sur 3 avant les duels 1 à 3
const AUGM = await import('../../src/augmentes.js'), DAUG = await import('../../src/data/augmentes.js');
const AVEC_AUG = process.env.AUG !== '0';
if (process.env.CAFARDS_ANCIEN) globalThis.__CAFARDS_ANCIEN = true; // 16/12 : comparer avec l'ancien modèle des cafards
const AU_HASARD = process.env.AUG_CHOIX === 'hasard'; // mesure sans biais : chaque bot prend une des 3 offres au hasard (sinon : selon les goûts de sa stratégie)
const parAug = {}; // id → { n, places }
const J0 = { n: 0, places: 0 }; // place du joueur 0 (BONUS_J0)
// 16/12 nuit (Louis : « on génère 200 000 💰 par manche, ce n'est pas jouable ») : REVENUS=1 → argent gagné par manche de cafards, par étape et par source
const REVENUS = !!process.env.REVENUS, revenus = {}; // étape → [{ total, cafards, interets, aug, strat }]
const noterRevenu = (b, e, r0) => { const c = (b.gainsCafards || 0) - r0[0], i = (b.interetsTouches || 0) - r0[1], a = (b.gainsAug || 0) - r0[2]; (revenus[e] ||= []).push([c + i + a, c, i, a, b.strategie]); };
// 17/12 (Louis : « pas de maximum, mais les extrêmes doivent être très durs à atteindre : 1 partie sur 5000 ») : EXTREMES=1 → valeurs
// des stats de chaque bot encore en vie à la fin de chaque étape : médiane, 1 sur 100, 1 sur 5000 (centile 99,98) et maximum.
const EXTREMES = !!process.env.EXTREMES, extremes = {}; // étape → { stat → [valeurs] }
const noterExtremes = (b, e) => { const s = statsToupie(b.equipe, b.niveaux, b.nivPieces), x = (extremes[e] ||= {});
  const v = { veine: s.veine, crit: s.crit * 100, blocage: s.blocage * 100, diam: s.rayon * 200, toupies: s.toupies, prime: (s.prime - 1) * 100, combo: s.comboBonus * 100,
    perte: s.perte * 100, glisse: s.perteDepl * 100, seuil: s.seuilChute * 100, recus: s.inertie * 100, dores: s.chanceDore * 100, lames: (s.lames - 1) * 100, arc: s.arc * 100, gainLancer: (b.gainsCafards || 0) / Math.max(1, b.lancers || 1), argentTotal: (b.gainsCafards || 0) + (b.interetsTouches || 0) + (b.gainsAug || 0) };
  for (const [k, y] of Object.entries(v)) (x[k] ||= []).push(y); };
const N = +(process.argv[2] || 400), NIV = +(process.argv[3] || 3), RESTE = process.argv[4] || 'jeu';
const melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const reste = () => (RESTE === 'reel' ? 0.2 + Math.random() * 0.5 : 0.02 + Math.random() * 0.08);
const degats = (r, e) => Math.round(Math.max(PARTIE.degatsMin, 100 * r) * PARTIE.multDegats(e));
const lancersEtape = e => (e >= PARTIE.etapeCourte ? 2 : 3);

const res = Object.fromEntries(STRATEGIES.map(s => [s.id, { parties: 0, places: 0, top1: 0, top4: 0, depense: 0, interets: 0, etapeSortie: 0, toupies: 0, gains: 0, tues: 0, lancers: 0 }]));
const auDuel = []; // 15/12 (augmentes) : joueurs encore en vie au début de chaque duel, cumulés sur toutes les parties
for (let g = 0; g < N; g++) {
  // 8 bots, stratégies tirées au hasard (chacune joue à peu près autant de parties)
  const joueurs = Array.from({ length: PARTIE.joueurs }, (_, i) => {
    const strat = STRATEGIES[(g * PARTIE.joueurs + i) % STRATEGIES.length];
    const b = creerBot('B' + i);
    b.equipe = piecesDe(strat, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(id => [id, NIV]));
    b.vies = b.pvMax = pvDepart(PARTIE.pv, b.equipe, b.nivPieces);
    b.strategie = strat.id; b.argent = PARTIE.argentSansTerrain; b.terrain = 'aucun'; b.habilete = 0.6; b.depense = 0; b.interetsTouches = 0;
    return b;
  });
  const J = g % PARTIE.joueurs; // 15/12 : le joueur testé change à chaque partie (sinon il ne jouait qu'une stratégie sur deux)
  if (process.env.BONUS_J0) joueurs[J].niveaux = { ...(joueurs[J].niveaux || {}), ...JSON.parse(process.env.BONUS_J0) }; // 15/12 : valeur d'un point (le joueur 0 a des points en plus)
  if (process.env.BONUS_J0) { const j = joueurs[J], d = statsToupie(j.equipe, j.niveaux, j.nivPieces).pvBonus - statsToupie(j.equipe, {}, j.nivPieces).pvBonus; j.vies += d; j.pvMax += d; } // 16/12 : la Vitalité donne des PV au DÉPART (sinon +2 points de Vitalité ne valaient rien au test)
  if (process.env.PIECE_J0) { const j = joueurs[J], p = PIECE_PAR_ID[process.env.PIECE_J0]; const d0 = statsToupie(j.equipe, {}, j.nivPieces).pvBonus; j.equipe = { ...j.equipe, [p.slot]: p.id }; j.nivPieces = { ...j.nivPieces, [p.id]: 3 }; const d = statsToupie(j.equipe, {}, j.nivPieces).pvBonus - d0; j.vies += d; j.pvMax += d; } // 16/12 : valeur d'une PIÈCE (le joueur testé la porte, niveau 3)
  const vivants = () => joueurs.filter(j => !j.elimine);
  let manche = 0, e = 1, lancerCafards = 0; // 16/12 : compteur CUMULÉ des lancers contre les cafards (comme partie.lancerCafards) ; avant : 1 à 3 dans l'étape (cafards trop faibles)
  const scenario = DAUG.tirerScenario();
  for (; e <= 40 && vivants().length > 1; e++) {
    for (let l = 1; l <= lancersEtape(e); l++) { for (const b of vivants()) { const r0 = REVENUS && [b.gainsCafards || 0, b.interetsTouches || 0, b.gainsAug || 0]; jouerLancerBot(b, lancerCafards + l, e); finMancheBot(b, ++manche, e); if (REVENUS) noterRevenu(b, e, r0); } } lancerCafards += lancersEtape(e);
    auDuel[e] = (auDuel[e] || 0) + vivants().length;
    if (AVEC_AUG && AUGM.rangAugmente(e) >= 0) for (const b of vivants()) {
      const offres = AUGM.offresAugmente(b, scenario.suite[AUGM.rangAugmente(e)]);
      b.argent += AUGM.prendreAugmente(b, AU_HASARD ? offres[Math.floor(Math.random() * offres.length)] : AUGM.choisirAugmenteBot(b, offres));
    }
    const v = melanger(vivants());
    for (let i = 0; i + 1 < v.length; i += 2) {
      const g = duelSimule(v[i], v[i + 1]), p = g === v[i] ? v[i + 1] : v[i];
      AUGM.infliger(g, p, degats(reste(), e)); g.argent += AUGM.argentDuel(g, true); p.argent += AUGM.argentDuel(p, false);
    }
    if (v.length % 2) v[v.length - 1].vies -= 0; // exempt
    for (const b of vivants()) finMancheBot(b, ++manche, e);
    if (EXTREMES) for (const b of vivants()) noterExtremes(b, e);
    for (const j of vivants()) if (j.vies <= 0) AUGM.sauverPhenix(j);
    const tombes = vivants().filter(j => j.vies <= 0);
    const place = vivants().length - tombes.length + 1;
    // à égalité de chute : le plus de PV négatifs perd la meilleure place
    tombes.sort((a, b) => b.vies - a.vies).forEach((j, k) => { j.elimine = true; j.place = place + k; j.etapeSortie = e; });
  }
  for (const j of vivants()) { j.place = 1; j.etapeSortie = e; }
  J0.n++; J0.places += joueurs[J].place;
  for (const j of joueurs) for (const id of j.aug?.ids || []) { const q = (parAug[id] ||= { n: 0, places: 0 }); q.n++; q.places += j.place; }
  for (const j of joueurs) { const r = res[j.strategie]; r.parties++; r.places += j.place; r.top1 += j.place === 1; r.top4 += j.place <= 4; r.depense += j.depense; r.interets += j.interetsTouches; r.etapeSortie += j.etapeSortie; r.toupies += statsToupie(j.equipe, j.niveaux, j.nivPieces).toupies; r.gains += j.gainsCafards || 0; r.tues += j.tuesTotal || 0; r.lancers += j.lancers || 0; }
}
console.log(`${N} parties à ${PARTIE.joueurs} bots · pièces niveau ${NIV} · PV entre bots : ${RESTE === 'reel' ? '20-70 % (réaliste)' : '2-10 % (comme le jeu)'} · cible équilibrée : place 4,5`);
if (REVENUS) { const q = (l, p) => l[Math.min(l.length - 1, Math.floor(p * l.length))]; console.log('étape : revenu par manche médian / 90 % / max (dont intérêts au max) · stratégie du max');
  for (const [e, l] of Object.entries(revenus)) { l.sort((x, y) => x[0] - y[0]); const m = l[l.length - 1]; console.log(`  ${e.padStart(2)} : ${q(l, 0.5)[0]} / ${q(l, 0.9)[0]} / ${m[0]} (cafards ${m[1]}, intérêts ${m[2]}, augmentes ${m[3]}) · ${m[4]}`); } }
if (process.env.SORTIE_JSON) { require_fs().writeFileSync(process.env.SORTIE_JSON, JSON.stringify({ parAug, res, J0 })); process.exit(0); }
console.log('Stratégie            place  top1   top4   💰 dépensés  intérêts  étape de sortie  toupies (fin)  💰/lancer  cafards/lancer');
for (const s of [...STRATEGIES].sort((a, b) => res[a.id].places / res[a.id].parties - res[b.id].places / res[b.id].parties)) {
  const r = res[s.id], n = r.parties || 1;
  console.log(`${(s.nom + ' (' + s.id + ')').padEnd(20).slice(0, 20)} ${(r.places / n).toFixed(2).padStart(5)} ${(100 * r.top1 / n).toFixed(0).padStart(4)} % ${(100 * r.top4 / n).toFixed(0).padStart(4)} %  ${(r.depense / n).toFixed(0).padStart(10)}  ${(r.interets / n).toFixed(0).padStart(8)}  ${(r.etapeSortie / n).toFixed(1).padStart(8)}  ${(r.toupies / n).toFixed(2).padStart(12)}  ${(r.gains / Math.max(1, r.lancers)).toFixed(1).padStart(9)}  ${(r.tues / Math.max(1, r.lancers)).toFixed(1).padStart(14)}`);
}
console.log('Joueurs en vie au début du duel n° : ' + auDuel.map((x, e) => x ? e + ' → ' + (x / N).toFixed(1) : '').filter(Boolean).join(' · '));
if (AVEC_AUG) {
  console.log('\nAugmentes : place moyenne de ceux qui l\'ont prise (cible 4,5 ; écart-type du hasard ≈ ' + (2.3 / Math.sqrt(Math.max(1, N * 8 / 15))).toFixed(2) + ')');
  for (const t of DAUG.TIERS) {
    const l = DAUG.AUGMENTES.filter(a => a.tier === t.id).map(a => [a, parAug[a.id] || { n: 0, places: 0 }]).sort((x, y) => x[1].places / (x[1].n || 1) - y[1].places / (y[1].n || 1));
    const tot = l.reduce((a, [, q]) => [a[0] + q.n, a[1] + q.places], [0, 0]);
    console.log(t.icone + ' ' + t.nom + ' (moyenne ' + (tot[1] / (tot[0] || 1)).toFixed(2) + ') : ' + l.map(([a, q]) => a.id + ' ' + (q.places / (q.n || 1)).toFixed(2) + ' (' + q.n + ')').join(' · '));
  }
}
if (EXTREMES) { const q = (l, p) => l[Math.min(l.length - 1, Math.floor(p * l.length))], f = x => (Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(1));
  console.log('\nExtrêmes (bots en vie en fin d\'étape) : médiane / 1 sur 100 / 1 sur 5000 / max');
  for (const e of [3, 6, 9, 12, 15]) { const x = extremes[e]; if (!x) continue; console.log('Étape ' + e + ' (' + x.crit.length + ' toupies)');
    for (const [k, l] of Object.entries(x)) { l.sort((a, b) => a - b); const bas = ['perte', 'glisse', 'seuil', 'recus'].includes(k); const r = bas ? [q(l, 0.5), q(l, 0.01), q(l, 0.0002), l[0]] : [q(l, 0.5), q(l, 0.99), q(l, 0.9998), l[l.length - 1]]; console.log('  ' + k.padEnd(12) + r.map(f).join(' / ')); } } }
