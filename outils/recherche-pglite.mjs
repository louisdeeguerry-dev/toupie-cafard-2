// Contrôle de docs/supabase/recherche.sql (étape 4, 26/12/2026) sans toucher à Supabase : PGlite, comme outils/classe-pglite.mjs.
// Lancement : node outils/recherche-pglite.mjs <dossier où @electric-sql/pglite est installé>   (ou variable PGLITE_DIR)
// Faux schéma auth, schema.sql, classe.sql (déjà installé sur la vraie base), recherche.sql deux fois (rejouable),
// recherche-tests.sql (transaction annulée), puis classe-tests-seul / -depart / -ladder rejoués PAR-DESSUS la migration.
// classe-tests.sql n'est pas rejoué : sa partie 3 contrôle l'ANCIENNE règle d'attente (3 joueurs à 30 s, sinon 60 s), remplacée ici.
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
let echec = false;
try {
  await run('socle', `create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
  await run('schema.sql', lire('schema.sql'));
  await run('classe.sql', lire('classe.sql'));
  await run('recherche.sql', lire('recherche.sql'));
  await run('recherche.sql (rejoué)', lire('recherche.sql'));
  await run('recherche-tests.sql', lire('recherche-tests.sql'));
  if (!process.env.SANS_CLASSE) for (const f of ['classe-tests-seul.sql', 'classe-tests-depart.sql', 'classe-tests-ladder.sql']) await run(f + ' (après la migration)', lire(f));
} catch { echec = true; }
console.log(notes.filter(x => x.startsWith('ok')).length, 'contrôles ok ; dernier message :', notes.at(-1), `; ${((Date.now() - debut) / 1000).toFixed(1)} s`);
process.exit(echec ? 1 : 0);
