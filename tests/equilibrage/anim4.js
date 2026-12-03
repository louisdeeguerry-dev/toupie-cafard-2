const { chromium, devices } = require('playwright');
const [OUT, QUI] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage(QUI === 'tel' ? devices['Pixel 7'] : { viewport: { width: 1000, height: 650 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8126/');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('toupie-cafard-2-v1', JSON.stringify({ collection: { 'base-standard': 1, 'couronne-standard': 1, 'pointe-standard': 1, 'ame-vide': 1, 'pointe-clou': 2, 'engrenage-double': 1 }, equipe: { base: 'base-standard', couronne: 'couronne-standard', pointe: 'pointe-clou', ame: 'ame-vide', engrenage: 'engrenage-double' }, niveauxPieces: { 'pointe-clou': 2 }, niveau: 4, terrain: 'cuve', terrains: ['cuve'], mode: 'classee' })); });
  await p.reload(); await p.waitForTimeout(800);
  await p.evaluate(() => { __tc2.acceleration = 8; __tc2.sansConfirmation = true; const s = __tc2.save(); s.tutoFait = true; });
  await p.click('#jouer');
  const t0 = Date.now(); let n = 0;
  while (Date.now() - t0 < 300000 && n < 2) {
    await p.waitForTimeout(60);
    const e = await p.evaluate(() => {
      const P = __tc2.partie, { cafards } = __tc2.interne, vis = id => !document.getElementById(id).classList.contains('cache');
      const v = document.querySelector('.pv-vol'); if (v) return { pv: v.className, txt: v.innerText };
      if (vis('bilan')) { document.getElementById('pret').click(); return {}; }
      if (P.phase === 'jeu' && P.lancers > 0 && !P.mesToupies.some(t => t.lancee && !t.tombe)) {
        if (P.type === 'duel') { __tc2.acceleration = 1; __tc2.lancerDirect(0, 0, -1, 0.95); return {}; }
        __tc2.acceleration = 8; const c = cafards.filter(c => !c.mort && c.chute <= 0); if (c.length) __tc2.lancerDirect(c[0].x, 0.0001, -1, 0.9);
      }
      return {};
    });
    if (e.pv && n === 0) { n = 2; await p.waitForTimeout(2600); await p.screenshot({ path: OUT + '-1.png' }); const t1 = await p.evaluate(() => [...document.querySelectorAll('.pv-vol')].map(x => x.className + ':' + x.innerText.replace(/\n/g, ' ')).join(' | ')); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '-2.png' }); console.log(t1, '||', await p.evaluate(() => [...document.querySelectorAll('.pv-vol,.pv-badge')].map(x => x.className + ':' + x.innerText.replace(/\n/g, ' ')).join(' | '))); }
  }
  console.log('erreurs:', errs.join(' | ') || 'aucune'); await b.close();
})();
