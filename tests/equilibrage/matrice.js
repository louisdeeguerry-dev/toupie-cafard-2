// Matrice des STYLES de toupie (stats de combat seulement) : chaque style affronte chaque style avec la vraie physique.
// Sortie JSON : victoires, égalités, coups reçus de chaque côté, durée. Usage : node matrice.js [duels par case] [CHOC json] [sortie]
const { chromium } = require('playwright');
const N = +(process.argv[2] || 40), CHOC = JSON.parse(process.argv[3] || '{}'), SORTIE = process.argv[4] || 'matrice.json';
const STYLES = {
  'Attaque lourde': { stats: { lames: 3, poids: 3, elan: 2 }, doux: false },
  'Rapide légère': { stats: { elan: 3, lames: 3, endurance: 1, poids: -2 }, doux: false },
  'Défense (tank)': { stats: { inertie: 3, endurance: 2, equilibre: 2 }, doux: true },
  'Endurance': { stats: { endurance: 3, equilibre: 2, souffle: 1, glisse: 1 }, doux: true },
  'Bobine Tesla': { stats: { arc: 3, puissance: 2, endurance: 1 }, doux: true },
  'Lance-toile': { stats: { toile: 3, endurance: 2, equilibre: 1 }, doux: true },
  'Feu': { stats: { feu: 3, elan: 2, glisse: 1 }, doux: false },
  'Laser': { stats: { laser: 3, elan: 2, rebond: 1 }, doux: false },
  'Critique': { stats: { critique: 3, lames: 2, elan: 1 }, doux: false },
  'Équilibrée': { stats: { lames: 1, inertie: 1, endurance: 1, elan: 1, poids: 1, equilibre: 1 }, doux: false },
  'Rebond (Élan)': { stats: { elan: 3, rebond: 3, lames: 1 }, doux: false },
  'Blocage': { stats: { blocage: 3, inertie: 2, lames: 1 }, doux: true },
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const noms = Object.keys(STYLES);
  const lignes = await Promise.all(noms.map(async A => {
    const p = await b.newPage({ viewport: { width: 200, height: 150 } }); await p.goto('http://localhost:8123/'); await p.waitForTimeout(1500);
    const r = await p.evaluate(async ({ A, STYLES, N, CHOC }) => {
      __tc2.acceleration = 0;
      const ph = await import('./src/physics.js'), cfg = await import('./src/config.js'), bugs = await import('./src/bugs.js'); const { PIECES, SLOTS } = await import('./src/data/pieces.js');
      const { COEF, ...autres } = CHOC; Object.assign(ph.CHOC, autres); if (COEF) Object.assign((await import('./src/stats.js')).COEF, COEF); cfg.rayonArene(0.55);
      const h = a => a[Math.floor(Math.random() * a.length)];
      // Pièces : pour chaque emplacement, la pièce qui colle le mieux au style (bonus sur ses stats − malus sur ses stats)
      const build = nom => {
        const st = STYLES[nom].stats, eq = {}, nv = {};
        for (const s of SLOTS) {
          const cands = PIECES.filter(p => p.slot === s.id && p.id !== 'engrenage-double').map(p => ({ p, sc: Object.entries(p.niveaux).reduce((a, [k, v]) => a + v * (st[k] || 0), 0) }));
          const best = cands.sort((x, y) => y.sc - x.sc)[0].p; eq[s.id] = best.id; nv[best.id] = 5;
        }
        const pos = Object.entries(st).filter(([, w]) => w > 0), tot = pos.reduce((a, [, w]) => a + w, 0), achats = {};
        for (const [k, w] of pos) achats[k] = Math.round(24 * w / tot);
        return { eq, nv, achats };
      };
      const lancer = (t, haut, doux, cible) => {
        const x = (Math.random() * 1.6 - 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, haut) * 0.92;
        const an = Math.atan2(-z, -x) + (Math.random() - 0.5) * (doux ? 0.1 : 0.15);
        ph.lancerToupie(t, x, z, Math.cos(an), Math.sin(an), doux ? 0.45 : 0.95);
      };
      const res = {};
      for (const B of Object.keys(STYLES)) {
        let gA = 0, eg = 0, dur = 0, kA = 0, kB = 0, chrono = 0;
        for (let g = 0; g < N; g++) {
          ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true);
          const ba = build(A), bb = build(B);
          const a = ph.creerToupieJeu(ba.eq, ba.achats, 'joueur', ba.nv, { duel: true }), c = ph.creerToupieJeu(bb.eq, bb.achats, 'adverse', bb.nv, { duel: true });
          lancer(a, false, STYLES[A].doux); lancer(c, true, STYLES[B].doux);
          let t = 0, ta = null, tc = null; const cb = { choc: (att, ci, perte) => { if (perte > 0) { if (ci === a) kA++; else if (ci === c) kB++; } } };
          while (t < 25) { ph.majToupies(1 / 60, cb); bugs.majCafards(1 / 60, t, []); t += 1 / 60; if (ta == null && !ph.enJeu(a)) ta = t; if (tc == null && !ph.enJeu(c)) tc = t; if ((ta != null || tc != null) && t - Math.min(ta ?? 99, tc ?? 99) > 0.3) break; }
          if (ta != null && tc != null && Math.abs(ta - tc) < 0.3) eg++;
          else if (tc != null && ta == null) gA++;
          else if (ta == null && tc == null) { chrono++; if (a.rotation / a.rotationMax > c.rotation / c.rotationMax) gA++; }
          dur += t;
        }
        res[B] = { v: +(gA / N).toFixed(2), eg: +(eg / N).toFixed(2), coupsRecus: +(kA / N).toFixed(1), coupsDonnes: +(kB / N).toFixed(1), duree: +(dur / N).toFixed(1), chrono: +(chrono / N).toFixed(2) };
      }
      return res;
    }, { A, STYLES, N, CHOC });
    await p.close(); return [A, r];
  }));
  await b.close();
  const M = Object.fromEntries(lignes);
  require('fs').writeFileSync(SORTIE, JSON.stringify({ STYLES, CHOC, N, M }, null, 1));
  // Résumé : victoire moyenne de chaque style, coups reçus moyens
  for (const A of noms) { const r = Object.values(M[A]); const m = k => r.reduce((s, x) => s + x[k], 0) / r.length; console.log(A.padEnd(16), 'score', Math.round(100 * (m('v') + m('eg') / 2)) + '% (égalité = ½)', '· victoires', Math.round(100 * m('v')) + '%', '· coups reçus', m('coupsRecus').toFixed(1), '· donnés', m('coupsDonnes').toFixed(1), '· durée', m('duree').toFixed(1) + 's'); }
})();
