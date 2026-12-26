// Contrôle de docs/supabase/achats.sql sans toucher à Supabase : Postgres embarqué PGlite (installé HORS du dépôt).
// Lancement : node outils/achats-pglite.mjs D:/Outils/pglite   (ou variable PGLITE_DIR)
// Faux schéma auth (comme classe-pglite.mjs), schema.sql, achats.sql deux fois (rejouable), puis : droits par rôle (anon,
// joueur connecté, serveur = service_role), livraison unique, abandon, remboursement (avant ou après livraison), contestation,
// total cumulé des boîtes, compte supprimé (preuve gardée), historique achats. Une seule connexion :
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
const total = async j => (await en('authenticated', j, 'select public.mes_achats() r')).rows?.[0].r || {}; // comme le jeu, connecté
const ACC = '2026-12-26'; // achats-accord.sql : chaque paiement noté porte la version du texte accepté et sa date
const noter = (s, j, prod, c, jours, b, v = ACC, le = '2027-01-10T11:00:00Z') => serveur('select public.achat_noter($1,$2::uuid,$3,$4,$5,$6,$7,$8::timestamptz)', [s, j, prod, c, jours, b, v, le]);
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
  await db.exec(lire('achats-accord.sql'));
  await db.exec(lire('achats-accord.sql'));
  console.log('OK schema.sql + achats.sql (rejoué) + achats-accord.sql (rejoué)');
  verif('accord : ancienne fonction à 6 arguments retirée', (await db.query("select count(*)::int n from pg_proc where proname = 'achat_noter'")).rows[0].n === 1);
  for (const [nom, v, le] of [['sans version', null, '2027-01-10T11:00:00Z'], ['version vide', '', '2027-01-10T11:00:00Z'], ['sans date', ACC, null]])
    verif(`accord ${nom} : refusé, rien noté`, await noter('cs_sans_' + nom, A, 'pass', 499, 30, 0, v, le).then(() => false, e => /accord_manquant/.test(e.message))
      && (await db.query("select count(*)::int n from public.paiements where session like 'cs_sans_%'")).rows[0].n === 0);

  // ---- Livraison
  verif('noter', await noter('cs_1', A, 'pass', 499, 30, 0) === 'note');
  verif('accord gardé avec le paiement', (await db.query("select accord_version v, accord_le = '2027-01-10T11:00:00Z'::timestamptz d from public.paiements where session = 'cs_1'")).rows[0]?.v === ACC
    && (await db.query("select accord_le = '2027-01-10T11:00:00Z'::timestamptz d from public.paiements where session = 'cs_1'")).rows[0].d === true);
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
  verif('total 6 boîtes', (await total(B)).boites === 6);
  verif('relire le total : toujours 6 (rien remis à zéro)', (await total(B)).boites === 6);
  const hist = (await db.query('select joueur, produit, montant_centimes c, devise, fournisseur, reference_fournisseur r from public.achats order by r')).rows;
  verif('historique achats : 4 lignes bien remplies', hist.length === 4 && hist[0].r === 'cs_1' && hist[0].c === 499 && hist[0].devise === 'EUR'
    && hist[0].fournisseur === 'stripe' && hist[3].joueur === B && hist[3].produit === 'grosse', JSON.stringify(hist));
  await noter('cs_5', B, 'grosse', 400, 0, 5);
  verif('mauvais montant : rien', await livrer('cs_5', 1) === 'montant' && (await total(B)).boites === 6);
  await noter('cs_6', B, 'grosse', 400, 0, 5);
  verif('mauvaise devise : rien', await livrer('cs_6', 400, 'usd') === 'montant' && (await total(B)).boites === 6);
  verif('session inconnue', await livrer('cs_rien', 499) === 'inconnu');

  // ---- Abandon puis argent reçu quand même
  await noter('cs_7', A, 'pass', 499, 30, 0);
  verif('abandon', await serveur("select public.achat_abandonner('cs_7')") === 'abandonne');
  verif('argent reçu après abandon : livré', await livrer('cs_7', 499) === 'livre' && Math.abs(await finPass(A) - 90) < 0.01);
  verif('abandon d\'un livré : déjà', await serveur("select public.achat_abandonner('cs_1')") === 'deja');

  // ---- Remboursement / contestation
  verif('remboursement pass', await rembourser('cs_1') === 'repris' && Math.abs(await finPass(A) - 60) < 0.01);
  verif('remboursé deux fois : déjà', await rembourser('cs_1') === 'deja');
  await rembourser('cs_7');
  verif('dernier pass remboursé : fin = maintenant', await rembourser('cs_2') === 'repris' && Math.abs(await finPass(A)) < 0.01);
  verif('petite remboursée : total 5', await rembourser('cs_3') === 'repris' && (await total(B)).boites === 5);
  await noter('cs_8', B, 'grosse', 400, 0, 5); await livrer('cs_8', 400);
  verif('grosse contestée : total 5', (await total(B)).boites === 10 && await rembourser('cs_8', 'conteste') === 'repris' && (await total(B)).boites === 5);
  verif('raison inconnue refusée', await rembourser('cs_4', 'autre').then(() => false, () => true));
  verif('remboursement d\'un paiement montant_faux : pas livré', await rembourser('cs_5') === 'note_avant' || await rembourser('cs_5') === 'pas_livre');

  // ---- Remboursement reçu AVANT la livraison
  await noter('cs_9', B, 'grosse', 400, 0, 5);
  verif('remboursement d\'abord : noté', await rembourser('cs_9') === 'note_avant' && await rembourser('cs_9') === 'note_avant');
  verif('livraison ensuite : rien livré', await livrer('cs_9', 400) === 'repris_avant' && (await total(B)).boites === 5
    && (await db.query("select etat from public.paiements where session='cs_9'")).rows[0].etat === 'rembourse');
  verif('pas dans l\'historique', !(await db.query("select 1 from public.achats where reference_fournisseur='cs_9'")).rows.length);
  verif('relivrer : déjà', await livrer('cs_9', 400) === 'deja');

  // ---- Droits
  verif('joueur A lit son pass', (await en('authenticated', A, 'select public.ma_fin_de_pass() f')).rows?.[0].f instanceof Date);
  verif('joueur B sans pass : null', (await en('authenticated', B, 'select public.ma_fin_de_pass() f')).rows?.[0].f === null);
  const mb = (await en('authenticated', B, 'select public.mes_achats() r')).rows?.[0].r;
  verif('mes_achats de B : 5 boîtes, pas de pass', mb?.boites === 5 && mb.fin === null, JSON.stringify(mb));
  verif('mes_achats de A : 0 boîte, fin du pass', (await en('authenticated', A, 'select public.mes_achats() r')).rows?.[0].r.boites === 0);
  const lus = await en('authenticated', A, 'select joueur from public.paiements');
  verif('A ne lit que ses paiements', lus.rows?.length > 0 && lus.rows.every(r => r.joueur === A), JSON.stringify(lus));
  verif('A ne lit que son pass', (await en('authenticated', A, 'select joueur from public.pass_combat')).rows?.every(r => r.joueur === A));
  verif('A ne lit que ses achats', (await en('authenticated', A, 'select joueur from public.achats')).rows?.every(r => r.joueur === A));
  verif('journal Stripe illisible', refuse(await en('authenticated', A, 'select * from public.evenements_stripe')));
  verif('reprises anticipées illisibles', refuse(await en('authenticated', A, 'select * from public.reprises_anticipees')));
  const ecritures = [
    ['insérer un paiement', `insert into public.paiements (session, joueur, produit, centimes) values ('cs_t','${A}','pass',1)`],
    ['se livrer un paiement', `update public.paiements set etat='livre' where joueur='${A}'`],
    ['se donner des boîtes', `update public.paiements set boites = 99 where joueur='${A}'`],
    ['effacer un paiement', `delete from public.paiements where joueur='${A}'`],
    ['allonger son pass', `update public.pass_combat set fin = now() + interval '1 year'`],
    ['s\'ajouter un pass', `insert into public.pass_combat values ('${B}', now() + interval '1 year')`],
    ['effacer un remboursement noté', `delete from public.reprises_anticipees`],
    ['écrire un achat', `insert into public.achats (joueur, produit, montant_centimes, fournisseur, reference_fournisseur) values ('${A}','pass',0,'x','y')`],
    ['appeler achat_livrer', `select public.achat_livrer('cs_5','pi',400,'eur')`],
    ['appeler achat_noter', `select public.achat_noter('cs_10','${A}','pass',1,365,0,'${ACC}',now())`],
    ['appeler achat_abandonner', `select public.achat_abandonner('cs_6')`],
    ['appeler achat_rembourser', `select public.achat_rembourser('pi_cs_4','rembourse')`],
    ['appeler achat_evenement', `select public.achat_evenement('e','t','r')`],
  ];
  for (const [nom, sql] of ecritures) {
    verif(`joueur ne peut pas ${nom}`, refuse(await en('authenticated', A, sql)), JSON.stringify(await en('authenticated', A, sql)));
    verif(`visiteur ne peut pas ${nom}`, refuse(await en('anon', null, sql)), JSON.stringify(await en('anon', null, sql)));
  }
  verif('visiteur : pas de fin de pass', refuse(await en('anon', null, 'select public.ma_fin_de_pass()')));
  verif('visiteur : pas de mes_achats', refuse(await en('anon', null, 'select public.mes_achats()')));
  verif('visiteur : rien à lire', refuse(await en('anon', null, 'select * from public.paiements')) && refuse(await en('anon', null, 'select * from public.pass_combat')));
  verif('ancienne fonction retirée', !(await db.query("select 1 from pg_proc where proname = 'recuperer_mes_boites'")).rows.length);
  verif('événement noté une fois', await serveur("select public.achat_evenement('evt_1','t','erreur')") === true
    && await serveur("select public.achat_evenement('evt_1','t','livre')") === false
    && (await db.query("select resultat from public.evenements_stripe where id='evt_1'")).rows[0].resultat === 'livre');

  // ---- Compte supprimé : la preuve reste, rien ne plante
  await noter('cs_11', A, 'grosse', 400, 0, 5); // page ouverte, payée seulement après la suppression
  const avant = (await db.query(`select count(*)::int n from public.paiements where joueur='${A}'`)).rows[0].n;
  await db.query(`delete from auth.users where id='${A}'`);
  verif('compte supprimé : paiements gardés sans joueur', avant > 0
    && (await db.query("select count(*)::int n from public.paiements where joueur is null")).rows[0].n === avant);
  verif('pass et historique achats partis avec le compte', !(await db.query(`select 1 from public.pass_combat where joueur='${A}'`)).rows.length
    && !(await db.query(`select 1 from public.achats where joueur='${A}'`)).rows.length);
  verif('payé après la suppression : noté livré, sans joueur', await livrer('cs_11', 400) === 'sans_joueur'
    && (await db.query("select etat from public.paiements where session='cs_11'")).rows[0].etat === 'livre');
  verif('remboursé après la suppression : sans planter', await rembourser('cs_11') === 'repris');
  verif('reconstruit pour un compte supprimé : joueur null', await noter('cs_12', A, 'petite', 100, 0, 1) === 'note'
    && await livrer('cs_12', 100) === 'sans_joueur');

  // ---- Rejouer achats.sql une 3e fois avec des données : rien de perdu
  const n1 = (await db.query('select count(*)::int n from public.paiements')).rows[0].n;
  await db.exec(lire('achats.sql')); await db.exec(lire('achats-accord.sql')); // rejouer achats.sql = rejouer aussi achats-accord.sql
  verif('rejoué avec données : accord gardé', (await db.query("select accord_version v from public.paiements where session = 'cs_1'")).rows[0]?.v === ACC
    && (await db.query("select count(*)::int n from pg_proc where proname = 'achat_noter'")).rows[0].n === 1);
  verif('rejoué avec données : rien perdu', (await db.query('select count(*)::int n from public.paiements')).rows[0].n === n1
    && (await total(B)).boites === 5);
} catch (e) { ko++; console.log('ERREUR :', e.message); }
console.log(`${ok} contrôles ok, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
