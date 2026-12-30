// Contrôle de docs/supabase/partie-trouvee.sql (30/12/2026) sans toucher à Supabase : PGlite, comme outils/recherche-pglite.mjs.
// Lancement : node outils/partie-trouvee-pglite.mjs <dossier où @electric-sql/pglite est installé>
// Tout ce qui est installé, la migration deux fois, ses contrôles, puis ceux de la recherche, des amis et du classé PAR-DESSUS (l'ancien
// jeu garde ses fonctions) ; enfin le retrait deux fois, et les mêmes contrôles de l'ancienne recherche.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase');
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const chemin = createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite');
const { PGlite } = await import(pathToFileURL(chemin).href);

const notes = [], db = new PGlite(), debut = Date.now();
const lire = n => readFileSync(join(ici, n), 'utf8');
const run = async (nom, sql) => {
  const avant = notes.length;
  try { await db.exec(sql, { onNotice: x => notes.push(x.message) }); console.log('OK', nom, '—', notes.slice(avant).filter(x => x.startsWith('ok')).length, 'contrôles'); }
  catch (e) { console.log('ERREUR', nom, ':', e.message, e.where || '', e.position || ''); throw e; }
};
const fonctions = async () => JSON.stringify([(await db.query("select proname, md5(replace(prosrc, chr(13), '')) m, proacl::text from pg_proc where pronamespace = 'public'::regnamespace order by oid::regprocedure::text")).rows,
  (await db.query("select table_name, column_name, column_default from information_schema.columns where table_schema = 'public' order by 1, 2")).rows]);
let echec = false;
try {
  await run('socle', `create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
  await run('schema.sql', lire('schema.sql'));
  await run('classe.sql', lire('classe.sql'));
  for (const f of ['recherche.sql', 'amis.sql', 'concours.sql']) await run(f, lire(f));
  const avant = await fonctions();
  await run('partie-trouvee.sql', lire('partie-trouvee.sql')); await run('partie-trouvee.sql (rejoué)', lire('partie-trouvee.sql'));
  await run('partie-trouvee-tests.sql', lire('partie-trouvee-tests.sql'));
  const voisins = ['recherche-tests.sql', 'amis-tests.sql', 'concours-tests.sql', 'classe-tests-seul.sql', 'classe-tests-depart.sql', 'classe-tests-ladder.sql'];
  for (const f of voisins) await run(f + ' (par-dessus)', lire(f));
  await run('partie-trouvee-retrait.sql', lire('partie-trouvee-retrait.sql')); await run('partie-trouvee-retrait.sql (rejoué)', lire('partie-trouvee-retrait.sql'));
  if (await fonctions() !== avant) throw console.log('ERREUR retrait : la base n\'est pas revenue comme avant'); console.log('OK retrait : fonctions, colonnes et tables comme avant');
  for (const f of voisins) await run(f + ' (après retrait)', lire(f));
} catch { echec = true; }
console.log(notes.filter(x => x.startsWith('ok')).length, 'contrôles ok ; dernier message :', notes.at(-1), `; ${((Date.now() - debut) / 1000).toFixed(1)} s`);
process.exit(echec ? 1 : 0);
