const st = await import('../../src/stats.js');
const { PIECES, SLOTS } = await import('../../src/data/pieces.js');
const STYLES = JSON.parse(await (await import('fs')).promises.readFile('' + (process.env.SORTIE || new URL('./sorties/', import.meta.url).pathname) + 'matrice-final.json', 'utf8')).STYLES;
const out = {};
for (const [nom, S] of Object.entries(STYLES)) {
  const eq = {}, nv = {};
  for (const s of SLOTS) { const best = PIECES.filter(p => p.slot === s.id && p.id !== 'engrenage-double').map(p => ({ p, sc: Object.entries(p.niveaux).reduce((a, [k, v]) => a + v * (S.stats[k] || 0), 0) })).sort((x, y) => y.sc - x.sc)[0].p; eq[s.id] = best.id; nv[best.id] = 5; }
  const pos = Object.entries(S.stats).filter(([, w]) => w > 0), tot = pos.reduce((a, [, w]) => a + w, 0), ach = {};
  for (const [k, w] of pos) ach[k] = Math.round(24 * w / tot);
  const n = st.niveauxToupie(eq, ach, nv), c = st.calculer(n);
  out[nom] = { seuil: +c.seuilChute.toFixed(3), usure: +c.usure.toFixed(4), lames: +c.lames.toFixed(3), masse: +c.masse.toFixed(1), vitesse: +c.vitesse.toFixed(2), inertie: +c.inertie.toFixed(3), crit: +(c.crit || 0).toFixed(3), critMult: +(c.critMult || 2).toFixed(2), rotation: Math.round(c.tours), arc: +(c.arc || 0).toFixed(2), toile: +(c.toile || 0).toFixed(2), laser: +(c.laser || 0).toFixed(2), feu: +(c.feu || 0).toFixed(2), souffle: +(c.souffle || 0).toFixed(3) };
}
(await import('fs')).writeFileSync('' + (process.env.SORTIE || new URL('./sorties/', import.meta.url).pathname) + 'styles-stats.json', JSON.stringify(out, null, 1));
