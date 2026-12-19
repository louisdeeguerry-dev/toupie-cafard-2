// 19/12 soir : coup sur un cafard selon la ROTATION (ajout de Louis aux règles de combat) — cafards tués par lancer en VRAIE PHYSIQUE,
// coup selon la vitesse (globalThis.__COUP_CAFARD_VITESSE) contre coup selon la rotation. Toupie de base (pièces standard), puis
// +6 points d'Endurance, d'Élan ou de Glisse. Étape 3, lancers depuis le rail vers le centre ± 20°, puissance 0,75 à 1, 15 % de parfaits.
// Usage (onglet du jeu) : window.__ccN = 120 ; fetch('/tests/coup-cafard-rotation.js').then(r => r.text()).then(eval)
// Résultats : window.__cc = { fini, lignes: { cas: { vitesse, rotation } } } (cafards tués par lancer)
(async () => {
  const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, u = p => im[p] || p;
  const ph = await import(u('./src/physics.js')), bugs = await import(u('./src/bugs.js')), st = await import(u('./src/stats.js'));
  const cfg = await import(u('./src/config.js')), CAF = await import(u('./src/data/cafards.js'));
  const { CAFARDS } = cfg, dt = 0.008, rnd = (a, c) => a + Math.random() * (c - a), ceder = () => new Promise(r => setTimeout(r, 0));
  const N = window.__ccN || 120;
  const EQ = { base: 'base-standard', couronne: 'couronne-standard', pointe: 'pointe-standard', ame: 'ame-vide', engrenage: 'engrenage-standard', ressort: 'ressort-standard' };
  const CAS = window.__ccCas || { base: {}, endurance: { endurance: 6 }, elan: { elan: 6 }, glisse: { glisse: 6 } };
  function lancer(points) {
    ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
    const s = st.statsToupie(EQ, points, {}), etape = 3, n = 8;
    const cap = Math.max(1, CAFARDS.capacite + Math.round(s.nid)), vieBase = CAFARDS.vieCafard(n, etape);
    CAF.especesVague(cap, etape).forEach((type, i) => bugs.ajouterCafard({ vieBase, type, dore: false, delai: i * 0.05 }));
    let temps = 0, tues = 0;
    const cb = { tue(c, t) { if (t.camp === 'joueur') tues++; } };
    for (let k = 0; k < 120; k++) { bugs.majCafards(dt, temps, []); temps += dt; }
    const t = ph.creerToupieJeu(EQ, points, 'joueur', {}, {});
    const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, false) * 0.92, ang = Math.atan2(-z, -x) + rnd(-0.35, 0.35);
    ph.lancerToupie(t, x, z, Math.cos(ang), Math.sin(ang), Math.random() < 0.15 ? 1.25 : rnd(0.75, 1)); t.s.multCafards = 1;
    const t0 = temps;
    while (temps - t0 < 40) {
      const en = [t].filter(ph.enJeu);
      bugs.majCafards(dt, temps, en); ph.majToupies(dt, cb); temps += dt;
      if (!en.length || !bugs.cafards.some(c => !c.mort)) break;
    }
    return tues;
  }
  window.__cc = { fini: false, lignes: {} };
  // 20/12 : window.__ccBascule = 'NOM' → colonnes « avec » / « sans » l'interrupteur globalThis[NOM] (ex. '__GLISSE_LINEAIRE_19_12'), coup selon la rotation
  const v0 = globalThis.__COUP_CAFARD_VITESSE, BC = window.__ccBascule, bc0 = BC && globalThis[BC];
  for (const [nom, points] of Object.entries(CAS)) {
    const ligne = {};
    for (const mode of BC ? ['avec', 'sans'] : ['vitesse', 'rotation']) {
      globalThis.__COUP_CAFARD_VITESSE = mode === 'vitesse'; if (BC) globalThis[BC] = mode === 'avec';
      let tues = 0;
      for (let i = 0; i < N; i++) { tues += lancer(points); if (i % 3 === 2) await ceder(); }
      ligne[mode] = +(tues / N).toFixed(2);
    }
    window.__cc.lignes[nom] = ligne;
  }
  globalThis.__COUP_CAFARD_VITESSE = v0; if (BC) globalThis[BC] = bc0;
  ph.viderToupies(); bugs.viderCafards();
  window.__cc.fini = true;
})();
