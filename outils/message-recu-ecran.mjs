// Essai d'écran du message reçu (src/messageRecu.js) : vrai SQL dans une base locale, Chrome sans fenêtre, rien ne sort de localhost.
// node outils/message-recu-ecran.mjs <dossier pglite> [dossier captures] [playwright-core]
import { page, clic, attendre, photo, dire, regler, db, SQL, journal, dehors, ok, finir, arret, nav } from './communaute-banc.mjs';
const U = i => '00000000-0000-4000-8000-' + String(i).padStart(12, '0');
await db.exec(SQL('communaute.sql')); await db.exec(SQL('amis-presence.sql'));
for (const [c, v] of Object.entries({ longueur: 80, ecart_s: 0, par_minute: 100, par_jour: 1000, age_compte_min: 10, masque_apres: 2, age_signaleur_min: 10, signalements_jour: 10, garde_general_h: 48, garde_prive_j: 10, garde_signalement_j: 20, ouvert_general: 1, ouvert_prive: 1 })) await regler(c, v);
await db.exec(`insert into public.ami_lien (de, vers, accepte) values ('${U(3)}', '${U(1)}', true)`); // Gamma est aussi un ami d'Alpha
const ecrit = (de, vers, x) => db.query('insert into public.commu_prive (de, vers, texte) values ($1, $2, $3)', [U(de), U(vers), x]);
const general = (de, x) => db.query('insert into public.commu_message (de, texte) values ($1, $2)', [U(de), x]);
const espion = () => { // sons demandés et éclats joués ; l'horloge de la page peut être avancée pour ne pas attendre 45 s
  globalThis.__sons = []; globalThis.__eclats = []; const a = Element.prototype.animate, now = performance.now.bind(performance); let plus = 0; globalThis.__avancer = ms => { plus += ms; }; performance.now = () => now() + plus;
  Element.prototype.animate = function (k, o) { const c = this.id || this.className; if (/chat|commu|^ct|^cm|chip/.test(c)) globalThis.__eclats.push([c, this.textContent.trim().slice(0, 40), k.length, JSON.stringify(k).includes('1.28')]); return a.call(this, k, o); };
};
async function ouvrir(o = {}) {
  const p = await page(1, { regles: true, init: espion, ...o });
  await p.evaluate(async () => { const u = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports['./src/audio.js'], A = await import(u), f = A.sfx.messageRecu; A.sfx.messageRecu = (...x) => { globalThis.__sons.push(performance.now()); return f(...x); }; });
  return p;
}
const vu = p => p.evaluate(() => ({ sons: __sons.length, eclats: __eclats, bandeau: document.getElementById('messageBandeau')?.innerText.replace(/\s+/g, ' ') ?? null }));
const vider = p => p.evaluate(() => { __avancer(3100); __sons.length = __eclats.length = 0; document.getElementById('messageBandeau')?.remove(); });
const avancer = (p, ms) => p.evaluate(ms => __avancer(ms), ms);
const quand = async (p, f, arg, ms = 9000) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false);
const devant = (p, s) => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest(s); }, s); // rien par-dessus
const son1 = p => quand(p, () => __sons.length > 0);
const fermerTout = p => p.evaluate(() => { for (const v of document.querySelectorAll('.voile')) v.classList.add('cache'); });

async function serie(nom, o) {
  await db.exec('delete from public.commu_prive; delete from public.commu_message; delete from public.ami_blocage');
  await ecrit(2, 1, 'ancien message'); const p = await ouvrir(o); await fermerTout(p); let v;
  ok(await quand(p, () => document.querySelector('#chatBulle .badge')?.textContent === '1'), `${nom} : ancien message, pastille à 1`); await p.waitForTimeout(700); v = await vu(p);
  ok(!v.sons && !v.eclats.length && !v.bandeau, `${nom} : ancien message, ni son ni effet`, v);
  // Accueil, chat replié
  await ecrit(2, 1, 'coucou'); await avancer(p, 21000); ok(await son1(p), `${nom} : accueil replié, son`); await p.waitForTimeout(300); v = await vu(p);
  ok(v.eclats.length === 1 && v.eclats[0][0].includes('chatBulle') && v.sons === 1 && !v.bandeau, `${nom} : une pulsation sur le bouton 💬`, v);
  ok(await p.evaluate(() => document.querySelector('#chatBulle .badge').textContent) === '2', `${nom} : pastille à 2`);
  if (!o.calme) await photo(p, `1-accueil-${nom}`);
  // Rafale : 3 messages, lus en deux fois en moins de 3 s
  await vider(p); await ecrit(2, 1, 'a'); await ecrit(3, 1, 'b'); await avancer(p, 21000); await son1(p); await ecrit(2, 1, 'c'); await p.evaluate(() => dispatchEvent(new CustomEvent('tc2-amis')));
  await p.waitForTimeout(600); v = await vu(p); ok(v.sons === 1, `${nom} : rafale, un seul son`, v);
  // Fenêtre ouverte sur le général, un ami écrit
  await clic(p, '#chatBulle'); await p.waitForTimeout(1500); await clic(p, '#chatTabs [data-onglet="general"]'); await p.waitForTimeout(1500); await vider(p); let avant = journal.length;
  await ecrit(3, 1, 'je suis Gamma'); await avancer(p, 6000); ok(await son1(p), `${nom} : fenêtre sur Général, son`);
  ok(await quand(p, () => __eclats.some(e => /^ct/.test(e[0]) && e[1].includes('Gamma'))), `${nom} : l'onglet de Gamma s'allume`, await vu(p));
  ok(await p.evaluate(() => [...document.querySelectorAll('.ct')].find(e => e.textContent.includes('Gamma'))?.querySelector('.badge')?.textContent > 0), `${nom} : nombre de non lus sur l'onglet`);
  // Conversation ouverte : léger éclat du message, sans son
  await p.evaluate(() => [...document.querySelectorAll('.ct-nom[data-qui]')].find(e => e.dataset.qui === 'Beta-2').click()); await attendre(p, 'coucou', '#commuListe'); await p.waitForTimeout(700); await vider(p);
  await ecrit(2, 1, 'sous tes yeux'); await avancer(p, 6000); await attendre(p, 'sous tes yeux', '#commuListe'); await p.waitForTimeout(400); v = await vu(p);
  ok(!v.sons && v.eclats.length === 1 && v.eclats[0][0].startsWith('cm') && v.eclats[0][1].includes('sous tes yeux'), `${nom} : conversation ouverte, léger éclat seul`, v);
  await vider(p); await dire(p, 'moi-meme'); await attendre(p, 'moi-meme', '#commuListe'); await p.waitForTimeout(600); v = await vu(p); ok(!v.sons && !v.eclats.length, `${nom} : mon message, rien`, v);
  // Un autre ami pendant ce temps
  await vider(p); await ecrit(3, 1, 'et moi ?'); await avancer(p, 6000); ok(await son1(p), `${nom} : autre ami pendant une conversation, son`); ok(await quand(p, () => __eclats.some(e => /^ct/.test(e[0]) && e[1].includes('Gamma'))), `${nom} : son onglet s'allume`);
  // Chat général : point seulement
  await vider(p); await general(4, 'bonjour tous'); let point = false; for (let i = 0; i < 14 && !point; i++) { await avancer(p, 16000); await p.waitForTimeout(900); point = await p.evaluate(() => !!document.querySelector('[data-onglet="general"] .ct-point')); }
  v = await vu(p); ok(point, `${nom} : point sur l'onglet Général`); ok(!v.sons && !v.bandeau && !v.eclats.length, `${nom} : général sans son ni effet`, v);
  if (nom === 'PC') await photo(p, '2-onglets-PC');
  await clic(p, '#chatTabs [data-onglet="general"]'); await p.waitForTimeout(1500); ok(!await p.evaluate(() => !!document.querySelector('.ct-point')), `${nom} : point parti une fois lu`);
  // Menus : bandeau, texte jamais interprété, appels
  await clic(p, '#chatReplier'); await p.waitForTimeout(300);
  for (const e of ['atelier', 'boutiqueMeta', 'collection', 'missions']) {
    await p.evaluate(e => __tc2.allerA(e), e); await p.waitForTimeout(900); await fermerTout(p); await vider(p); await avancer(p, 46000); await p.waitForTimeout(1500); await vider(p); await p.waitForTimeout(300); avant = journal.length;
    await ecrit(2, 1, `<img src=x onerror=globalThis.__pirate=1> ${e}`); await avancer(p, 39500); ok(await quand(p, () => document.getElementById('messageBandeau')), `${nom} : bandeau dans ${e}`); await p.waitForTimeout(300); v = await vu(p);
    const pir = await p.evaluate(() => [globalThis.__pirate ?? null, document.querySelector("#messageBandeau span").children.length, document.querySelector("#messageBandeau b").children.length, document.getElementById("messageBandeau").innerHTML.slice(0, 260)]); ok(v.sons === 1 && /Beta-2/.test(v.bandeau) && v.bandeau.includes("<img src=x") && !pir[0] && !pir[1] && !pir[2], `${nom} : ${e}, pseudo et texte brut, un son`, [v, pir]);
    const r = await p.evaluate(() => { const b = document.getElementById('messageBandeau').getBoundingClientRect(); return { dedans: b.left >= 0 && b.right <= innerWidth && b.top >= 0, haut: b.height, y: b.top / innerHeight, dessus: [...document.querySelectorAll('button')].filter(e => e.id !== 'messageBandeau' && !e.closest('#chatFen')).filter(e => { const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; return q.width > 1 && x > b.left && x < b.right && y > b.top && y < b.bottom && document.elementFromPoint(x, y)?.closest('#messageBandeau'); }).map(e => e.id || e.textContent.trim().slice(0, 20)) }; });
    ok(r.dedans && r.haut >= 40 && r.y < .34 && !r.dessus.length, `${nom} : ${e}, bandeau dans l'écran, en haut, aucun bouton couvert`, r);
    ok(journal.length - avant === 1 && journal.at(-1).nom === 'commu_conversations', `${nom} : ${e}, un seul appel`, journal.slice(avant).map(x => x.nom));
    if (e === 'atelier' && nom === 'téléphone') { await db.query("update public.commu_prive set texte = 'On se fait une partie ce soir ?' where texte like '%atelier'"); await p.evaluate(() => { document.querySelector('#messageBandeau span').textContent = 'On se fait une partie ce soir ?'; }); await photo(p, '3-bandeau-telephone'); }
    if (e === 'atelier') ok(await quand(p, () => !document.getElementById('messageBandeau'), null, 4500), `${nom} : le bandeau part seul`);
  }
  await clic(p, '#messageBandeau').catch(() => {}); ok(await attendre(p, 'missions', '#commuListe').then(() => true, () => false), `${nom} : appuyer ouvre la conversation`, await vu(p));
  ok(await p.evaluate(() => document.querySelector('#chatTabs .ct.on')?.textContent.includes('Beta-2')), `${nom} : onglet de Beta-2 ouvert`);
  // Ami bloqué
  await p.evaluate(() => __tc2.allerA('menu')); await p.waitForTimeout(1200); await db.exec(`insert into public.ami_blocage (joueur, bloque) values ('${U(1)}', '${U(3)}'); delete from public.ami_lien where (de = '${U(3)}' and vers = '${U(1)}')`);
  await avancer(p, 21000); await p.waitForTimeout(1500); await vider(p); await ecrit(3, 1, 'bloqué'); await avancer(p, 21000); await p.waitForTimeout(1800); v = await vu(p); ok(!v.sons && !v.eclats.length && !v.bandeau, `${nom} : ami bloqué, rien`, v);
  await db.exec(`delete from public.ami_blocage; insert into public.ami_lien (de, vers, accepte) values ('${U(3)}', '${U(1)}', true)`); await avancer(p, 21000); await p.waitForTimeout(1500);
  // Écran pris (« Partie trouvée ») : rien par-dessus, l'effet attend
  await p.evaluate(() => __tc2.allerA('atelier')); await p.waitForTimeout(900); await fermerTout(p); await vider(p); await p.evaluate(() => { const d = document.createElement('div'); d.id = 'faux'; d.setAttribute('aria-modal', 'true'); d.style.cssText = 'position:fixed;inset:0;z-index:1200'; document.body.append(d); });
  await ecrit(2, 1, 'pendant'); await avancer(p, 39500); await son1(p); await p.waitForTimeout(700); ok(!(await vu(p)).bandeau, `${nom} : fenêtre ouverte, pas de bandeau`); await p.evaluate(() => document.getElementById('faux').remove()); ok(await quand(p, () => document.getElementById('messageBandeau')), `${nom} : bandeau montré après`);
  ok(!p.err.length, `${nom} : aucune erreur`, p.err); await p.context().close();
}
async function partie(nom, o) {
  await db.exec('delete from public.commu_prive; delete from public.commu_message'); const p = await ouvrir(o); await fermerTout(p); await p.waitForTimeout(800); let v;
  await p.evaluate(() => { __tc2.demarrerTest(1); }); const lance = await quand(p, () => __tc2.partie.phase === 'jeu', null, 60000);
  ok(lance, `${nom} : partie lancée`); if (!lance) return p.context().close();
  await quand(p, () => document.getElementById('chatBulle').classList.contains('en-partie') && document.getElementById('chatBulle').getClientRects().length); await avancer(p, 31000); await p.waitForTimeout(1500); await vider(p);
  await ecrit(2, 1, 'bonne chance'); await avancer(p, 31000); ok(await son1(p), `${nom} : en partie, son`); await p.waitForTimeout(300); v = { ...await vu(p), etat: await p.evaluate(() => ({ bulle: document.getElementById('chatBulle').className, r: document.getElementById('chatBulle').getClientRects().length, badge: document.querySelector('#chatBulle .badge').textContent, stats: document.getElementById('panneauStats').className, pause: document.getElementById('pause').className, phase: __tc2.partie.phase, voiles: [...document.querySelectorAll('.voile,[aria-modal=true]')].filter(e => e.getClientRects().length).map(e => e.id) })) }; ok(v.eclats.some(e => e[0].includes('chatBulle')) && !v.bandeau, `${nom} : en partie, bouton 💬 seul`, v);
  await p.evaluate(() => document.getElementById('pause').classList.remove('cache')); await vider(p); await ecrit(2, 1, 'et en pause'); await avancer(p, 31000); ok(await quand(p, () => document.getElementById('messageBandeau')), `${nom} : pause, bandeau`); await p.waitForTimeout(400); if (nom === 'téléphone') await photo(p, '4-pause-telephone');
  await p.waitForTimeout(300); ok(await devant(p, '#messageBandeau'), `${nom} : pause, bandeau devant le voile`); await p.click('#messageBandeau'); ok(await attendre(p, 'et en pause', '#chatFen').then(() => true, () => false), `${nom} : pause, appuyer ouvre la conversation`);
  ok(await devant(p, '#chatFen'), `${nom} : pause, conversation devant le voile`); await p.click('#chatReplier'); await p.waitForTimeout(700); ok(await p.evaluate(() => !document.getElementById('chatFen').getClientRects().length && !document.body.classList.contains('chat-sur-pause') && !document.getElementById('pause').classList.contains('cache')), `${nom} : repliée, la pause est restée`);
  ok(!p.err.length, `${nom} : partie sans erreur`, p.err); await p.context().close();
}
try {
  const M = process.argv[5] || ''; const S = { 'PC': () => serie('PC', {}), 'tel': () => serie('téléphone', { tel: true }), 'partiePC': () => partie('PC', {}), 'partieTel': () => partie('téléphone', { tel: true }),
    'calme': async () => { await db.exec('delete from public.commu_prive'); const p = await ouvrir({}); await p.emulateMedia({ reducedMotion: 'reduce' }); await avancer(p, 21000); await p.waitForTimeout(1200); await vider(p); await ecrit(2, 1, 'x'); await avancer(p, 21000); await son1(p); await p.waitForTimeout(300); const v = await vu(p); ok(v.eclats.length === 1 && v.eclats[0][2] === 2 && !v.eclats[0][3], 'mouvement réduit : lueur fixe, sans grossir', v); await p.context().close(); },
    'trouvee': async () => { // le vrai écran « Partie trouvée » : ni son ni effet par-dessus, la pastille suffit
      await db.exec('delete from public.commu_prive'); const p = await ouvrir({}); await avancer(p, 21000); await p.waitForTimeout(1200); await vider(p);
      await p.evaluate(async () => { const P = await import(JSON.parse(document.querySelector('script[type=importmap]').textContent).imports['./src/partieTrouvee.js']); globalThis.__P = P; __avancer(21000); P.ouvrirTrouvee({ proposition: 1, numero: '1234', reste: 10, mode: 'normale' }, { toupie: __tc2.save().equipe, repondre() {} }); });
      ok(await p.evaluate(() => !!__P.trouveeOuverte()), 'Partie trouvée ouverte'); await ecrit(2, 1, 'pendant'); const vuN = await quand(p, () => document.querySelector('#chatBulle .badge')?.textContent === '1', null, 25000); await p.waitForTimeout(600); let v = await vu(p);
      ok(vuN && !v.sons && !v.eclats.length && !v.bandeau && await p.evaluate(() => !!__P.trouveeOuverte()), 'Partie trouvée : ni son ni effet par-dessus', v); await p.evaluate(() => __P.fermerTrouvee()); ok(await quand(p, () => __eclats.length === 1), 'puis la bulle s\'allume, sans son', await vu(p)); await p.context().close(); },
    'sans': async () => { await db.exec('delete from public.commu_prive'); const p = await ouvrir({ init: `(${espion})(); globalThis.__SANS_MESSAGE_RECU_30_12 = true;` }); await avancer(p, 21000); await p.waitForTimeout(1200); await ecrit(2, 1, 'x'); await avancer(p, 21000); await p.waitForTimeout(1500); const v = await vu(p); ok(!v.sons && !v.eclats.length && await p.evaluate(() => document.querySelector('#chatBulle .badge').textContent === '1'), 'interrupteur : comme avant (pastille seule)', v); await p.context().close(); } };
  for (const [n, f] of Object.entries(S)) if (!M || n === M) await f();
  ok(!dehors.size || [...dehors].every(h => !/supabase/.test(h)), 'aucun appel au vrai serveur', [...dehors]);
} catch (e) { arret(e); }
await finir();
