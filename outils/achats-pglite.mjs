// Contrôle de docs/supabase/achats.sql sans toucher à Supabase : Postgres embarqué PGlite (installé HORS du dépôt).
// Lancement : node outils/achats-pglite.mjs D:/Outils/pglite   (ou variable PGLITE_DIR)
// Faux schéma auth (comme classe-pglite.mjs), schema.sql, achats.sql deux fois (rejouable), puis : droits par rôle (anon,
// joueur connecté, serveur = service_role), livraison unique, abandon, remboursement, contestation. Une seule connexion :
// les appels simultanés ne sont PAS testés ici (le verrou « for update » ne l'est donc pas).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase');
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const db = new PGlite(), lire = n => readFileSync(join(ici, n), 'utf8');
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';

let ok = 0, ko = 0;
const verif = (nom, cond, detail = '') => { if (cond) ok++; else { ko++; console.log('  ÉCHEC :', nom, detail); } };
// Exécute en tant que rôle (et joueur), comme le ferait PostgREST : set role + request.jwt.claim.sub.
async function en(role, joueur, sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${joueur || ''}', false); set role ${role};`);
  try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { erreur: e.message }; }
  finally { await db.exec('reset role;'); }
}
const serveur = async (sql, p) => { const r = await en('service_role', null, sql, p); if (r.erreur) throw new Error(r.erreur); return Object.values(r.rows[0])[0]; };
const refuse = r => !!r.erreur && /permission denied|row-level security/i.test(r.erreur);
const finPass = async j => (await db.query('select extract(epoch from fin - now()) / 86400 as j from public.pass_combat where joueur = $1', [j])).rows[0]?.j;
const boites = async j => (await db.query('select a_recuperer r, a_reprendre p from public.boites_serveur where joueur = $1', [j])).rows[0];
const noter = (s, j, prod, c, jours, b) => serveur('select public.achat_noter($1,$2::uuid,$3,$4,$5,$6)', [s, j, prod, c, jours, b]);
const livrer = (s, c = null, dev = 'eur') => serveur('select public.achat_livrer($1,$2,$3,$4)', [s, 'pi_' + s, c, dev]);
const rembourser = (s, raison = 'rembourse') => serveur('select public.achat_rembourser($1,$2)', ['pi_' + s, raison]);

try {
  console.log((await db.query('select version() v')).rows[0].v.split(' on ')[0]);
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated, service_role;
insert into auth.users (id) values ('${A}'), ('${B}');`);
  await db.exec(lire('schema.sql'));
  await db.exec(lire('achats.sql'));
  await db.exec(lire('achats.sql'));
  console.log('OK schema.sql + achats.sql (rejoué)');

  // ---- Livraison
  verif('noter', await noter('cs_1', A, 'pass', 499, 30, 0) === 'note');
  verif('noter deux fois sans doublon', await noter('cs_1', A, 'pass', 1, 30, 0) === 'note'
    && (await db.query("select centimes from public.paiements where session='cs_1'")).rows[0].centimes === 499);
  verif('mauvais produit refusé par la table', await noter('cs_x', A, 'mega', 100, 0, 1).then(() => false, () => true));
  verif('livré', await livrer('cs_1', 499) === 'livre');
  verif('livré une seule fois', await livrer('cs_1', 499) === 'deja' && await livrer('cs_1', 499) === 'deja');
  verif('pass = 30 j', Math.abs(await finPass(A) - 30) < 0.01, String(await finPass(A)));
  await noter('cs_2', A, 'pass', 499, 30, 0); await livrer('cs_2', 499);
  verif('2e pass : 60 j', Math.abs(await finPass(A) - 60) < 0.01);
  await noter('cs_3', B, 'petite', 100, 0, 1); await noter('cs_4', B, 'grosse', 400, 0, 5);
  verif('boîtes livrées', await livrer('cs_3', 100) === 'livre' && await livrer('cs_4', 400) === 'livre');
  verif('6 boîtes à récupérer', (await boites(B)).r === 6);
  verif('historique achats : 4 lignes', (await db.query('select count(*)::int n from public.achats')).rows[0].n === 4);
  await noter('cs_5', B, 'grosse', 400, 0, 5);
  verif('mauvais montant : rien', await livrer('cs_5', 1) === 'montant' && (await boites(B)).r === 6);
  await noter('cs_6', B, 'grosse', 400, 0, 5);
  verif('mauvaise devise : rien', await livrer('cs_6', 400, 'usd') === 'montant' && (await boites(B)).r === 6);
  verif('session inconnue', await livrer('cs_rien', 499) === 'inconnu');

  // ---- Abandon
  await noter('cs_7', A, 'pass', 499, 30, 0);
  verif('abandon', await serveur("select public.achat_abandonner('cs_7')") === 'abandonne');
  verif('paiement après abandon : rien', await livrer('cs_7', 499) === 'deja' && Math.abs(await finPass(A) - 60) < 0.01);
  verif('abandon d\'un livré : déjà', await serveur("select public.achat_abandonner('cs_1')") === 'deja');

  // ---- Remboursement / contestation
  verif('remboursement pass', await rembourser('cs_1') === 'repris' && Math.abs(await finPass(A) - 30) < 0.01);
  verif('remboursé deux fois : déjà', await rembourser('cs_1') === 'deja');
  verif('dernier pass remboursé : fin = maintenant', await rembourser('cs_2') === 'repris' && Math.abs(await finPass(A)) < 0.01);
  verif('remboursement d\'un abandonné : pas livré', await rembourser('cs_7') === 'inconnu' || await rembourser('cs_7') === 'pas_livre');
  // le joueur récupère ses 6 boîtes, puis la petite est remboursée (à retirer), la grosse contestée
  const rec = await en('authenticated', B, 'select public.recuperer_mes_boites() r');
  verif('récupérer ses boîtes', rec.rows?.[0].r.ajout === 6 && rec.rows[0].r.retrait === 0, JSON.stringify(rec));
  const rec2 = await en('authenticated', B, 'select public.recuperer_mes_boites() r');
  verif('une seule fois', rec2.rows?.[0].r.ajout === 0);
  verif('petite remboursée après récupération', await rembourser('cs_3') === 'repris' && (await boites(B)).p === 1);
  await noter('cs_8', B, 'grosse', 400, 0, 5); await livrer('cs_8', 400);
  verif('grosse contestée avant récupération : annulée', await rembourser('cs_8', 'conteste') === 'repris'
    && (await boites(B)).r === 0 && (await boites(B)).p === 1);
  verif('raison inconnue refusée', await rembourser('cs_4', 'autre').then(() => false, () => true));
  const rec3 = await en('authenticated', B, 'select public.recuperer_mes_boites() r');
  verif('1 boîte à retirer de la sauvegarde', rec3.rows?.[0].r.retrait === 1 && rec3.rows[0].r.ajout === 0);

  // ---- Droits
  verif('joueur A lit son pass', (await en('authenticated', A, 'select public.ma_fin_de_pass() f')).rows?.[0].f instanceof Date);
  verif('joueur B sans pass : null', (await en('authenticated', B, 'select public.ma_fin_de_pass() f')).rows?.[0].f === null);
  const lus = await en('authenticated', A, 'select joueur from public.paiements');
  verif('A ne lit que ses paiements', lus.rows?.length > 0 && lus.rows.every(r => r.joueur === A), JSON.stringify(lus));
  verif('A ne lit pas les boîtes de B', (await en('authenticated', A, 'select * from public.boites_serveur')).rows?.length === 0);
  verif('A ne lit que ses achats', (await en('authenticated', A, 'select joueur from public.achats')).rows?.every(r => r.joueur === A));
  verif('journal Stripe illisible', refuse(await en('authenticated', A, 'select * from public.evenements_stripe')));
  for (const [nom, sql] of [
    ['insérer un paiement', `insert into public.paiements (session, joueur, produit, centimes) values ('cs_t','${A}','pass',1)`],
    ['se livrer un paiement', `update public.paiements set etat='livre' where joueur='${A}'`],
    ['allonger son pass', `update public.pass_combat set fin = now() + interval '1 year'`],
    ['s\'ajouter un pass', `insert into public.pass_combat values ('${B}', now() + interval '1 year')`],
    ['s\'ajouter des boîtes', `update public.boites_serveur set a_recuperer = 99`],
    ['effacer une boîte à retirer', `delete from public.boites_serveur`],
    ['écrire un achat', `insert into public.achats (joueur, produit, montant_centimes, fournisseur, reference_fournisseur) values ('${A}','pass',0,'x','y')`],
    ['appeler achat_livrer', `select public.achat_livrer('cs_5','pi',400,'eur')`],
    ['appeler achat_noter', `select public.achat_noter('cs_9','${A}','pass',1,365,0)`],
    ['appeler achat_rembourser', `select public.achat_rembourser('pi_cs_4','rembourse')`],
    ['appeler achat_evenement', `select public.achat_evenement('e','t','r')`],
  ]) verif(`joueur ne peut pas ${nom}`, refuse(await en('authenticated', A, sql)), JSON.stringify(await en('authenticated', A, sql)));
  verif('anonyme : pas de fin de pass', refuse(await en('anon', null, 'select public.ma_fin_de_pass()')));
  verif('anonyme : pas de boîtes', refuse(await en('anon', null, 'select public.recuperer_mes_boites()')));
  verif('anonyme : rien à lire', refuse(await en('anon', null, 'select * from public.paiements')));
  verif('anonyme : pas de livraison', refuse(await en('anon', null, `select public.achat_livrer('cs_5','pi',400,'eur')`)));
  verif('événement noté une fois', await serveur("select public.achat_evenement('evt_1','t','livre')") === true
    && await serveur("select public.achat_evenement('evt_1','t','livre')") === false);
  verif('compte effacé : tout part avec', (await db.query(`delete from auth.users where id='${A}'; `), true)
    && (await db.query(`select count(*)::int n from public.paiements where joueur='${A}'`)).rows[0].n === 0
    && !(await db.query(`select 1 from public.pass_combat where joueur='${A}'`)).rows.length);
} catch (e) { ko++; console.log('ERREUR :', e.message); }
console.log(`${ok} contrôles ok, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
