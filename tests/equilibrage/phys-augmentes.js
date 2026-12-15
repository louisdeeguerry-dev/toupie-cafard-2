// 15/12 (grande phase d'équilibrage) : les augmentes qui donnent des POINTS (Canon de verre, Kamikaze…) en VRAIE PHYSIQUE.
// Pour chaque stratégie : toupie AVEC les points de l'augmente contre la même SANS, en duel réel (src/physics.js),
// et la même chose avec le modèle rapide des bots (duelSimule) : si les deux % diffèrent beaucoup, le réglage
// fait au tournoi rapide (reglage-augmentes.mjs) est faux pour cette augmente.
// Usage (onglet du jeu, ?t=... ) : fetch('/tests/equilibrage/phys-augmentes.js').then(r => r.text()).then(eval) ; résultats dans window.__phys
(async () => {
  const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, u = p => im[p] || p;
  const ph = await import(u('./src/physics.js')), bugs = await import(u('./src/bugs.js')), st = await import(u('./src/stats.js'));
  const cfg = await import(u('./src/config.js')), SG = await import(u('./src/strategies.js')), B = await import(u('./src/bots.js'));
  const { AUGMENTE } = await import(u('./src/data/augmentes.js'));
  const CAS = window.__physCas || null; // { nom: points } : mesurer des points quelconques (ex. +2 d'une seule stat)
  const IDS = CAS ? Object.keys(CAS) : window.__physIds || Object.values(AUGMENTE).filter(a => a.fx.points && !a.fx.points.nid && !a.fx.points.tirelire && !a.fx.points.chance).map(a => a.id);
  const N = window.__physN || 16, dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a);
  const ceder = () => new Promise(r => setTimeout(r, 0));
  const groupe = (j, camp) => Array.from({ length: st.calculer(st.niveauxToupie(j.equipe, j.niveaux, j.nivPieces)).toupies }, () => ph.creerToupieJeu(j.equipe, j.niveaux, camp, j.nivPieces, { duel: true }));
  const enJeuG = g => g.some(ph.enJeu);
  function lancerG(g, haut) {
    const a = g[0], x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, haut) * 0.92, ang = Math.atan2(-z, -x) + rnd(-0.35, 0.35), p = rnd(0.75, 1);
    ph.lancerToupie(a, x, z, Math.cos(ang), Math.sin(ang), p);
    g.forEach((t, i) => { if (!i) return; const da = (i - (g.length - 1) / 2) * 0.22; ph.lancerToupie(t, x + (i - (g.length - 1) / 2) * 0.03, z, Math.cos(ang + da), Math.sin(ang + da), p); });
  }
  function duel(A, C) { // true : A gagne ; false : C gagne ; null : égalité
    ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_DUEL_NEUTRE);
    const ga = groupe(A, 'joueur'), gc = groupe(C, 'adverse'); lancerG(ga, false); lancerG(gc, true);
    let t = 0, ca = null, cc = null;
    while (t < cfg.PARTIE.dureeMaxDuel) {
      ph.majToupies(dt, {}); t += dt;
      if (ca == null && !enJeuG(ga)) ca = t; if (cc == null && !enJeuG(gc)) cc = t;
      if ((ca != null || cc != null) && t - Math.min(ca ?? 99, cc ?? 99) >= cfg.PARTIE.fenetreEgalite) break;
    }
    if (ca != null && cc != null && Math.abs(ca - cc) < cfg.PARTIE.fenetreEgalite) return null;
    if (ca != null || cc != null) return ca == null;
    const f = g => Math.max(...g.map(x => (ph.enJeu(x) ? x.rotation / x.rotationMax : 0)));
    return f(ga) >= f(gc);
  }
  window.__phys = { fini: false, lignes: {} };
  if (window.__physPaires) { // stratégie contre stratégie (pièces niveau 3, sans points) : % de victoires de la 1re
    const mk = st => { const b = B.creerBot('X'); b.equipe = SG.piecesDe(st, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(p => [p, 3])); b.niveaux = {}; b.habilete = 0.6; return b; };
    const S = SG.STRATEGIES;
    for (let i = 0; i < S.length; i++) for (let k = i + 1; k < S.length; k++) {
      let v = 0, n = 0;
      for (let d = 0; d < window.__physPaires; d++) { const A = mk(S[i]), C = mk(S[k]); const r = d % 2 ? duel(A, C) : (x => (x == null ? null : !x))(duel(C, A)); if (r != null) { v += r; n++; } if (d % 4 === 3) await ceder(); }
      window.__phys.lignes[S[i].id + '|' + S[k].id] = { v, n };
    }
    window.__phys.fini = true; return;
  }
  for (const id of IDS) {
    let vP = 0, nP = 0, vB = 0, nB = 0;
    for (const strat of SG.STRATEGIES) {
      const base = () => { const b = B.creerBot('X'); b.equipe = SG.piecesDe(strat, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(p => [p, 3])); b.niveaux = {}; b.habilete = 0.6; return b; };
      const avec = base(), sans = base(); sans.equipe = avec.equipe; sans.nivPieces = avec.nivPieces;
      avec.niveaux = { ...(CAS ? CAS[id] : AUGMENTE[id].fx.points) };
      for (let i = 0; i < N; i++) {
        const r = i % 2 ? duel(avec, sans) : (x => (x == null ? null : !x))(duel(sans, avec)); // on alterne les côtés
        if (r != null) { vP += r; nP++; }
        vB += B.duelSimule(avec, sans) === avec; nB++;
        if (i % 4 === 3) await ceder();
      }
      for (let i = 0; i < 400; i++) { vB += B.duelSimule(avec, sans) === avec; nB++; }
    }
    window.__phys.lignes[id] = { physique: +(100 * vP / Math.max(1, nP)).toFixed(0), modele: +(100 * vB / nB).toFixed(0), duels: nP };
  }
  window.__phys.fini = true;
})();
