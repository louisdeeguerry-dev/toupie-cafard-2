// Engrenage double contre lanceur simple, mêmes autres pièces, vraie physique. Usage : node double.js [duels par build]
const { chromium } = require('playwright');
const N = +(process.argv[2] || 60);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage({ viewport: { width: 200, height: 150 } }); await p.goto('http://localhost:8123/'); await p.waitForTimeout(1500);
  const r = await p.evaluate(async ([N, AFF, PART, SEUIL]) => {
    __tc2.acceleration = 0;
    const ph = await import('./src/physics.js'), cfg = await import('./src/config.js'), bugs = await import('./src/bugs.js'), st = await import('./src/stats.js');
    const { PIECES, SLOTS } = await import('./src/data/pieces.js'); cfg.rayonArene(0.55);
    const h = a => a[Math.floor(Math.random() * a.length)];
    const groupe = (eq, nv, camp, haut) => {
      const n = st.statsToupie(eq, {}, nv).toupies, l = [], aff = AFF ** (n - 1), part = (PART || cfg.PARTIE.multiPartage) ** (n - 1);
      const x = (Math.random() * 1.6 - 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, haut) * 0.92, a0 = Math.atan2(-z, -x) + (Math.random() - 0.5) * 0.3, pu = 0.6 + Math.random() * 0.4;
      for (let i = 0; i < n; i++) { const t = ph.creerToupieJeu(eq, {}, camp, nv, { duel: true }); const a = a0 + (i - (n - 1) / 2) * 0.22;
        ph.lancerToupie(t, x + (i - (n - 1) / 2) * 0.03, z, Math.cos(a), Math.sin(a), pu); t.rotationMax *= aff; t.rotation = t.rotationMax; if (n > 1) { t.partage = part; if (SEUIL) t.s.seuilChute = Math.min(0.8, t.s.seuilChute / aff); } l.push(t); }
      return l;
    };
    const pct = t => Math.max(0, t.rotation / t.rotationMax - t.s.seuilChute);
    let gD = 0, gS = 0, eg = 0, degD = 0, degS = 0;
    for (let g = 0; g < N * 6; g++) {
      const eq = Object.fromEntries(SLOTS.map(sl => [sl.id, h(PIECES.filter(p => p.slot === sl.id && p.id !== 'engrenage-double')).id]));
      const nv = Object.fromEntries(Object.values(eq).map(id => [id, 5]));
      const eqD = { ...eq, engrenage: 'engrenage-double' }, nvD = { ...nv, 'engrenage-double': 1 };
      ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true);
      const D = groupe(eqD, nvD, 'joueur', false), S = groupe(eq, nv, 'adverse', true);
      let t = 0, tD = null, tS = null;
      while (t < 35) { ph.majToupies(1 / 60, {}); t += 1 / 60;
        if (t > 25) for (const x of [...D, ...S]) if (ph.enJeu(x)) x.rotation -= x.rotationMax * 0.05 * (t - 25) / 60;
        if (tD == null && !D.some(ph.enJeu)) tD = t; if (tS == null && !S.some(ph.enJeu)) tS = t;
        if ((tD != null || tS != null) && t - Math.min(tD ?? 99, tS ?? 99) > 0.3) break; }
      if (tD != null && tS != null && Math.abs(tD - tS) < 0.3) eg++;
      else if (tS != null && tD == null) { gD++; degD += D.reduce((a, x) => a + (ph.enJeu(x) ? pct(x) : 0), 0) / Math.SQRT2; }
      else { gS++; degS += S.reduce((a, x) => a + (ph.enJeu(x) ? pct(x) : 0), 0); }
    }
    const n = gD + gS + eg;
    return { duels: n, double: Math.round(100 * gD / n) + '%', simple: Math.round(100 * gS / n) + '%', egalites: eg, pvMoyensInfligesDouble: (100 * degD / (gD || 1)).toFixed(1), pvMoyensInfligesSimple: (100 * degS / (gS || 1)).toFixed(1) };
  }, [N, +(process.env.AFF || 0.7), +(process.env.PART || 0), !!process.env.SEUIL]);
  console.log(JSON.stringify(r)); await b.close();
})();
