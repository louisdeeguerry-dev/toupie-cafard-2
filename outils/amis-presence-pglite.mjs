// Contrôle de docs/supabase/amis-presence.sql (30/12/2026) sans toucher à Supabase : PGlite, comme outils/communaute-pglite.mjs.
//   node outils/amis-presence-pglite.mjs <dossier où @electric-sql/pglite est installé>
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { join, dirname } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase'), dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const notes = [], db = new PGlite(), lire = n => readFileSync(join(ici, n), 'utf8');
const run = async (nom, sql) => { const avant = notes.length;
  try { await db.exec(sql, { onNotice: x => notes.push(x.message) }); console.log('OK', nom, '—', notes.slice(avant).filter(x => x.startsWith('ok')).length, 'contrôles'); }
  catch (e) { console.log('ERREUR', nom, ':', e.message, (e.where || '').slice(0, 300)); throw e; } };
const un = async sql => Object.values((await db.query(sql)).rows[0])[0];
const vrai = (nom, v, d) => { notes.push((v === true ? 'ok : ' : 'ÉCHEC : ') + nom); console.log(notes.at(-1), v === true ? '' : JSON.stringify(d)); if (v !== true) throw new Error(nom); };
const FN = ['ami_etat', 'ami_nouvelles', 'commu_general', 'commu_conversations', 'commu_prives'];
// corps, volatilité et droits des 5 lectures
const photo = async () => JSON.stringify((await db.query(`select proname, provolatile, prosecdef, proconfig, has_function_privilege('authenticated', oid, 'execute') as j, has_function_privilege('anon', oid, 'execute') as v, replace(prosrc, chr(13), '') as s from pg_proc where pronamespace = 'public'::regnamespace and proname = any($1) order by 1`, [FN])).rows);
let echec = false;
try {
  await run('socle', `create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated; alter default privileges in schema public grant all on tables to anon, authenticated;`); // comme Supabase
  for (const f of ['schema.sql', 'classe.sql', 'recherche.sql', 'amis.sql']) await run(f, lire(f));
  let refus = ''; try { await db.exec(lire('amis-presence.sql')); } catch (e) { refus = e.message; await db.exec('rollback'); }
  vrai('sans communaute.sql : refusé, rien d\'installé', /communaute\.sql/.test(refus) && await un(`select to_regclass('public.ami_presence_vu') is null`), refus);
  await run('communaute.sql', lire('communaute.sql')); const avant = await photo();
  await run('amis-presence.sql', lire('amis-presence.sql')); const P1 = await photo();
  await run('amis-presence-tests.sql', lire('amis-presence-tests.sql'));
  await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-4000-8000-0000000000aa', 'a@example.com', '{"pseudo":"zz_garde"}'), ('00000000-0000-4000-8000-0000000000bb', 'b@example.com', '{"pseudo":"zz_cache"}');
    insert into public.ami_presence_vu (joueur) values ('00000000-0000-4000-8000-0000000000aa'); insert into public.ami_presence_refus values ('00000000-0000-4000-8000-0000000000bb')`);
  await run('amis-presence.sql (rejoué)', lire('amis-presence.sql'));
  vrai('installé deux fois : mêmes fonctions, lignes et cases gardées', await photo() === P1 && await un(`select (select count(*) from public.ami_presence_vu) = 1 and (select count(*) from public.ami_presence_refus) = 1`));
  // les 5 lectures : seule la présence a été ajoutée au texte d'origine
  const sans = s => s.replaceAll(' v_p jsonb := public.ami_presence(v_moi);', '').replaceAll('v_p || ', '').replace(/\n +'montre', [^\n]+/, '');
  const [A, B] = [JSON.parse(avant), JSON.parse(P1)]; vrai('les 5 lectures sont celles de amis.sql et communaute.sql, plus la présence', A.length === 5 && A.every((a, i) => a.s === sans(B[i].s) && a.s !== B[i].s && B[i].provolatile === 'v' && a.j && B[i].j && !B[i].v && B[i].prosecdef));
  // l'API croit encore la fonction « stable » (transaction en lecture seule) : pas d'erreur
  await db.exec(`begin read only; select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000bb"}', true)`);
  const r = await un(`select public.ami_nouvelles()`); await db.exec('commit'); vrai('transaction en lecture seule : réponse normale, rien d\'écrit', Array.isArray(r.en_ligne), r);
  await run('communaute-tests.sql (par-dessus)', lire('communaute-tests.sql')); await run('amis-tests.sql (par-dessus)', lire('amis-tests.sql'));
  // coût : 100 amis, 2000 joueurs notés
  await db.exec(`begin; insert into auth.users (id, email, raw_user_meta_data) select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, i || '@example.com', jsonb_build_object('pseudo', 'joueuse_' || i) from generate_series(1, 2000) i;
    insert into public.ami_lien (de, vers, accepte) select '00000000-0000-4000-8000-000000000001', ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, true from generate_series(2, 101) i;
    insert into public.ami_presence_vu select id, now() from auth.users on conflict do nothing; select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000001"}', true);`);
  const t = performance.now(); let o; for (let i = 0; i < 50; i++) o = await un('select public.ami_presence(\'00000000-0000-4000-8000-000000000001\')');
  console.log(`mesure présence, 100 amis en ligne : ${((performance.now() - t) / 50).toFixed(1)} ms, ${JSON.stringify(o).length} octets`); await db.exec('rollback');
  await run('amis-presence-retrait.sql', lire('amis-presence-retrait.sql')); vrai('retrait : les 5 lectures d\'origine, droits compris', await photo() === avant);
  vrai('retrait : plus rien', await un(`select not exists (select 1 from pg_proc where proname like 'ami\\_presence%') and to_regclass('public.ami_presence_vu') is null and to_regclass('public.ami_presence_refus') is null`));
  await run('amis-presence-retrait.sql (rejoué)', lire('amis-presence-retrait.sql')); vrai('retrait rejoué : pareil', await photo() === avant);
  await run('amis-tests.sql (après le retrait)', lire('amis-tests.sql')); await run('communaute-tests.sql (après le retrait)', lire('communaute-tests.sql'));
  await run('amis-presence.sql (réinstallé)', lire('amis-presence.sql')); await run('amis-presence-tests.sql (réinstallé)', lire('amis-presence-tests.sql'));
} catch (e) { echec = true; console.log('ARRÊT :', e.message, '; dernier contrôle :', notes.at(-1)); }
console.log(notes.filter(x => x.startsWith('ok')).length, 'contrôles ok'); process.exit(echec ? 1 : 0);
