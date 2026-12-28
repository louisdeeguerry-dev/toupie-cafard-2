// Contrôle de docs/supabase/concours.sql (27/12/2026) sans toucher à Supabase : Postgres embarqué PGlite (paquet npm officiel @electric-sql/pglite).
// Le paquet s'installe HORS du dépôt (ne jamais versionner node_modules), par exemple :
//   cd D:/Outils/pglite && npm install @electric-sql/pglite
// Lancement : node outils/concours-pglite.mjs <dossier où PGlite est installé>   (ou variable PGLITE_DIR)
// Faux schéma auth, schema.sql, classe.sql, concours.sql deux fois (rejouable), les contrôles du classé (sans classe-hasard.sql)
// avec le concours installé, concours-tests.sql (transaction annulée), puis le retrait et une réinstallation.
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
  try { await db.exec(sql, { onNotice: x => notes.push(x.message) }); console.log('OK', nom); }
  catch (e) { console.log('ERREUR', nom, ':', e.message, e.where || '', e.position || ''); throw e; }
};
let echec = false;
try {
  await run('socle', `create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
  await run('schema.sql', lire('schema.sql'));
  await run('classe.sql', lire('classe.sql'));
  await run('concours.sql', lire('concours.sql'));
  await run('concours.sql (rejoué)', lire('concours.sql'));
  for (const t of ['classe-tests.sql', 'classe-tests-seul.sql', 'classe-tests-depart.sql', 'classe-tests-ladder.sql', 'concours-tests.sql']) await run(t, lire(t));
  await run('concours-retrait.sql', lire('concours-retrait.sql'));
  await run('concours-retrait.sql (rejoué)', lire('concours-retrait.sql'));
  await run('classe-tests.sql (après retrait)', lire('classe-tests.sql'));
  await run('concours.sql (réinstallé)', lire('concours.sql'));
  await run('concours-tests.sql (réinstallé)', lire('concours-tests.sql'));
} catch { echec = true; }
const ok = notes.filter(x => x.startsWith('ok'));
console.log(ok.length, 'contrôles ok ; dernier message :', notes.at(-1), `; ${((Date.now() - debut) / 1000).toFixed(1)} s`);
for (const n of notes.filter(x => /^ok : C\d/.test(x) || /^CONCOURS|^ÉCHEC|concours_clore/.test(x))) console.log(n);
process.exit(echec ? 1 : 0);
