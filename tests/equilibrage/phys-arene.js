// 16/12 (Louis : « en début de partie on peut éviter la toupie adverse ; ceux qui jouent l'endurance et évitent les contacts sont trop
// avantagés ; réduire un peu les terrains ou changer leur forme ») : TAILLE DE L'ARÈNE DE DUEL en VRAIE PHYSIQUE.
// Pour chaque rayon : (1) duels « normaux » (les deux visent le centre) entre stratégies au hasard → part des duels SANS contact ;
// (2) une toupie d'endurance (Marathonien / Increvable) qui ÉVITE (lancer doux vers le côté) contre une autre stratégie qui vise le centre
// → % de victoires de celle qui évite, et part sans contact. Pièces niveau 3, sans achats (début de partie).
// Usage (onglet du jeu) : window.__areneR = [0.4, 0.35, 0.3] ; window.__areneN = 200 ; fetch('/tests/equilibrage/phys-arene.js').then(r => r.text()).then(eval)
// Résultats : window.__arene = { fini, lignes: { rayon: { normal: { duels, sansContact, contacts }, evite: { duels, victoires, sansContact } } } }
(async () => {
  const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, u = p => im[p] || p;
  const ph = await import(u('./src/physics.js')), bugs = await import(u('./src/bugs.js')), st = await import(u('./src/stats.js'));
  const cfg = await import(u('./src/config.js')), SG = await import(u('./src/strategies.js')), B = await import(u('./src/bots.js'));
  const RAYONS = window.__areneR || [0.4, 0.35, 0.3], N = window.__areneN || 200, dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a);
  const ceder = () => new Promise(r => setTimeout(r, 0));
  const S = SG.STRATEGIES, END = S.filter(s => ['marathon', 'increvable'].includes(s.id)), AUTRES = S.filter(s => !END.includes(s));
  const mk = strat => { const b = B.creerBot('X'); b.equipe = SG.piecesDe(strat, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(p => [p, 3])); b.niveaux = {}; return b; };
  const groupe = (j, camp) => Array.from({ length: st.calculer(st.niveauxToupie(j.equipe, j.niveaux, j.nivPieces)).toupies }, () => ph.creerToupieJeu(j.equipe, j.niveaux, camp, j.nivPieces, { duel: true }));
  const enJeuG = g => g.some(ph.enJeu);
  function lancerG(g, haut, evite) {
    const a = g[0];
    let x, z, ang, p;
    if (evite) { // éviter : depuis un bout du rail, le long de son propre bord, doucement
      const cote = Math.random() < 0.5 ? -1 : 1; x = cote * rnd(0.6, 0.95) * cfg.RAIL_XMAX; z = cfg.railZ(x, haut) * 0.92;
      ang = Math.atan2(0, -cote) + (haut ? 1 : -1) * rnd(0, 0.3); p = rnd(0.35, 0.55);
    } else { x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX; z = cfg.railZ(x, haut) * 0.92; ang = Math.atan2(-z, -x) + rnd(-0.35, 0.35); p = rnd(0.75, 1); }
    ph.lancerToupie(a, x, z, Math.cos(ang), Math.sin(ang), p);
    g.forEach((t, i) => { if (!i) return; const da = (i - (g.length - 1) / 2) * 0.22; ph.lancerToupie(t, x + (i - (g.length - 1) / 2) * 0.03, z, Math.cos(ang + da), Math.sin(ang + da), p); });
  }
  function duel(A, C, R, eviteA) { // { gagne: true (A) / false (C) / null, contacts }
    ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(R);
    const ga = groupe(A, 'joueur'), gc = groupe(C, 'adverse'); lancerG(ga, false, eviteA); lancerG(gc, true, false);
    let t = 0, ca = null, cc = null, contacts = 0;
    const cb = { choc(a, b, perte, bloque) { if (a.camp !== b.camp) contacts++; } };
    while (t < cfg.PARTIE.dureeMaxDuel) {
      ph.majToupies(dt, cb); t += dt;
      if (ca == null && !enJeuG(ga)) ca = t; if (cc == null && !enJeuG(gc)) cc = t;
      if ((ca != null || cc != null) && t - Math.min(ca ?? 99, cc ?? 99) >= cfg.PARTIE.fenetreEgalite) break;
    }
    let gagne;
    if (ca != null && cc != null && Math.abs(ca - cc) < cfg.PARTIE.fenetreEgalite) gagne = null;
    else if (ca != null || cc != null) gagne = ca == null;
    else { const f = g => Math.max(...g.map(x => (ph.enJeu(x) ? x.rotation / x.rotationMax : 0))); gagne = f(ga) >= f(gc); }
    return { gagne, contacts };
  }
  window.__arene = { fini: false, lignes: {} };
  const cuv0 = ph.CHOC.cuvette;
  for (const cas of RAYONS) { // un rayon, ou { R, cuvette } : arène creusée vers le centre (CHOC.cuvette)
    const R = cas.R ?? cas; ph.CHOC.cuvette = cas.cuvette ?? cuv0; const cle = cas.R ? R + ' cuvette ' + cas.cuvette : R;
    const n = { duels: 0, sansContact: 0, contacts: 0 }, e = { duels: 0, victoires: 0, nuls: 0, sansContact: 0 };
    for (let i = 0; i < N; i++) {
      const a = S[Math.floor(Math.random() * S.length)], c = S[Math.floor(Math.random() * S.length)];
      const r = duel(mk(a), mk(c), R, false); n.duels++; n.contacts += r.contacts; n.sansContact += r.contacts === 0;
      const r2 = duel(mk(END[i % END.length]), mk(AUTRES[i % AUTRES.length]), R, true); e.duels++; e.sansContact += r2.contacts === 0;
      if (r2.gagne === null) e.nuls++; else e.victoires += r2.gagne;
      if (i % 4 === 3) await ceder();
    }
    window.__arene.lignes[cle] = { normal: { duels: n.duels, sansContact: +(100 * n.sansContact / n.duels).toFixed(1), contactsParDuel: +(n.contacts / n.duels).toFixed(2) },
      evite: { duels: e.duels, victoires: +(100 * e.victoires / Math.max(1, e.duels - e.nuls)).toFixed(1), sansContact: +(100 * e.sansContact / e.duels).toFixed(1) } };
  }
  ph.viderToupies(); cfg.rayonArene(cfg.ARENE_R_BASE); ph.CHOC.cuvette = cuv0;
  window.__arene.fini = true;
})();
