const { chromium } = require('playwright');
const S = (process.env.SORTIE || __dirname + '/sorties') + '/';
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 800, height: 600 } });
const pages = [], errs = [];
for (let i = 0; i < 4; i++) { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(i + ': ' + e.message)); pages.push(p);
  await p.goto('http://localhost:8126/?local'); await p.waitForTimeout(1800);
  await p.evaluate(i => { const s = __tc2.save(); s.tutoFait = true; s.pseudo = ['Hote', 'Bea', 'Cid', 'Dan'][i]; document.querySelector('#nav [data-nav="ami"]').click(); }, i); await p.waitForTimeout(400); }
const [h, g1, g2, g3] = pages;
await h.click('#creerDefi'); await h.waitForTimeout(600);
await h.evaluate(() => { const c = document.getElementById('salonBots'); c.checked = false; c.dispatchEvent(new Event('change')); });
const code = (await h.textContent('#codeTexte')).trim();
for (const g of [g1, g2, g3]) { await g.fill('#codeAmi', code); await g.click('#rejoindreDefi'); await g.waitForTimeout(2500); }
console.log('salon hôte:', (await h.textContent('#salonJoueurs')).trim(), '|', (await h.textContent('#salonCompo')).trim(), '| invité:', (await g1.textContent('#statutDefi')).trim(), '| lancé?', await g1.isVisible('#hud'));
await h.screenshot({ path: S + 'multi-salon.png' });
await h.click('#lancerDefi'); await h.waitForTimeout(2000);
console.log('départ :', await Promise.all(pages.map(p => p.evaluate(() => __tc2.partie.joueurs.map(j => j.nom + (j.bot ? '🤖' : '')).join(',')))));
for (const p of pages) await p.evaluate(() => { __tc2.acceleration = 6; __tc2.sansConfirmation = true; });
const t0 = Date.now(); let last = '';
let tue = false;
while (Date.now() - t0 < 200000) {
  if (!tue) { tue = await h.evaluate(() => { const P = __tc2.partie; if (P.type !== "duel") return false; const v = P.joueurs.find(j => j.nom === "Dan"); if (v) v.vies = -1; return true; }); }
  for (const p of pages) await p.evaluate(() => {
    const P = __tc2.partie;
    if (P.phase === 'jeu' && !P.mesToupies.length) try { __tc2.lancerDirect(0, 0.0001, -1, 0.9); } catch {}
    const pret = document.getElementById('pret'); if (pret && pret.offsetParent) pret.click();
  }).catch(() => {});
  const etat = await Promise.all(pages.map(p => p.evaluate(() => `${__tc2.partie.manche}:${__tc2.partie.phase}:${__tc2.partie.type}:${__tc2.partie.joueurs.filter(j => j.elimine).length}el:${__tc2.partie.moi.elimine ? 'MORT' : ''}`).catch(() => '?')));
  const s = etat.join(' | '); if (s !== last) { console.log(Math.round((Date.now() - t0) / 1000) + 's', s); last = s; }
  await h.waitForTimeout(700);
}

console.log('erreurs', errs.slice(0, 5)); await b.close(); })();
