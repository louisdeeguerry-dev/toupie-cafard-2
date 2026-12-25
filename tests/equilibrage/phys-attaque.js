// 25/12 (Équilibreur) : les 8 stats d'ATTAQUE en VRAIE PHYSIQUE (docs/EQUILIBRE-ATTAQUE.md). Toupie de départ + points d'UNE stat.
// 'g' : 10 gobelins neufs, un lancer (tués, or = prime de l'espèce × combo × 1,5, hors prix de l'étape). 'd' : duel contre un panel FIXE (sans stat
// d'attaque, donc le même avant et après réglage) ; égalité = 0,5. Visée vers le centre ± 20°, puissance 0,75 à 1.
// Usage (onglet du jeu) : window.__taches = [['g', étape, {laser: 10}], ['d', {laser: 10}, {poids: 5}], …] ; window.__N ; fetch(…).then(eval)
// 's' : duel entre deux toupies complètes de window.__charges = [{ eq, niv, pts }, …] : ['s', 0, 1] (donnees/duels-strategies-25-12.json)
// 'c' : la toupie complète n° i de window.__charges contre les gobelins : ['c', étape, i] (avec les gobelins en plus de son Nid)
// Résultats : window.__at.r[clé] = [n, somme, somme des carrés, durée, égalités, or, or², reste du gagnant (somme), victoires nettes]
(async () => {
  const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), st = await I('./src/stats.js'), cfg = await I('./src/config.js'), CAF = await I('./src/data/cafards.js'), M = await I('./src/match.js'), P = await I('./src/data/pieces.js');
  const D = window.__at = { fini: false, tour: -1, r: {} }, dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a), eq = { ...P.DEPART }, niv = Object.fromEntries(Object.values(eq).map(p => [p, 1]));
  const ceder = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  const multCombo = x => (x <= 2 ? x : 2 * (1 + Math.log(x / 2)));
  const groupe = (a, camp, duel) => Array.from({ length: st.statsToupie(a.eq || eq, a.eq ? a.pts : a, a.niv || niv).toupies }, () => { const t = ph.creerToupieJeu(a.eq || eq, a.eq ? a.pts : a, camp, a.niv || niv, duel ? { duel: true } : {}); t.s.multCafards = 1; return t; });
  const lance = (g, haut) => { const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, haut) * 0.92, a = Math.atan2(-z, -x) + rnd(-0.35, 0.35), p = rnd(0.75, 1); g.forEach((t, i) => { const o = i - (g.length - 1) / 2; ph.lancerToupie(t, x + o * 0.03, z, Math.cos(a + o * 0.22), Math.sin(a + o * 0.22), p); }); };
  const vider = () => { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); };
  function gobelins(e, pts) {
    vider(); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE); const vieBase = cfg.CAFARDS.vieCafard(1, e), s = pts.eq ? st.statsToupie(pts.eq, pts.pts, pts.niv) : st.statsToupie(eq, pts, niv); let T = 0, tues = 0, or = 0, combo = 0, der = -99;
    CAF.especesVague(cfg.CAFARDS.capacite + (pts.eq ? Math.round(s.nid) : 0), e).forEach((type, i) => bugs.ajouterCafard({ vieBase, type, dore: false, delai: i * 0.05 }));
    for (let k = 0; k < 60; k++) { bugs.majCafards(dt, T, []); T += dt; }
    const g = groupe(pts, 'joueur', false); lance(g, false); const t0 = T;
    const cb = { tue(c) { combo = T - der < s.comboFenetre ? combo + 1 : 1; der = T; tues++; or += cfg.CAFARDS.prime * (c.t?.prime || 1) * s.prime * multCombo(1 + s.comboBonus * (combo - 1)); } };
    while (T - t0 < 90) { const en = g.filter(ph.enJeu); bugs.majCafards(dt, T, en); ph.majToupies(dt, cb); T += dt; if (!en.length || !bugs.cafards.some(c => !c.mort)) break; }
    return [tues, T - t0, 0, or, 0, 0];
  }
  function duel(p1, p2) {
    vider(); ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_DUEL_NEUTRE || cfg.ARENE_R_BASE);
    const a = groupe(p1, 'joueur', true), b = groupe(p2, 'adverse', true); lance(a, false); lance(b, true);
    let t = 0, ca = null, cb = null; while (t < cfg.PARTIE.dureeMaxDuel) { ph.majToupies(dt, {}); t += dt; if (ca == null && !a.some(ph.enJeu)) ca = t; if (cb == null && !b.some(ph.enJeu)) cb = t; if ((ca != null || cb != null) && t - Math.min(ca ?? 99, cb ?? 99) >= cfg.PARTIE.fenetreEgalite) break; }
    if (ca != null && cb != null) return [0.5, t, 1, 0, 0, 0]; const g = ca == null && cb == null ? M.resteCamp(a) >= M.resteCamp(b) : ca == null; return [g ? 1 : 0, t, 0, 0, g ? M.resteCamp(a) : 0, g ? 1 : 0];
  }
  for (let n = 0; n < (window.__N || 300) && !window.__stop; n++) { for (const q of window.__taches) { if (window.__stop) break; const r = q[0] === 'g' ? gobelins(q[1], q[2]) : q[0] === 'c' ? gobelins(q[1], window.__charges[q[2]]) : q[0] === 's' ? duel(window.__charges[q[1]], window.__charges[q[2]]) : duel(q[1], q[2]), o = (D.r[JSON.stringify(q)] ||= [0, 0, 0, 0, 0, 0, 0, 0, 0]); o[0]++; o[1] += r[0]; o[2] += r[0] ** 2; o[3] += r[1]; o[4] += r[2]; o[5] += r[3]; o[6] += r[3] ** 2; o[7] += r[4]; o[8] += r[5]; await ceder(); } D.tour = n; }
  vider(); D.fini = true;
})().catch(e => { window.__at = { err: String(e.stack || e) }; });
