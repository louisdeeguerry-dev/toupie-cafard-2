// Le chat sur l'écran « Défier un ami » (30/12, Louis : « ici on n'a pas accès aux messages »), avec un salon ouvert. Rien ne sort de localhost.
// node outils/chat-defi-ecran.mjs <dossier pglite> [dossier captures] [playwright-core]
import { page, clic, attendre, photo, dire, db, SQL, dehors, ok, finir, arret } from './communaute-banc.mjs';
await db.exec(SQL('communaute.sql')); await db.exec(SQL('amis-presence.sql'));
const U = i => '00000000-0000-4000-8000-' + String(i).padStart(12, '0');
for (const [c, v] of Object.entries({ longueur: 80, ecart_s: 0, par_minute: 100, par_jour: 1000, age_compte_min: 10, masque_apres: 2, age_signaleur_min: 10, signalements_jour: 10, garde_general_h: 48, garde_prive_j: 10, garde_signalement_j: 30, ouvert_general: 1, ouvert_prive: 1 })) await db.query('select public.commu_admin_regler($1, $2)', [c, v]).catch(() => {});
const visible = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e?.getClientRects().length) return false; const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest(s); }, s);
const couvre = (p, s) => p.evaluate(s => { const c = document.querySelector(s), a = c.getBoundingClientRect(); return [...document.querySelectorAll('#ami button, #ami input, .retour-menu')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top < innerHeight && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top; }).map(e => e.id || e.textContent.trim().slice(0, 20)); }, s);
async function serie(nom, o) {
  await db.exec('delete from public.commu_prive'); const p = await page(1, { regles: true, ...o }); await p.evaluate(() => { for (const v of document.querySelectorAll('.voile')) v.classList.add('cache'); });
  await p.evaluate(() => __tc2.allerA('ami')); await p.waitForTimeout(1500);
  await p.evaluate(() => { __tc2.save().tutoFait = true; document.getElementById('creerDefi').click(); }); await p.waitForFunction(() => document.getElementById('salonAmi').getClientRects().length, null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(700);
  ok(await p.evaluate(() => !!document.getElementById('salonAmi').getClientRects().length), `${nom} : salon ouvert`);
  ok(await visible(p, '#chatBulle'), `${nom} : bouton du chat visible et touchable`); ok(!(await couvre(p, '#chatBulle')).length, `${nom} : il ne couvre aucun bouton`, await couvre(p, '#chatBulle'));
  await clic(p, '#chatBulle'); await p.waitForTimeout(1500); ok(await visible(p, '#chatReplier'), `${nom} : fenêtre ouverte`);
  await db.query('insert into public.commu_prive (de, vers, texte) values ($1, $2, $3)', [U(2), U(1), "j'arrive !"]); ok(await p.waitForFunction(() => [...document.querySelectorAll('#chatTabs .ct')].some(e => /Beta-2/.test(e.textContent)), null, { timeout: 45000 }).then(() => true, () => false), `${nom} : le message d'un ami arrive`);
  await p.evaluate(() => [...document.querySelectorAll('.ct-nom[data-qui]')].find(e => e.dataset.qui === 'Beta-2')?.click()); await attendre(p, "j'arrive", '#commuListe'); await dire(p, 'on t\'attend'); await attendre(p, 't\'attend', '#commuListe'); ok(true, `${nom} : je réponds sans quitter le salon`);
  ok(await p.evaluate(() => !!document.getElementById('salonAmi').getClientRects().length), `${nom} : le salon est resté ouvert`); console.log('      boutons sous la fenêtre :', JSON.stringify(await couvre(p, '#chatFen'))); await photo(p, 'defi-' + nom);
  await clic(p, '#chatReplier'); await p.waitForTimeout(600); ok(await visible(p, '#chatBulle'), `${nom} : replié`);
  await p.evaluate(() => __tc2.allerA('atelier')); await p.waitForTimeout(900); ok(!(await visible(p, '#chatBulle')), `${nom} : ailleurs, comme avant`);
  ok(!p.err.length, `${nom} : aucune erreur`, p.err); await p.context().close();
}
try { await serie('PC', {}); await serie('telephone', { tel: true }); ok(![...dehors].some(h => /supabase/.test(h)), 'aucun appel au vrai serveur'); } catch (e) { arret(e); }
await finir();
