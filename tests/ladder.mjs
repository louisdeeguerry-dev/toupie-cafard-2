// Classement (ladder) du classé en ligne (25/12, Louis : « ajoute un ladder aussi dans l'onglet classé »), dans le vrai jeu, avec un compte
// factice (Alice) et le faux serveur du classé (src/classeFactice.js) : rien dans la vraie base.
// Lancement : node tests/ladder.mjs <dossier de playwright-core> [dossier des images]   (serveur sans comptes sur http://localhost:8124)
// Contrôles : 100 lignes au plus, ordre, ex aequo à la même place, ma ligne en évidence, ma place en bas hors des 100, pas encore classé,
// liste vide, panne réseau, joueur sans match compté jamais listé, réponse sans identifiant ni e-mail, pseudo long sans débordement,
// bouton seulement en partie classée, textes en anglais ; images téléphone (360×640, 375×812) et PC (1000×650).
import { createRequire } from 'node:module';
import { join } from 'node:path';

const dossier = process.argv[2], images = process.argv[3];
if (!dossier) { console.error('Donne le dossier de playwright-core.'); process.exit(2); }
const { chromium } = createRequire(join(dossier, 'package.json'))('playwright-core');
let ok = 0, ko = 0;
const verif = (c, txt, detail = '') => { if (c) ok++; else ko++; console.log((c ? '  ok ' : '  ÉCHEC ') + txt + (c ? '' : ' ' + JSON.stringify(detail))); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });

// cas : { alice: points ou null (pas de match), autres: nombre de joueurs classés, horsLigne, langue }
async function ouvrir(cas, { w = 375, h = 812, image } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 700, hasTouch: w < 700 });
  await ctx.addInitScript(cas => {
    if (sessionStorage.getItem('__prep')) return; sessionStorage.setItem('__prep', '1');
    localStorage.setItem('tc2-comptes-factices', '1'); localStorage.setItem('tc2-musique', '0'); localStorage.setItem('tc2-langue', cas.langue || 'fr');
    localStorage.setItem('tc2-factice-base', JSON.stringify({ comptes: { 'alice@example.com': { uid: 'factice-alice', email: 'alice@example.com', pseudo: 'Alice', mdp: 'x' } }, sauvegardes: {} }));
    localStorage.setItem('tc2-factice-session', JSON.stringify('factice-alice'));
    const rang = {}, parties = {}, pseudos = {};
    for (let i = 0; i < cas.autres; i++) { const id = 'j' + i; rang[id] = 2600 - i * 20; parties[id] = 1 + (i % 3); pseudos[id] = 'Joueur' + i; }
    if (cas.autres > 2) { rang.j2 = rang.j1; pseudos.j1 = 'TrèsLongPseudo_2026x'; } // ex aequo, pseudo de 20 caractères
    rang.sansMatch = 9999; pseudos.sansMatch = 'SansMatch'; // des points mais aucun match compté : jamais listé
    if (cas.alice != null) { rang['factice-alice'] = cas.alice; parties['factice-alice'] = 4; }
    localStorage.setItem('tc2-factice-classe', JSON.stringify({ file: {}, matchs: {}, rang, parties, pseudos, meilleur: {} }));
  }, cas);
  const p = await ctx.newPage(); const erreurs = []; p.on('pageerror', e => erreurs.push(e.message));
  await p.goto(`http://localhost:${process.env.TC2_PORT || 8124}/?local&classe=1`);
  await p.waitForFunction(() => window.__tc2?.save && window.__comptes?.joueur && document.querySelector('[data-mode="classee"]'), null, { timeout: 60000 });
  await p.evaluate(() => { window.__tc2.save().tutoFait = true; document.querySelector('[data-mode="classee"]').click(); });
  await p.waitForTimeout(500);
  const bouton = await p.evaluate(() => { const b = document.getElementById('boutonLadder'); return !!b && getComputedStyle(b).display !== 'none' && b.getBoundingClientRect().width >= 40; });
  if (cas.horsLigne) await p.evaluate(() => localStorage.setItem('tc2-factice-hors-ligne', '1'));
  await p.evaluate(() => document.getElementById('boutonLadder').click());
  await p.waitForFunction(() => document.querySelector('#ladderVoile .ladder-corps') && !document.querySelector('#ladderVoile .ladder-corps').textContent.match(/Chargement|Loading/), null, { timeout: 15000 });
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const v = document.getElementById('ladderVoile'), lignes = [...v.querySelectorAll('.ladder-liste tr')];
    const val = tr => ({ place: +tr.cells[0].textContent, pseudo: tr.cells[1].textContent, points: +tr.cells[3].textContent, moi: tr.classList.contains('moi') });
    const ps = v.querySelector('.ladder-liste td.ps'), pan = v.querySelector('.panneau').getBoundingClientRect();
    return { lignes: lignes.map(val), bas: [...v.querySelectorAll('.ladder-moi tr')].map(val), info: v.querySelector('.ladder-info')?.textContent || '',
      titre: v.querySelector('h2').textContent, panneau: { g: pan.left, d: pan.right, larg: innerWidth }, debord: [...v.querySelectorAll('td')].some(td => td.getBoundingClientRect().right > pan.right + 1),
      hautLigne: lignes[0]?.getBoundingClientRect().height || 0,
      rangCoupe: [...v.querySelectorAll('td.rg')].some(td => getComputedStyle(td.querySelector('span')).display !== 'none' && td.scrollWidth > td.clientWidth + 1) };
  });
  if (image) await p.screenshot({ path: image });
  r.bouton = bouton; r.erreurs = erreurs;
  if (!cas.horsLigne) r.brut = await p.evaluate(async () => (await import('/src/classeFactice.js')).appeler('classe_ladder', {}, { uid: 'factice-alice', pseudo: 'Alice' }));
  await ctx.close();
  return r;
}
const img = n => images ? join(images, n) : undefined;

console.log('1. Alice parmi les 100 (téléphone 375×812)');
let r = await ouvrir({ alice: 1500, autres: 130 }, { image: img('ladder-telephone-375x812.png') });
verif(r.bouton, 'bouton 🏅 visible en partie classée');
verif(r.lignes.length === 100, '100 lignes', r.lignes.length);
verif(r.lignes.every((l, i) => i === 0 || l.points <= r.lignes[i - 1].points), 'points décroissants');
verif(r.lignes[1].place === 2 && r.lignes[2].place === 2 && r.lignes[3].place === 4, 'ex aequo : 2, 2 puis 4', r.lignes.slice(0, 4));
verif(!r.lignes.some(l => l.pseudo === 'SansMatch'), 'joueur sans match compté absent');
const a = r.lignes.filter(l => l.moi);
verif(a.length === 1 && a[0].pseudo === 'Alice' && a[0].place === 56, 'ma ligne en évidence, place 56 (ex aequo avec Joueur55)', a);
verif(r.bas.length === 0, 'pas de ligne en bas quand je suis dans les 100');
verif(!r.rangCoupe || r.panneau.larg < 700, 'rang en entier sur PC', r.rangCoupe);
verif(!r.debord && r.panneau.g >= 0 && r.panneau.d <= r.panneau.larg, 'rien ne déborde (pseudo de 20 caractères compris)', r.panneau);
verif(r.hautLigne >= 34, 'lignes assez hautes pour le doigt', r.hautLigne);
const cles = new Set(r.brut.top.flatMap(Object.keys).concat(Object.keys(r.brut.moi)));
verif([...cles].sort().join() === 'moi,place,points,pseudo', 'réponse : seulement place, pseudo, points, moi', [...cles]);
verif(!JSON.stringify(r.brut).match(/factice-alice|@|"j\d+"/), 'aucun identifiant ni e-mail dans la réponse');
verif(!r.erreurs.length, 'aucune erreur JS', r.erreurs);

console.log('2. Alice hors des 100 (téléphone 360×640)');
r = await ouvrir({ alice: 120, autres: 130 }, { w: 360, h: 640, image: img('ladder-telephone-360x640.png') });
verif(r.lignes.length === 100 && !r.lignes.some(l => l.moi), '100 lignes, sans moi');
verif(r.bas.length === 1 && r.bas[0].moi && r.bas[0].place === 125 && r.bas[0].pseudo === 'Alice', 'ma place en bas (125e)', r.bas);
verif(!r.debord, 'rien ne déborde à 360 px');

console.log('3. Pas encore classé (PC 1000×650)');
r = await ouvrir({ alice: null, autres: 130 }, { w: 1000, h: 650, image: img('ladder-pc-1000x650.png') });
verif(!r.rangCoupe, 'PC : rang « Maître de la Toupie » en entier');
verif(r.lignes.length === 100 && !r.bas.length && /pas encore classé/.test(r.info), 'liste + « pas encore classé »', r.info);

console.log('4. Liste vide');
r = await ouvrir({ alice: null, autres: 0 });
verif(!r.lignes.length && /Personne/.test(r.info), 'message « personne n’est encore classé »', r.info);

console.log('5. Panne réseau');
r = await ouvrir({ alice: 1500, autres: 130, horsLigne: true });
verif(!r.lignes.length && /indisponible/.test(r.info), 'message « indisponible »', r.info);

console.log('6. En anglais');
r = await ouvrir({ alice: 120, autres: 130, langue: 'en' }, { w: 1000, h: 650 });
verif(/Top players/.test(r.titre), 'titre anglais', r.titre);
verif(r.lignes.some(l => l.pseudo === 'TrèsLongPseudo_2026x') && r.bas[0]?.pseudo === 'Alice', 'pseudos jamais traduits');
r = await ouvrir({ alice: null, autres: 130, langue: 'en' });
verif(/not ranked yet/.test(r.info), '« not ranked yet »', r.info);

await nav.close();
console.log(`\n${ok} ok, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
