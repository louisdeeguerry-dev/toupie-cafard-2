// Test MIROIR (9/12, Louis : « l'Inertie est l'exact inverse des Lames ») : deux toupies identiques, l'une avec +L niveaux de Lames,
// l'autre avec +L niveaux d'Inertie, lancées en miroir (mêmes positions retournées, même force), sans hasard. Elles doivent
// s'infliger exactement les mêmes dégâts et finir à égalité. Usage (serveur 8123) : node tests/equilibrage/miroir-lames-inertie.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 300 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8123/'); await p.waitForFunction(() => window.__tc2, null, { timeout: 60000 });
  const r = await p.evaluate(async () => {
    __tc2.acceleration = 0; Math.random = () => 0.5; // aucun hasard
    const ph = await import('./src/physics.js'), { RAIL_XMAX, railZ } = await import('./src/config.js');
    const eq = { ...__tc2.save().equipe }, res = [];
    for (const L of [6, 20, 40]) for (const [x0, ang] of [[0.3, 0.2], [-0.5, -0.3], [0.1, 0]]) {
      ph.viderToupies(); ph.choisirTerrain(null); ph.modeDuel(true);
      const a = ph.creerToupieJeu(eq, { lames: L }, 'joueur', {}, { duel: true }), c = ph.creerToupieJeu(eq, { inertie: L }, 'adverse', {}, { duel: true });
      const x = x0 * RAIL_XMAX, z = railZ(x, false) * 0.92, an = Math.atan2(-z, -x) + ang;
      ph.lancerToupie(a, x, z, Math.cos(an), Math.sin(an), 0.9); ph.lancerToupie(c, -x, -z, -Math.cos(an), -Math.sin(an), 0.9); // miroir parfait
      let dA = 0, dC = 0, t = 0;
      const cb = { choc: (att, cible, perte) => { if (cible === a) dA += perte; else dC += perte; } };
      while (t < 25 && ph.enJeu(a) && ph.enJeu(c)) { ph.majToupies(1 / 60, cb); t += 1 / 60; }
      res.push({ L, dLames: +dA.toFixed(3), dInertie: +dC.toFixed(3), finLames: +(a.rotation / a.rotationMax).toFixed(4), finInertie: +(c.rotation / c.rotationMax).toFixed(4), t: +t.toFixed(2) });
    }
    return res;
  });
  for (const x of r) console.log(`+${x.L} niv : dégâts reçus par la toupie Lames ${x.dLames} / Inertie ${x.dInertie} · rotation finale ${x.finLames} / ${x.finInertie} · ${x.t} s ${Math.abs(x.finLames - x.finInertie) < 1e-3 ? '✔ égalité' : '✘'}`);
  await b.close();
})();
