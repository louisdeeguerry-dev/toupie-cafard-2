// 16/12 (suite de la grande phase d'équilibrage) : la phase CAFARDS en VRAIE PHYSIQUE, contre le modèle rapide des bots (jouerLancerBot).
// Pour chaque cas (stratégie de base, puis +X points d'une stat), on joue de vrais lancers (src/physics.js + src/bugs.js, mêmes cafards,
// même vie, même composition que la partie) et on compte les cafards tués et l'argent (même formule que rappels.tue de match.js :
// prime, doré, combo en série selon le VRAI moment de chaque cafard tué). En face : le modèle des bots sur la même toupie.
// Le lancer « humain » : depuis le rail du bas, vers le centre ± 20°, puissance 0,75 à 1 (comme phys-augmentes.js).
// Usage (onglet du jeu) : window.__cafCas = { nom: { strat, points } } (facultatif) ; fetch('/tests/equilibrage/phys-cafards.js').then(r => r.text()).then(eval)
// Résultats : window.__cafPhys = { fini, lignes: { nom: { etape: { phys: {tues, gain, tirs}, modele: {tues, gain} } } } }
(async () => {
  const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, u = p => im[p] || p;
  const ph = await import(u('./src/physics.js')), bugs = await import(u('./src/bugs.js')), st = await import(u('./src/stats.js'));
  const cfg = await import(u('./src/config.js')), SG = await import(u('./src/strategies.js')), B = await import(u('./src/bots.js'));
  const CAF = await import(u('./src/data/cafards.js'));
  const { CAFARDS } = cfg;
  const N = window.__cafN || 12, dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a);
  const ETAPES = window.__cafEtapes || [1, 3, 5];
  const ceder = () => new Promise(r => setTimeout(r, 0));
  const multCombo = x => (x <= 2 ? x : 2 * (1 + Math.log(x / 2)));
  const mk = (strat, points = {}) => { const b = B.creerBot('X'); b.equipe = SG.piecesDe(strat, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(p => [p, 3])); b.niveaux = { ...points }; b.habilete = window.__cafHab || 0.55; b.strategie = null; return b; };
  function lancer(j, etape, n) {
    ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
    const s = st.statsToupie(j.equipe, j.niveaux, j.nivPieces);
    const cap = Math.max(1, CAFARDS.capacite + Math.round(s.nid)), vieBase = CAFARDS.vieCafard(n, etape);
    CAF.especesVague(cap, etape).forEach((type, i) => bugs.ajouterCafard({ vieBase, type, dore: Math.random() < s.chanceDore, delai: i * 0.05 }));
    let temps = 0, combo = 0, dernier = -99, gain = 0, tues = 0, g0 = 0;
    const cb = { tue(c, t) { if (t.camp !== 'joueur') return; combo = temps - dernier < s.comboFenetre ? combo + 1 : 1; dernier = temps; tues++; const base = CAFARDS.prime * CAFARDS.primeEtape(etape) * (c.t?.prime || 1);
      if (st.VALEURS_FIXES()) { g0 += st.gainGobelin(base, s, c.dore, 1); gain += st.gainGobelin(base, s, c.dore, combo); return; } // 27/12 : même formule que le jeu (match.js), des additions
      g0 += CAFARDS.prime * CAFARDS.primeEtape(etape) * (c.t?.prime || 1) * s.prime * (1 + (c.dore ? CAFARDS.multDore - 1 : 0)); // g0 : sans le combo
      gain += CAFARDS.prime * CAFARDS.primeEtape(etape) * (c.t?.prime || 1) * s.prime * (1 + (c.dore ? CAFARDS.multDore - 1 : 0) + multCombo(1 + s.comboBonus * (combo - 1)) - 1); } };
    // on laisse tomber les cafards (délai d'apparition) avant de lancer, comme le joueur qui vise
    for (let k = 0; k < 60; k++) { bugs.majCafards(dt, temps, []); temps += dt; }
    const g = Array.from({ length: s.toupies }, () => ph.creerToupieJeu(j.equipe, j.niveaux, 'joueur', j.nivPieces, {}));
    const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, false) * 0.92, ang = Math.atan2(-z, -x) + rnd(-0.35, 0.35), p = rnd(0.75, 1);
    g.forEach((t, i) => { const da = (i - (g.length - 1) / 2) * 0.22; ph.lancerToupie(t, x + (i - (g.length - 1) / 2) * 0.03, z, Math.cos(ang + da), Math.sin(ang + da), p); t.s.multCafards = 1; });
    const t0 = temps;
    while (temps - t0 < 40) {
      const en = g.filter(ph.enJeu);
      bugs.majCafards(dt, temps, en); ph.majToupies(dt, cb); temps += dt;
      if (!en.length || !bugs.cafards.some(c => !c.mort)) break;
    }
    return { tues, gain, g0 };
  }
  function modele(j, etape, n, R = 400) {
    let tues = 0, gain = 0;
    for (let i = 0; i < R; i++) { const b = { ...j, argent: 0, niveaux: { ...j.niveaux } }; tues += B.jouerLancerBot(b, n, etape); gain += b.argent; }
    return { tues: tues / R, gain: gain / R };
  }
  const CAS = window.__cafCas || Object.fromEntries(SG.STRATEGIES.map(s => [s.id, { strat: s.id, points: {} }]));
  window.__cafPhys = { fini: false, lignes: {} };
  for (const [nom, c] of Object.entries(CAS)) {
    const strat = SG.STRATEGIE[c.strat], j = mk(strat, c.points), ligne = {};
    for (const e of ETAPES) {
      const n = 3 * e - 1;
      let tues = 0, gain = 0, g0 = 0;
      for (let i = 0; i < N; i++) { const r = lancer(j, e, n); tues += r.tues; gain += r.gain; g0 += r.g0; if (i % 2) await ceder(); }
      ligne[e] = { phys: { tues: +(tues / N).toFixed(2), gain: +(gain / N).toFixed(2), g0: +(g0 / N).toFixed(2), tirs: N }, modele: (m => ({ tues: +m.tues.toFixed(2), gain: +m.gain.toFixed(1) }))(modele(j, e, n)) };
    }
    const s = st.statsToupie(j.equipe, j.niveaux, j.nivPieces);
    ligne.stats = { rayon: s.rayon, vitesse: s.vitesse, rot: st.tempsRotation(s), inertie: s.inertie, rebond: s.rebond, lames: s.lames, crit: s.crit, critMult: s.critMult, nid: s.nid, tornade: s.tornade || 0, souffle: s.souffle || 0, toupies: s.toupies, masse: s.masse, eclair: s.eclair || 0, feu: s.feu || 0, arc: s.arc || 0, laser: s.laser || 0, toile: s.toile || 0, comboBonus: s.comboBonus, comboFenetre: s.comboFenetre, prime: s.prime, chanceDore: s.chanceDore, tours: s.tours };
    ligne.equipe = j.equipe; ligne.points = c.points; ligne.strat = c.strat;
    window.__cafPhys.lignes[nom] = ligne;
  }
  ph.viderToupies(); bugs.viderCafards();
  window.__cafPhys.fini = true;
})();
