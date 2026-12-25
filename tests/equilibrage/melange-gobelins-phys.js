// 25/12 (Équilibreur) : mélanges des gobelins en VRAIE PHYSIQUE (docs/MELANGE-GOBELINS.md) : on joue une étape entière (3 lancers, les gobelins et les
// pièges restent d'un lancer à l'autre) et on compte les tués PAR ESPÈCE (l'argent se calcule ensuite pour n'importe quelles primes).
// Le joueur a grandi jusqu'à l'étape comme un bot (achats, mélange actuel) ; visée au hasard autour du centre, plus précise avec l'habileté ;
// attente entre deux lancers 15 s (visée + boutique, HYPOTHÈSE). Usage (onglet du jeu) : window.__N = 20 ; window.__cas = ['actuel', 'A'] ;
// fetch('/tests/equilibrage/melange-gobelins-phys.js').then(r => r.text()).then(eval) ; résultats : window.__mel
(async () => {
  const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), st = await I('./src/stats.js'), cfg = await I('./src/config.js'), B = await I('./src/bots.js'), CAF = await I('./src/data/cafards.js'), SG = await I('./src/strategies.js'), P = await I('./src/data/pieces.js');
  const { VARIANTES } = await I('./tests/equilibrage/melange-gobelins-tables.js');
  const D = window.__mel = { fini: false, r: {} }, N = window.__N || 20, dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a), hasard = a => a[Math.floor(Math.random() * a.length)];
  const PROFILS = { debutant: { h: 0.3 }, moyen: { h: 0.5, niv: 1, possede: 0.5 }, bon: { h: 0.7, niv: 3, possede: 0.8 } }, ETAPES = window.__etapes || [1, 2, 3, 4, 5, 6];
  const table = v => CAF.COMPOSITION.splice(0, 99, ...VARIANTES[v]); globalThis.__COMPOSITION_V1 = true;
  function joueur(t, e) { // au début de l'étape e
    table('actuel'); const b = B.creerBot('X'), s = t.niv ? hasard(SG.STRATEGIES) : null; b.equipe = s ? SG.piecesDe(s, { ...P.DEPART }, () => Math.random() < t.possede) : { ...P.DEPART };
    b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(id => [id, Math.min(P.nivMaxPiece(P.PIECE[id]), t.niv || 1)])); Object.assign(b, { habilete: t.h, strategie: s?.id || null, style: 'mixte', focus: null, terrain: 'aucun', argent: cfg.PARTIE.argentSansTerrain });
    let l = 0; for (let k = 1; k < e; k++) { for (let i = 0; i < 3; i++) { l++; B.jouerLancerBot(b, l, k); B.finMancheBot(b, l + k, k); } B.finMancheBot(b, l + k, k); } return b;
  }
  function etape(j, v, e, h, o) {
    table(v); ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
    const s = st.statsToupie(j.equipe, j.niveaux, j.nivPieces), cap = Math.max(1, cfg.CAFARDS.capacite + Math.round(s.nid)), vieBase = cfg.CAFARDS.vieCafard(1, e); let T = 0; const vus = new Set();
    for (let l = 0; l < 3; l++) {
      const manque = Math.max(0, cap - bugs.cafards.filter(c => !c.mort).length); CAF.especesVague(manque, e).forEach((type, i) => { vus.add(type); bugs.ajouterCafard({ vieBase, type, dore: false, delai: i * 0.05 }); });
      for (let k = 0; k < 60 * (l ? 15 : 5); k++) { bugs.majCafards(dt, T, []); T += dt; }
      let der = -99, combo = 0; const cb = { tue(c, t) { if (t.camp !== 'joueur') return; combo = T - der < s.comboFenetre ? combo + 1 : 1; der = T; const id = Object.keys(CAF.TYPES).find(k => CAF.TYPES[k] === c.t) || 'cafard', m = s.prime * (1 + s.comboBonus * (combo - 1)); (o.t[id] ||= [0, 0]); o.t[id][0]++; o.t[id][1] += m; } };
      const g = Array.from({ length: s.toupies }, () => ph.creerToupieJeu(j.equipe, j.niveaux, 'joueur', j.nivPieces, {})), br = (1 - h) * 0.7;
      const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, false) * 0.92, a = Math.atan2(-z, -x) + rnd(-br, br), p = Math.min(1, 0.55 + 0.5 * h + rnd(-0.15, 0.15));
      g.forEach((t, i) => { const d = i - (g.length - 1) / 2; ph.lancerToupie(t, x + d * 0.03, z, Math.cos(a + d * 0.22), Math.sin(a + d * 0.22), p); t.s.multCafards = 1; });
      const t0 = T; while (T - t0 < 60) { const en = g.filter(ph.enJeu); bugs.majCafards(dt, T, en); ph.majToupies(dt, cb); T += dt; if (!en.length || !bugs.cafards.some(c => !c.mort)) break; }
      o.n++; o.duree += T - t0; ph.viderToupies();
    }
    o.et++; if (vus.has('araignee')) o.piegeur++;
  }
  for (let n = 0; n < N; n++) for (const [p, t] of Object.entries(PROFILS)) for (const e of ETAPES) { const j = joueur(t, e);
    for (const v of window.__cas || Object.keys(VARIANTES)) { const o = (D.r[`${p}|${e}|${v}`] ||= { n: 0, et: 0, duree: 0, piegeur: 0, t: {} }); etape(j, v, e, t.h, o); await new Promise(r => setTimeout(r, 0)); } D.tour = n; }
  ph.viderToupies(); bugs.viderCafards(); D.fini = true;
})().catch(e => { window.__mel = { err: String(e.stack || e) }; });
