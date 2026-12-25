// 25/12 (Équilibreur) : une stat seule à 5, 10, 20 points, en VRAIE PHYSIQUE : gobelins écrasés par lancer et duels gagnés (docs/LASER.md).
// Toupie de départ + points d'UNE stat. Gobelins : 10 neufs, mélange du jeu, étapes 1 et 5. Duels : contre la toupie de départ sans point, ou
// contre une autre stat au même nombre de points ; égalité = une demi-victoire. Visée vers le centre ± 20°, puissance 0,75 à 1.
// Usage (onglet du jeu) : window.__taches = [['g', 1, 'laser', 10], ['d', 'laser', 10, 'feu', 10], …] ; window.__N = 300 ;
// fetch('/tests/equilibrage/phys-pouvoirs.js').then(r => r.text()).then(eval) ; résultats : window.__pv.r[clé] = [n, somme, somme des carrés, durée, égalités, lignes posées, lignes touchées]
(async () => {
  const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), st = await I('./src/stats.js'), cfg = await I('./src/config.js'), CAF = await I('./src/data/cafards.js'), M = await I('./src/match.js'), P = await I('./src/data/pieces.js');
  const D = window.__pv = { fini: false, tour: -1, r: {} }, dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a), eq = { ...P.DEPART }, niv = Object.fromEntries(Object.values(eq).map(p => [p, 1]));
  const ceder = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  const pts = (s, p) => (s ? { [s]: p } : {});
  const groupe = (a, camp, duel) => Array.from({ length: st.statsToupie(eq, a, niv).toupies }, () => { const t = ph.creerToupieJeu(eq, a, camp, niv, duel ? { duel: true } : {}); t.s.multCafards = 1; return t; });
  const lance = (g, haut) => { const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, haut) * 0.92, a = Math.atan2(-z, -x) + rnd(-0.35, 0.35), p = rnd(0.75, 1); g.forEach((t, i) => { const o = i - (g.length - 1) / 2; ph.lancerToupie(t, x + o * 0.03, z, Math.cos(a + o * 0.22), Math.sin(a + o * 0.22), p); }); };
  const vider = () => { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); };
  const L = { l: 0, lc: 0 }; ph.relaisFx.f = (k, d) => { if (k === 'l') L.l++; if (k === 'lc' && d.eclate) L.lc++; }; // lignes de laser posées, touchées
  function gobelins(e, s, p) {
    vider(); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE); const vieBase = cfg.CAFARDS.vieCafard(1, e); let T = 0, tues = 0;
    CAF.especesVague(cfg.CAFARDS.capacite, e).forEach((type, i) => bugs.ajouterCafard({ vieBase, type, dore: false, delai: i * 0.05 }));
    for (let k = 0; k < 60; k++) { bugs.majCafards(dt, T, []); T += dt; }
    const g = groupe(pts(s, p), 'joueur', false); lance(g, false); const t0 = T;
    while (T - t0 < 90) { const en = g.filter(ph.enJeu); bugs.majCafards(dt, T, en); ph.majToupies(dt, { tue() { tues++; } }); T += dt; if (!en.length || !bugs.cafards.some(c => !c.mort)) break; }
    return [tues, T - t0, 0];
  }
  function duel(s, p, s2, p2) {
    vider(); ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_DUEL_NEUTRE || cfg.ARENE_R_BASE);
    const a = groupe(pts(s, p), 'joueur', true), b = groupe(pts(s2, p2), 'adverse', true); lance(a, false); lance(b, true);
    let t = 0, ca = null, cb = null; while (t < cfg.PARTIE.dureeMaxDuel) { ph.majToupies(dt, {}); t += dt; if (ca == null && !a.some(ph.enJeu)) ca = t; if (cb == null && !b.some(ph.enJeu)) cb = t; if ((ca != null || cb != null) && t - Math.min(ca ?? 99, cb ?? 99) >= cfg.PARTIE.fenetreEgalite) break; }
    if (ca != null && cb != null) return [0.5, t, 1]; return [(ca == null && cb == null ? M.resteCamp(a) >= M.resteCamp(b) : ca == null) ? 1 : 0, t, 0];
  }
  for (let n = 0; n < (window.__N || 300) && !window.__stop; n++) { for (const q of window.__taches) { const [k, ...x] = q, r = k === 'g' ? gobelins(...x) : duel(...x), o = (D.r[q.join('|')] ||= [0, 0, 0, 0, 0, 0, 0]); o[0]++; o[1] += r[0]; o[2] += r[0] ** 2; o[3] += r[1]; o[4] += r[2]; o[5] += L.l; o[6] += L.lc; L.l = L.lc = 0; await ceder(); } D.tour = n; }
  vider(); ph.relaisFx.f = null; D.fini = true;
})().catch(e => { window.__pv = { err: String(e.stack || e) }; });
