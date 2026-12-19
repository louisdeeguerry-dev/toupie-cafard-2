// 19/12 : contrôle des RÈGLES DE COMBAT de Louis en VRAIE PHYSIQUE (src/physics.js), avant / après (globalThis.__COMBAT_AVANT_19_12).
// 1) Lancers contre les cafards (stratégies des bots, pièces niveau 3, étape 3, 15 % de lancers parfaits) : cafards tués par lancer.
// 2) Duels acheteur / non-acheteur dans l'arène de 35 cm : même stratégie, l'acheteur a 12 points (3 Lames, 3 Endurance, 3 Inertie, 3 Rotation).
// Contrôles (règles seulement) : aucune chute ratée (toupie en jeu avec rotation ≤ seuil après un pas), un seul choc par contact avec un mur
// (pas deux chocs de mur de la même toupie sur deux pas de suite).
// Usage (onglet du jeu) : window.__rcN = 40 ; window.__rcD = 100 ; fetch('/tests/regles-combat-physique.js').then(r => r.text()).then(eval)
// Résultats : window.__rc = { fini, avant: {...}, apres: {...} }
(async () => {
  const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, u = p => im[p] || p;
  const ph = await import(u('./src/physics.js')), bugs = await import(u('./src/bugs.js')), st = await import(u('./src/stats.js'));
  const cfg = await import(u('./src/config.js')), SG = await import(u('./src/strategies.js')), B = await import(u('./src/bots.js'));
  const CAF = await import(u('./src/data/cafards.js'));
  const { CAFARDS } = cfg, dt = 0.008, rnd = (a, c) => a + Math.random() * (c - a), ceder = () => new Promise(r => setTimeout(r, 0));
  const N = window.__rcN || 40, ND = window.__rcD || 100, S = SG.STRATEGIES, ACHATS = { lames: 3, endurance: 3, inertie: 3, puissance: 3 };
  const mk = (strat, points = {}) => { const b = B.creerBot('X'); b.equipe = SG.piecesDe(strat, b.equipe); b.nivPieces = Object.fromEntries(Object.values(b.equipe).map(p => [p, 3])); b.niveaux = { ...points }; return b; };
  const puiss = () => (Math.random() < 0.15 ? 1.25 : rnd(0.75, 1));
  let pas = 0, ratees = 0, doubles = 0, murs = 0;
  const dernierMur = new Map();
  const surveiller = (liste, regles) => { pas++; if (regles) for (const t of liste) if (ph.enJeu(t) && t.rotation <= ph.seuilDe(t)) ratees++; };
  const mur = t => { murs++; if (dernierMur.get(t) === pas - 1 || dernierMur.get(t) === pas) doubles++; dernierMur.set(t, pas); };
  function lancerCafards(j, regles) {
    ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
    const s = st.statsToupie(j.equipe, j.niveaux, j.nivPieces), etape = 3, n = 8;
    const cap = Math.max(1, CAFARDS.capacite + Math.round(s.nid)), vieBase = CAFARDS.vieCafard(n, etape);
    CAF.especesVague(cap, etape).forEach((type, i) => bugs.ajouterCafard({ vieBase, type, dore: false, delai: i * 0.05 }));
    let temps = 0, tues = 0;
    const cb = { tue(c, t) { if (t.camp === 'joueur') tues++; }, mur };
    for (let k = 0; k < 120; k++) { bugs.majCafards(dt, temps, []); temps += dt; }
    const g = Array.from({ length: s.toupies }, () => ph.creerToupieJeu(j.equipe, j.niveaux, 'joueur', j.nivPieces, {}));
    const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, false) * 0.92, ang = Math.atan2(-z, -x) + rnd(-0.35, 0.35), p = puiss();
    g.forEach((t, i) => { const da = (i - (g.length - 1) / 2) * 0.22; ph.lancerToupie(t, x + (i - (g.length - 1) / 2) * 0.03, z, Math.cos(ang + da), Math.sin(ang + da), p); t.s.multCafards = 1; });
    const t0 = temps;
    while (temps - t0 < 40) {
      const en = g.filter(ph.enJeu);
      bugs.majCafards(dt, temps, en); ph.majToupies(dt, cb); surveiller(g, regles); temps += dt;
      if (!en.length || !bugs.cafards.some(c => !c.mort)) break;
    }
    return { tues, duree: temps - t0 };
  }
  const groupe = (j, camp) => Array.from({ length: st.statsToupie(j.equipe, j.niveaux, j.nivPieces).toupies }, () => ph.creerToupieJeu(j.equipe, j.niveaux, camp, j.nivPieces, { duel: true }));
  function lancerG(g, haut) {
    const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, haut) * 0.92, ang = Math.atan2(-z, -x) + rnd(-0.35, 0.35), p = puiss();
    g.forEach((t, i) => { const da = (i - (g.length - 1) / 2) * 0.22; ph.lancerToupie(t, x + (i - (g.length - 1) / 2) * 0.03, z, Math.cos(ang + da), Math.sin(ang + da), p); });
  }
  function duel(A, C, regles) {
    ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(0.35);
    const ga = groupe(A, 'joueur'), gc = groupe(C, 'adverse'); lancerG(ga, false); lancerG(gc, true);
    let t = 0, ca = null, cc = null, contacts = 0;
    const cb = { choc(a, b) { if (a.camp !== b.camp) contacts++; }, mur }, tous = [...ga, ...gc];
    while (t < cfg.PARTIE.dureeMaxDuel) {
      ph.majToupies(dt, cb); surveiller(tous, regles); t += dt;
      if (ca == null && !ga.some(ph.enJeu)) ca = t; if (cc == null && !gc.some(ph.enJeu)) cc = t;
      if ((ca != null || cc != null) && t - Math.min(ca ?? 99, cc ?? 99) >= cfg.PARTIE.fenetreEgalite) break;
    }
    if (ca != null && cc != null && Math.abs(ca - cc) < cfg.PARTIE.fenetreEgalite) return { r: 'nul', contacts, t };
    if (ca != null || cc != null) return { r: ca == null ? 'V' : 'D', contacts, t };
    const f = g => Math.max(...g.map(x => (ph.enJeu(x) ? x.rotation / x.rotationMax : 0)));
    return { r: f(ga) >= f(gc) ? 'V' : 'D', contacts, t };
  }
  window.__rc = { fini: false };
  // 20/12 : window.__rcBascule = 'NOM' → « avant » = règles de combat AVEC l'interrupteur globalThis[NOM] (ex. '__GLISSE_LINEAIRE_19_12'), « après » = sans
  const v0 = globalThis.__COMBAT_AVANT_19_12, BASC = window.__rcBascule, b0 = BASC && globalThis[BASC];
  for (const mode of ['avant', 'apres']) {
    globalThis.__COMBAT_AVANT_19_12 = !BASC && mode === 'avant'; const regles = !!BASC || mode === 'apres';
    if (BASC) globalThis[BASC] = mode === 'avant';
    pas = 0; ratees = 0; doubles = 0; murs = 0; dernierMur.clear();
    let tues = 0, duree = 0;
    for (let i = 0; i < N; i++) { const r = lancerCafards(mk(S[i % S.length]), regles); tues += r.tues; duree += r.duree; if (i % 3 === 2) await ceder(); }
    const d = { V: 0, nul: 0, D: 0 }; let contacts = 0, tDuel = 0;
    for (let i = 0; i < ND; i++) { const strat = S[i % S.length], r = duel(mk(strat, ACHATS), mk(strat), regles); d[r.r]++; contacts += r.contacts; tDuel += r.t; if (i % 4 === 3) await ceder(); }
    window.__rc[mode] = { tuesParLancer: +(tues / N).toFixed(2), dureeLancer: +(duree / N).toFixed(1), acheteur: `${Math.round(100 * d.V / ND)} / ${Math.round(100 * d.nul / ND)} / ${Math.round(100 * d.D / ND)} (V/N/D %)`,
      contactsParDuel: +(contacts / ND).toFixed(1), dureeDuel: +(tDuel / ND).toFixed(1), chutesRatees: ratees, chocsMurDoubles: doubles, chocsMur: murs };
  }
  globalThis.__COMBAT_AVANT_19_12 = v0; if (BASC) globalThis[BASC] = b0;
  ph.viderToupies(); bugs.viderCafards(); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
  window.__rc.fini = true;
})();
