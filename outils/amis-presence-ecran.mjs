// Essai écran du statut des amis (30/12/2026) : vrai SQL dans une base locale PGlite, aucun appel au vrai serveur (outils/communaute-banc.mjs).
//   node outils/amis-presence-ecran.mjs <dossier PGlite> [dossier des captures] [playwright-core]
import { page, clic, texte, attendre, photo, onglet, ok, db, SQL, journal, regler, deja, dehors, mesures, finir, arret } from './communaute-banc.mjs';
const U = i => `'00000000-0000-4000-8000-${String(i).padStart(12, '0')}'`, vu = (i, s = 0) => db.exec(`insert into public.ami_presence_vu values (${U(i)}, now() - interval '${s} seconds') on conflict (joueur) do update set vu_le = excluded.vu_le`), parti = i => vu(i, 600);
const age = i => deja(`select coalesce((select extract(epoch from clock_timestamp() - vu_le)::float from public.ami_presence_vu where joueur = ${U(i)}), -1)`).then(Number), Z = '#amisZone';
const noms = p => p.evaluate(() => [...document.querySelectorAll('#amisZone .amis-liste .ami-ligne')].map(e => e.querySelector('b').textContent + ':' + (e.querySelector('.presence').textContent || '-')).join(' '));
const aller = (p, e) => p.evaluate(e => window.__tc2.allerA(e), e), amis = async p => { await aller(p, 'communaute'); await onglet(p, 'amis'); await p.waitForTimeout(500); };
const partie = async p => { await p.evaluate(() => window.__tc2.demarrerTest(1)); await p.waitForFunction(() => window.__tc2.partie.phase === 'jeu', null, { timeout: 60000 }); await p.waitForTimeout(700); };
const appels = (i, t) => journal.filter(x => x.uid === U(i).slice(1, -1) && x.t >= t).map(x => x.nom);
try {
  await db.exec(SQL('communaute.sql')); for (const c of ['longueur', 'par_minute', 'par_jour', 'signalements_jour', 'garde_general_h', 'garde_prive_j', 'garde_signalement_j', 'masque_apres']) await regler(c, 100); for (const c of ['ecart_s', 'age_compte_min', 'age_signaleur_min']) await regler(c, 0); await regler('ouvert_general', 1); await regler('ouvert_prive', 1);
  await db.exec(`insert into public.ami_lien (de, vers, accepte) values (${U(1)}, ${U(3)}, true)`);
  { // Base sans amis-presence.sql : comme avant
    const p = await page(1, { regles: true }); await amis(p); ok(await attendre(p, 'Beta-2', Z) && await noms(p) === 'Beta-2:- Gamma:-' && !(await p.$('#amiMontrer')), '1 SQL pas installé : ni statut, ni case', await noms(p));
    await onglet(p, 'messages'); await attendre(p, 'Gamma', '#commuListe'); ok(!(await p.evaluate(() => [...document.querySelectorAll('[data-presence]')].some(e => e.getClientRects().length))), '2 rien non plus dans le chat');
    await aller(p, 'atelier'); await p.waitForTimeout(500); const t = Date.now(); await p.waitForTimeout(50000); ok(!appels(1, t).length && !p.err.length, '3 atelier, 50 s : aucun appel de plus, aucune erreur', [appels(1, t), p.err]); await p.context().close();
  }
  await db.exec(SQL('amis-presence.sql'));
  for (const [nom, tel] of [['PC', false], ['téléphone', true]]) {
    const N = x => `${nom} : ${x}`; await db.exec('delete from public.ami_presence_vu; delete from public.ami_presence_refus; delete from public.commu_prive'); await vu(3); await vu(4); await parti(2);
    const p = await page(1, { tel, regles: true }); await amis(p); await attendre(p, 'Gamma', Z);
    ok(await noms(p) === 'Gamma:En ligne Beta-2:Hors ligne', N('4 en ligne d\'abord, puis l\'ordre habituel'), await noms(p)); ok(/Delta veut être ton ami/.test(await texte(p, Z)) && !/Delta En ligne|Delta Hors ligne/.test(await texte(p, Z)), N('5 demande en attente : aucun statut'), await texte(p, Z));
    const m = await mesures(p); m.petits = m.petits.filter(x => x[0] !== 'amiMontrer'); /* sa ligne entière se touche : contrôle 7 */ ok(!m.petits.length && !m.deborde, N('6 cibles de 40 px, rien ne déborde'), m); ok(await p.evaluate(() => document.querySelector('.ami-montrer').getBoundingClientRect().height >= 40), N('7 case : au moins 40 px')); await photo(p, `${tel ? 'tel' : 'pc'}-amis`);
    // La liste reste à jour, sans sauter ni refaire les boutons
    await p.evaluate(() => { window.__b = document.querySelector('#amisZone .amis-liste button'); }); await parti(3); await vu(2); const t0 = Date.now();
    ok(await attendre(p, 'Gamma Hors ligne', Z, 26000) && await noms(p) === 'Gamma:Hors ligne Beta-2:En ligne', N(`8 mise à jour seule en ${Math.round((Date.now() - t0) / 1000)} s, aucune ligne ne bouge`), await noms(p)); ok(await p.evaluate(() => window.__b.isConnected), N('9 les boutons ne sont pas refaits sous le doigt'));
    await vu(2); await clic(p, '[data-ami="relire"]'); await p.waitForTimeout(700); ok(await noms(p) === 'Beta-2:En ligne Gamma:Hors ligne', N('10 🔄 : remis dans l\'ordre'), await noms(p));
    // Case
    ok(await p.isChecked('#amiMontrer') && await age(1) >= 0, N('11 case cochée au départ')); await p.click('.ami-montrer'); await p.waitForTimeout(600); ok(!(await p.isChecked('#amiMontrer')) && await age(1) === -1, N('12 décochée : ligne effacée'), await age(1));
    await aller(p, 'menu'); await p.waitForTimeout(500); await amis(p); await p.waitForTimeout(500); ok(!(await p.isChecked('#amiMontrer')) && await age(1) === -1 && /Beta-2/.test(await noms(p)), N('13 choix gardé, toujours rien de noté')); await p.click('.ami-montrer'); await p.waitForTimeout(600); ok(await p.isChecked('#amiMontrer') && await age(1) >= 0, N('14 recochée : de nouveau en ligne'));
    // Chat : onglets et liste du +
    await vu(2); await parti(3); await onglet(p, 'messages'); ok(await attendre(p, 'Beta-2', '#commuListe'), N('15 liste du +')); await p.waitForTimeout(600);
    const L = () => p.evaluate(() => [...document.querySelectorAll('#commuListe .commu-conv')].map(e => { const s = e.querySelector('.presence'), r = s.querySelector('span').getBoundingClientRect(); return [e.querySelector('b').textContent, s.textContent, s.title, r.width <= 1, getComputedStyle(s.querySelector('i')).backgroundColor].join('|'); }));
    const l = await L(); ok(/^Beta-2\|En ligne\|En ligne\|true/.test(l[0]) && /^Gamma\|Hors ligne\|Hors ligne\|true/.test(l[1]) && l[0].split('|')[4] !== l[1].split('|')[4], N('16 liste du + : pastille seule (pleine ou creuse), texte pour lecteur d\'écran'), l);
    await clic(p, '#commuListe [data-qui="Beta-2"]'); await p.waitForTimeout(700); const tab = () => p.evaluate(() => { const e = document.querySelector('#chatTabs .ct:nth-child(2) .presence'); return e && e.textContent + '|' + e.title; }); ok(await tab() === 'En ligne|En ligne', N('17 onglet du chat'), await tab());
    await parti(2); await p.waitForTimeout(6500); ok(await tab() === 'Hors ligne|Hors ligne', N('18 l\'onglet suit la lecture du chat, sans autre appel'), await tab());
    // Fenêtre en partie
    await aller(p, 'menu'); await p.waitForTimeout(700); await partie(p); await vu(2); await clic(p, '#chatBulle'); await p.waitForFunction(() => document.querySelector('#chatTabs .ct:nth-child(2) .presence')?.dataset.etat === 'oui', null, { timeout: 9000 }).catch(() => {}); ok(await p.isVisible('#chatFen') && await tab() === 'En ligne|En ligne', N('19 en partie, dans la fenêtre'), await tab()); await photo(p, `${tel ? 'tel' : 'pc'}-chat`);
    // Salon
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await p.waitForTimeout(2500); await vu(3); await parti(2); await p.evaluate(() => { window.__tc2.save().tutoFait = true; for (const v of document.querySelectorAll('[id$="Voile"]:not(.cache)')) v.classList.add('cache'); }); await aller(p, 'ami'); await p.waitForTimeout(800); await clic(p, '#creerDefi'); ok(await p.waitForSelector('#amisZone [data-ami="inviter"]', { timeout: 15000 }).then(() => true, () => false) && await noms(p) === 'Gamma:En ligne Beta-2:Hors ligne' && !(await p.$('#amiMontrer')), N('20 salon : statut à côté de « Inviter »'), await noms(p)); await p.evaluate(() => document.querySelector('.amis-liste').scrollIntoView({ block: 'center' })); await photo(p, `${tel ? 'tel' : 'pc'}-salon`);
    ok(!p.err.length, N('21 aucune erreur'), p.err); await p.context().close();
  }
  { // Cadence réelle : on ne paraît jamais hors ligne tant qu'on joue
    await db.exec('delete from public.ami_presence_vu'); const a = await page(1, { regles: true }), b = await page(2, { regles: true, tel: true }), c = await page(3, { regles: true }); await aller(a, 'atelier'); await partie(b); await partie(c); await clic(c, '#chatBulle'); await a.waitForTimeout(3000);
    const t = Date.now(), max = [0, 0, 0]; while (Date.now() - t < 200000) { for (const i of [1, 2, 3]) { const x = await age(i); max[i - 1] = Math.max(max[i - 1], x < 0 ? 999 : x); } await a.waitForTimeout(1000); }
    const n = [1, 2, 3].map(i => appels(i, t).length); ok(max.every(x => x < 105), `22 200 s : heure notée au plus vieille de ${max.map(x => Math.round(x))} s (atelier, partie chat replié, partie chat ouvert) ; limite 120`, max); ok(n[0] <= 5 && n[1] <= 8, `23 appels en 200 s : ${n}`, n);
    // Onglet caché : plus d'appel, donc hors ligne en 2 minutes ; de retour : tout de suite
    await a.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => window.__cache ? 'hidden' : 'visible' }); window.__cache = true; }); const t2 = Date.now(); await a.waitForTimeout(50000); ok(!appels(1, t2).length, '24 onglet caché : aucun appel', appels(1, t2)); await vu(1, 130); await a.evaluate(() => { window.__cache = false; document.dispatchEvent(new Event('visibilitychange')); }); await a.waitForTimeout(1500); ok(await age(1) < 5, '25 de retour : en ligne tout de suite', await age(1));
    for (const p of [a, b, c]) { ok(!p.err.length, '26 aucune erreur', p.err); await p.context().close(); }
  }
  { await vu(2); const p = await page(1, { regles: true, init: () => { globalThis.__SANS_PRESENCE_30_12 = true; } }); await amis(p); ok(await attendre(p, 'Beta-2', Z) && await noms(p) === 'Beta-2:- Gamma:-' && !(await p.$('#amiMontrer')), '27 __SANS_PRESENCE_30_12 : comme avant', await noms(p)); await p.context().close(); }
  { await vu(2); await parti(3); const p = await page(1, { regles: true, langue: 'en' }); await amis(p); ok(await attendre(p, 'Beta-2 Online', Z) && /Gamma Offline.*Show my friends that I.m online/.test(await texte(p, Z)), '28 en anglais', await texte(p, Z)); await onglet(p, 'messages'); await p.waitForTimeout(900); ok(await p.evaluate(() => document.querySelector('#commuListe .presence').title) === 'Online', '29 lecteur d\'écran en anglais'); await p.context().close(); }
  ok(![...dehors].some(h => /supabase/.test(h)), '30 aucun appel à la vraie base', [...dehors]);
} catch (e) { arret(e); }
await finir();
