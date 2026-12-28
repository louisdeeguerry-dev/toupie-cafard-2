// Contrôle de docs/supabase/amis.sql (28/12/2026) sans toucher à Supabase : PGlite, comme outils/recherche-pglite.mjs.
// Lancement : node outils/amis-pglite.mjs <dossier où @electric-sql/pglite est installé>   (ou variable PGLITE_DIR)
// schema, classe, recherche, amis deux fois (rejouable), amis-tests, recherche-tests rejoué par-dessus, puis le retrait deux fois
// (base revenue comme avant, listes gardées, aucune fonction restante) et une nouvelle installation.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase');
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const notes = [], db = new PGlite(), lire = n => readFileSync(join(ici, n), 'utf8');
const run = async (nom, sql) => {
  const avant = notes.length;
  try { await db.exec(sql, { onNotice: x => notes.push(x.message) }); console.log('OK', nom, '—', notes.slice(avant).filter(x => x.startsWith('ok')).length, 'contrôles'); }
  catch (e) { console.log('ERREUR', nom, ':', e.message, e.where || '', e.position || ''); throw e; }
};
const vrai = async (nom, sql) => { const v = Object.values((await db.query(sql)).rows[0])[0]; notes.push((v === true ? 'ok : ' : 'ÉCHEC : ') + nom); console.log(notes.at(-1)); if (v !== true) throw new Error(nom); };
const corps = f => db.query('select prosrc from pg_proc where oid = $1::regprocedure', [f]).then(r => r.rows[0].prosrc.replace(/\r/g, '').trim());
const FN = ['public.pseudo_libre(text)', 'public.normale_rejoindre(text, text)'];
let echec = false;
try {
  await run('socle', `create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
  for (const f of ['schema.sql', 'classe.sql', 'recherche.sql']) await run(f, lire(f));
  const avant = await Promise.all(FN.map(corps));
  // un compte créé AVANT la règle, avec un pseudo maintenant réservé : il doit rester intact
  await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-4000-8000-0000000000aa', 'ancien@example.com', '{"pseudo":"Joueur1111"}'), ('00000000-0000-4000-8000-0000000000bb', 'b@example.com', '{"pseudo":"zz_reste"}')`);
  await run('amis.sql', lire('amis.sql')); await run('amis.sql (rejoué)', lire('amis.sql'));
  await vrai('comptes d\'avant inchangés', `select count(*) = 2 and bool_or(pseudo = 'Joueur1111') from public.profil`);
  await run('amis-tests.sql', lire('amis-tests.sql'));
  await run('recherche-tests.sql (par-dessus amis.sql)', lire('recherche-tests.sql'));
  await db.exec(`insert into public.ami_lien (de, vers, accepte) values ('00000000-0000-4000-8000-0000000000aa', '00000000-0000-4000-8000-0000000000bb', true)`);
  await run('amis-retrait.sql', lire('amis-retrait.sql')); await run('amis-retrait.sql (rejoué)', lire('amis-retrait.sql'));
  const apres = await Promise.all(FN.map(corps));
  await vrai('retrait : fonctions d\'origine revenues', `select ${JSON.stringify(avant) === JSON.stringify(apres)}`);
  await vrai('retrait : plus aucune fonction des amis ni déclencheur', `select not exists (select 1 from pg_proc where proname like 'ami\\_%' or proname like '%pseudo_reserve') and not exists (select 1 from pg_trigger where tgname = 'profil_pseudo_reserve')`);
  await vrai('retrait : liste d\'amis gardée', 'select count(*) = 1 from public.ami_lien');
  await run('recherche-tests.sql (après le retrait)', lire('recherche-tests.sql'));
  await run('amis.sql (réinstallé)', lire('amis.sql')); await run('amis-tests.sql (réinstallé)', lire('amis-tests.sql'));
} catch { echec = true; }
console.log(notes.filter(x => x.startsWith('ok')).length, 'contrôles ok ; dernier message :', notes.at(-1));
process.exit(echec ? 1 : 0);
