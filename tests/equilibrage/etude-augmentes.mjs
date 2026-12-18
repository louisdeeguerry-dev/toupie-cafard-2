// 16/12 nuit — GRANDE ÉTUDE DES AUGMENTES ET DE LA BOUTIQUE (Louis : « que des toupies de base, achats au hasard, 300 💰 au départ,
// tout l'argent dépensé à chaque manche, pas d'intérêts ; chaque toupie n'a pas accès à certaines augmentes ; relève TOUTES les actions »).
//
// Règles de l'étude (différentes du vrai jeu, exprès) :
//  - 8 bots par partie, TOUS avec la toupie de base (pièces de départ, sans niveau), même habileté (0,6) ;
//  - 300 💰 au départ ; à chaque fin de manche : revenu normal (2 💰) + augmentes d'argent, PAS d'intérêts ; la Tirelire et les
//    augmentes de Tirelire (Livret, Rentier, Banque centrale) sont retirées ;
//  - boutique : le bot achète une offre AU HASARD parmi celles qu'il peut payer, jusqu'à ne plus rien pouvoir payer
//    (relances gratuites, puis jusqu'à 3 relances payantes) → il dépense (presque) tout ;
//  - mission « finir une manche avec X 💰 » en cours : le bot garde X 💰 jusqu'à la réussir (MISSIONS=0 : non) ;
//  - augmentes : avant les duels 1 à 3 (scénario de raretés tiré par partie, comme le jeu), une des 3 offres AU HASARD ;
//  - BANS au hasard : chaque bot n'a pas accès à 25 % des augmentes (tirées au hasard) ni à 2 stats de boutique ;
//  - duels : modèle des bots (duelSimule), PV perdus « réels » (20 à 70 % de 100 × multiplicateur d'étape), augmentes appliquées.
//
// Relevé : pour chaque bot de chaque partie : place, étape de sortie, augmentes prises, augmentes et stats bannies, points achetés
// par stat, argent dépensé, argent des cafards / des augmentes, cafards tués. Journal COMPLET des actions (achats, augmentes, duels,
// lancers) pour les premières parties de chaque cœur (sorties/etude-journal-*.jsonl).
//
// Usage : node tests/equilibrage/etude-augmentes.mjs [parties par cœur = 8000]
// Sorties : D:/Projets/toupie-cafard-2-etudes/etude-*.json (brut ; sans disque D : sorties/) ; résumé : tests/equilibrage/donnees/etude-augmentes-16-12.json
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url));
if (process.env.POINT) globalThis.__POINT = JSON.parse(process.env.POINT); // 16/12 nuit : essayer une valeur de point sans toucher au fichier (comme le tournoi)
// Relevés bruts (centaines de Mo) : sur le disque D (Louis, 16/12 : « décale tout sur le disque local D »), sinon dans sorties/
const SORT = process.env.SORTIE_ETUDE || (fs.existsSync('D:/') ? 'D:/Projets/toupie-cafard-2-etudes' : path.join(ICI, 'sorties'));
const ARGENT_DEPART = +(process.env.ARGENT || 300), PART_BAN_AUG = +(process.env.BAN_AUG || 0.25), NB_BAN_STATS = +(process.env.BAN_STATS || 2);
const JOURNAL_PARTIES = 30;
const MISSIONS = process.env.MISSIONS !== '0'; // 16/12 nuit (Louis) : les bots jouent pour valider leur mission d'argent (MISSIONS=0 : ils dépensent tout, 1re étude)
const SANS = ['tirelire']; // stats retirées de la boutique pour cette étude
const AUG_SANS = ['livret', 'rentier', 'banque-centrale']; // augmentes de Tirelire retirées

if (process.argv[2] === 'coeur') await coeur(+process.argv[3], +process.argv[4]);
else await chef(+(process.argv[2] || 8000));

// ------------------------------------------------------------------------------------------------ un cœur : joue N parties
async function coeur(N, idx) {
  const { PARTIE, ECONOMIE, BOUTIQUE } = await import('../../src/config.js');
  const { creerBot, jouerLancerBot, duelSimule, offreBot } = await import('../../src/bots.js');
  const { pvDepart, statsToupie } = await import('../../src/stats.js');
  const { DEPART } = await import('../../src/data/pieces.js');
  const { AMELIO, paquet, tirerOffresPour, STAT_ACHATS } = await import('../../src/data/boutique.js');
  const AUGM = await import('../../src/augmentes.js'), DAUG = await import('../../src/data/augmentes.js');
  const IDS_AUG = DAUG.AUGMENTES.map(a => a.id).filter(id => !AUG_SANS.includes(id));
  const IDS_STATS = STAT_ACHATS.map(a => a.id).filter(id => !SANS.includes(id));
  const hasard = a => a[Math.floor(Math.random() * a.length)];
  const melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reste = () => 0.2 + Math.random() * 0.5;
  const degats = (r, e) => Math.round(Math.max(PARTIE.degatsMin, 100 * r) * PARTIE.multDegats(e));
  const lancersEtape = e => (e >= PARTIE.etapeCourte ? 2 : 3);
  const journal = [], bots = [];
  const log = (g, o) => { if (g < JOURNAL_PARTIES) journal.push(JSON.stringify({ g: idx * 1e6 + g, ...o })); };
  // offres d'augmentes (même tirage pondéré que src/augmentes.js, sans les bannies du bot)
  const offresAug = (b, tier) => {
    const pool = DAUG.AUGMENTES.filter(a => a.tier === tier && !AUG_SANS.includes(a.id) && !b.banA.includes(a.id) && !(b.aug?.ids || []).includes(a.id));
    const l = [];
    while (l.length < 3 && pool.length) {
      let r = Math.random() * pool.reduce((t, a) => t + (a.poids ?? 1), 0), i = 0;
      while (i < pool.length - 1 && (r -= pool[i].poids ?? 1) >= 0) i++;
      l.push(pool.splice(i, 1)[0].id);
    }
    return l;
  };
  // boutique : achats au hasard jusqu'à ne plus pouvoir payer
  const boutique = (b, g, e) => {
    const veine = () => statsToupie(b.equipe, b.niveaux, b.nivPieces).veine;
    let offres = tirerOffresPour(b.achats, veine(), [...SANS, ...b.banS]), relances = 0, payantes = 0;
    for (let k = 0; k < 200; k++) {
      const ok = offres.map(x => (y => ({ o: { ...x, id: y.id }, pq: y.pq && { ...y.pq, prix: AUGM.prixAug(b, y.pq.prix) } }))(offreBot(x, b.achats))) // 18/12 : Chance au-delà de 100 % → stat cible
        .filter(({ pq }) => pq && pq.prix <= b.argent - (MISSIONS ? AUGM.reserveMission(b) : 0)); // mission d'argent en cours : le bot garde son seuil
      if (ok.length) {
        const { o, pq } = hasard(ok);
        b.argent -= pq.prix; b.depense += pq.prix;
        b.niveaux[o.id] = (b.niveaux[o.id] || 0) + pq.niveaux; b.pts[o.id] = (b.pts[o.id] || 0) + pq.niveaux;
        { const ia = pq.idAchats || o.id; b.achats[ia] = (b.achats[ia] || 0) + pq.achats; } AUGM.apresAchat(b);
        log(g, { e, b: b.nom, a: 'achat', stat: o.id, rarete: o.rarete, points: pq.niveaux, prix: pq.prix, reste: b.argent });
        offres = tirerOffresPour(b.achats, veine(), [...SANS, ...b.banS]); continue;
      }
      const gratuites = AUGM.relancesGratuites(b), prixR = relances < gratuites ? 0 : BOUTIQUE.relance(relances - gratuites);
      if (relances < gratuites || (payantes < 3 && b.argent - (MISSIONS ? AUGM.reserveMission(b) : 0) >= prixR + 4)) { b.argent -= prixR; relances++; if (prixR) payantes++; offres = tirerOffresPour(b.achats, veine(), [...SANS, ...b.banS]); continue; }
      break;
    }
  };
  const finManche = (b, g, e) => {
    b.argent += ECONOMIE.revenuManche; // PAS d'intérêts
    const fa = AUGM.finMancheAug(b, b.argent); b.argent += fa.argent; b.argentAug += fa.argent;
    boutique(b, g, e);
  };
  for (let g = 0; g < N; g++) {
    const joueurs = Array.from({ length: PARTIE.joueurs }, (_, i) => {
      const b = creerBot('B' + i);
      b.equipe = { ...DEPART }; b.nivPieces = {}; b.strategie = null; b.terrain = 'aucun'; b.habilete = 0.6;
      b.vies = b.pvMax = pvDepart(PARTIE.pv, b.equipe, b.nivPieces);
      b.argent = ARGENT_DEPART; b.depense = 0; b.argentAug = 0; b.pts = {};
      b.banA = melanger([...IDS_AUG]).slice(0, Math.round(PART_BAN_AUG * IDS_AUG.length));
      b.banS = melanger([...IDS_STATS]).slice(0, NB_BAN_STATS);
      return b;
    });
    for (const b of joueurs) log(g, { e: 0, b: b.nom, a: 'depart', argent: b.argent, pv: b.vies, banA: b.banA, banS: b.banS });
    for (const b of joueurs) boutique(b, g, 0); // les 300 💰 de départ sont dépensés avant le premier lancer
    const vivants = () => joueurs.filter(j => !j.elimine);
    const scenario = DAUG.tirerScenario();
    let manche = 0, e = 1, lancerCafards = 0;
    for (; e <= 40 && vivants().length > 1; e++) {
      for (let l = 1; l <= lancersEtape(e); l++) for (const b of vivants()) {
        const avant = b.argent; jouerLancerBot(b, lancerCafards + l, e); manche++;
        log(g, { e, b: b.nom, a: 'lancer', gain: b.argent - avant });
        finManche(b, g, e);
      }
      lancerCafards += lancersEtape(e);
      if (AUGM.rangAugmente(e) >= 0) for (const b of vivants()) {
        const offres = offresAug(b, scenario.suite[AUGM.rangAugmente(e)]);
        if (!offres.length) continue;
        const choix = hasard(offres), gain = AUGM.prendreAugmente(b, choix); b.argent += gain; b.argentAug += gain;
        log(g, { e, b: b.nom, a: 'augmente', offres, choix, gain });
      }
      const v = melanger(vivants());
      for (let i = 0; i + 1 < v.length; i += 2) {
        const gg = duelSimule(v[i], v[i + 1]), p = gg === v[i] ? v[i + 1] : v[i];
        const r = AUGM.infliger(gg, p, degats(reste(), e));
        const ag = AUGM.argentDuel(gg, true), ap = AUGM.argentDuel(p, false); gg.argent += ag; p.argent += ap; gg.argentAug += ag; p.argentAug += ap;
        log(g, { e, a: 'duel', gagnant: gg.nom, perdant: p.nom, degats: r.degats, notes: r.notes, pvPerdant: p.vies });
      }
      for (const b of vivants()) finManche(b, g, e);
      for (const j of vivants()) if (j.vies <= 0) AUGM.sauverPhenix(j);
      const tombes = vivants().filter(j => j.vies <= 0), place = vivants().length - tombes.length + 1;
      tombes.sort((a, b) => b.vies - a.vies).forEach((j, k) => { j.elimine = true; j.place = place + k; j.etapeSortie = e; log(g, { e, b: j.nom, a: 'elimine', place: j.place }); });
    }
    for (const j of vivants()) { j.place = 1; j.etapeSortie = e; }
    for (const j of joueurs) bots.push([j.place, j.etapeSortie, j.aug?.ids || [], j.banA, j.banS, j.pts, j.depense, j.gainsCafards || 0, j.argentAug, j.tuesTotal || 0]);
  }
  fs.writeFileSync(path.join(SORT, `etude-${idx}.json`), JSON.stringify(bots));
  fs.writeFileSync(path.join(SORT, `etude-journal-${idx}.jsonl`), journal.join('\n'));
}

// ------------------------------------------------------------------------------------------------ chef : lance les cœurs, analyse
async function chef(PAR) {
  const COEURS = Math.max(1, os.cpus().length - 1), t0 = Date.now();
  fs.mkdirSync(SORT, { recursive: true });
  await Promise.all(Array.from({ length: COEURS }, (_, i) => new Promise((ok, ko) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), 'coeur', String(PAR), String(i)], { stdio: ['ignore', 'ignore', 'inherit'] });
    p.on('exit', c => (c ? ko(new Error('cœur ' + i + ' : ' + c)) : ok()));
  })));
  const DAUG = await import('../../src/data/augmentes.js'), { STAT_ACHATS } = await import('../../src/data/boutique.js');
  const B = []; for (let i = 0; i < COEURS; i++) for (const r of JSON.parse(fs.readFileSync(path.join(SORT, `etude-${i}.json`), 'utf8'))) B.push(r);
  const n = B.length, moy = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const placeMoy = moy(B.map(r => r[0]));
  const ecart = (fA, fB) => { const a = [], b = []; for (const r of B) (fA(r) ? a : fB(r) ? b : null)?.push(r[0]); const ma = moy(a), mb = moy(b);
    const va = moy(a.map(x => (x - ma) ** 2)), vb = moy(b.map(x => (x - mb) ** 2)); return { d: ma - mb, se: Math.sqrt(va / (a.length || 1) + vb / (b.length || 1)), na: a.length, nb: b.length }; };
  const TIER = Object.fromEntries(DAUG.AUGMENTES.map(a => [a.id, a.tier]));
  // 1) augmentes : place de ceux qui l'ont prise − place de ceux qui ont pris une augmente de la même rareté (sans celle-ci)
  const aug = {};
  for (const a of DAUG.AUGMENTES) {
    if (AUG_SANS.includes(a.id)) continue;
    const pris = ecart(r => r[2].includes(a.id), r => !r[2].includes(a.id) && r[2].some(x => TIER[x] === a.tier));
    const ban = ecart(r => r[3].includes(a.id), r => !r[3].includes(a.id));
    aug[a.id] = { tier: a.tier, nom: a.nom, pris: +pris.d.toFixed(3), seP: +pris.se.toFixed(3), n: pris.na, ban: +ban.d.toFixed(3), seB: +ban.se.toFixed(3), nBan: ban.na };
  }
  // 2) stats de boutique : bannie vs pas bannie ; place selon les points achetés (moindres carrés, toutes les stats ensemble)
  const IDS = STAT_ACHATS.map(a => a.id).filter(id => !SANS.includes(id));
  const stats = {};
  for (const id of IDS) { const ban = ecart(r => r[4].includes(id), r => !r[4].includes(id)); stats[id] = { ban: +ban.d.toFixed(3), seB: +ban.se.toFixed(3), ptsMoy: +moy(B.map(r => r[5][id] || 0)).toFixed(2) }; }
  { // régression place ~ 1 + points de chaque stat + augmentes prises (crête légère)
    const cols = [...IDS.map(id => ['s', id]), ...Object.keys(aug).map(id => ['a', id])], k = cols.length + 1;
    const XtX = Array.from({ length: k }, () => new Float64Array(k)), Xty = new Float64Array(k);
    for (const r of B) { const x = [1, ...cols.map(([t, id]) => (t === 's' ? r[5][id] || 0 : r[2].includes(id) ? 1 : 0))];
      for (let i = 0; i < k; i++) { if (!x[i]) continue; Xty[i] += x[i] * r[0]; for (let j = 0; j < k; j++) if (x[j]) XtX[i][j] += x[i] * x[j]; } }
    for (let i = 1; i < k; i++) XtX[i][i] += 1; // crête
    const M = XtX.map((l, i) => [...l, Xty[i]]); // Gauss
    for (let c = 0; c < k; c++) { let p = c; for (let i = c + 1; i < k; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]];
      for (let i = 0; i < k; i++) if (i !== c && M[c][c]) { const f = M[i][c] / M[c][c]; for (let j = c; j <= k; j++) M[i][j] -= f * M[c][j]; } }
    const beta = M.map((l, i) => l[k] / l[i]);
    cols.forEach(([t, id], i) => { if (t === 's') stats[id].parPoint = +beta[i + 1].toFixed(4); else aug[id].regression = +beta[i + 1].toFixed(3); });
  }
  // 3) économie : argent des cafards selon les points de Nid achetés
  const parNid = {}; for (const r of B) { const k = Math.min(6, Math.floor(r[5].nid || 0)); (parNid[k] ||= []).push(r); }
  const nid = Object.fromEntries(Object.entries(parNid).map(([k, l]) => [k, { n: l.length, place: +moy(l.map(r => r[0])).toFixed(2), argentCafards: Math.round(moy(l.map(r => r[7]))), depense: Math.round(moy(l.map(r => r[6]))) }]));
  const resume = { date: '2026-12-16', regles: { argentDepart: ARGENT_DEPART, interets: false, sans: [...SANS, ...AUG_SANS], banAug: PART_BAN_AUG, banStats: NB_BAN_STATS, achats: 'au hasard, tout l\'argent', augmentes: 'au hasard parmi 3', toupies: 'de base' },
    parties: n / 8, bots: n, placeMoy: +placeMoy.toFixed(3), secondes: Math.round((Date.now() - t0) / 1000), aug, stats, nid };
  fs.writeFileSync(path.join(ICI, 'donnees', 'etude-augmentes-16-12.json'), JSON.stringify(resume, null, 1));
  // affichage
  console.log(`${n / 8} parties (${n} bots) en ${resume.secondes} s · place moyenne ${placeMoy.toFixed(2)} · négatif = MEILLEURE place`);
  for (const t of ['argent', 'or', 'prisme']) {
    console.log(`\n${t.toUpperCase()} — augmente : prise (écart à sa rareté ± erreur) · accès refusé (écart) · régression`);
    for (const [id, a] of Object.entries(aug).filter(([, a]) => a.tier === t).sort((x, y) => x[1].pris - y[1].pris))
      console.log(`  ${id.padEnd(22)} ${(a.pris >= 0 ? '+' : '') + a.pris.toFixed(2)} ±${a.seP.toFixed(2)} (${a.n})   ban ${(a.ban >= 0 ? '+' : '') + a.ban.toFixed(3)}   rég ${(a.regression >= 0 ? '+' : '') + a.regression.toFixed(2)}`);
  }
  console.log('\nSTATS DE BOUTIQUE — par point acheté (régression) · stat interdite (écart de place) · points achetés en moyenne');
  for (const [id, s] of Object.entries(stats).sort((x, y) => x[1].parPoint - y[1].parPoint))
    console.log(`  ${id.padEnd(11)} ${(s.parPoint >= 0 ? '+' : '') + s.parPoint.toFixed(3)} /point   ban ${(s.ban >= 0 ? '+' : '') + s.ban.toFixed(3)} ±${s.seB.toFixed(3)}   ${s.ptsMoy} pts`);
  console.log('\nNID acheté (points) → place, argent des cafards, dépense : ' + Object.entries(nid).map(([k, o]) => `${k}+ : ${o.place} / ${o.argentCafards} 💰 / ${o.depense} 💰 (${o.n})`).join(' · '));
}
