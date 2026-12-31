// Contrôle de docs/supabase/groupes-amis.sql (31/12/2026) sans toucher à Supabase : PGlite, comme outils/amis-presence-pglite.mjs.
//   node outils/groupes-amis-pglite.mjs <dossier où @electric-sql/pglite est installé>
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
// tout ce qui existe hors groupes : texte et droits des fonctions, liste de modération
const photo = async () => JSON.stringify([(await db.query(`select p.oid::regprocedure::text as f, provolatile, prosecdef, has_function_privilege('authenticated', oid, 'execute') as j, has_function_privilege('anon', oid, 'execute') as v, replace(prosrc, chr(13), '') as s from pg_proc p where pronamespace = 'public'::regnamespace and proname not like 'groupe\\_%' order by 1`)).rows, await un(`select pg_get_viewdef('public.commu_a_moderer'::regclass)`), await un(`select has_table_privilege('authenticated', 'public.commu_a_moderer', 'select')`)]);
const contenu = () => un(`select jsonb_build_array((select jsonb_agg(to_jsonb(g) order by g.id) from public.commu_groupe g), (select jsonb_agg(to_jsonb(x) order by x.rang) from public.commu_groupe_membre x), (select jsonb_agg(to_jsonb(m) order by m.id) from public.commu_groupe_message m))::text`);
let echec = false;
try {
  await run('socle', `create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated; alter default privileges in schema public grant all on tables to anon, authenticated;`); // comme Supabase
  for (const f of ['schema.sql', 'classe.sql', 'recherche.sql', 'amis.sql', 'communaute.sql']) await run(f, lire(f));
  let refus = ''; try { await db.exec(lire('groupes-amis.sql')); } catch (e) { refus = e.message; await db.exec('rollback'); }
  vrai('sans amis-presence.sql : refusé, rien d\'installé', /amis-presence\.sql/.test(refus) && await un(`select to_regclass('public.commu_groupe') is null`), refus);
  await run('amis-presence.sql', lire('amis-presence.sql')); const avant = await photo();
  await run('groupes-amis.sql', lire('groupes-amis.sql')); const P1 = await photo(); await run('groupes-amis-tests.sql', lire('groupes-amis-tests.sql'));
  const [A, B] = [JSON.parse(avant)[0], JSON.parse(P1)[0]], change = B.filter((b, i) => JSON.stringify(b) !== JSON.stringify(A[i])).map(b => b.f.split('(')[0].replace('public.', ''));
  vrai('5 fonctions complétées, droits inchangés, le reste intact', A.length === B.length && change.join() === 'commu_admin_garder,commu_admin_retirer,commu_ecrire,commu_purger,commu_signaler' && A.every((a, i) => a.j === B[i].j && a.v === B[i].v), change);
  const J = i => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;
  await db.exec(`insert into auth.users (id, email, raw_user_meta_data) select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, i || '@example.com', jsonb_build_object('pseudo', 'joueuse_' || i) from generate_series(1, 160) i;
    truncate public.commu_groupe, public.commu_groupe_membre, public.commu_groupe_message restart identity;
    insert into public.commu_groupe (nom) select 'groupe ' || i from generate_series(1, 20) i;
    insert into public.commu_groupe_membre (groupe, joueur, sourdine) select g, ('00000000-0000-4000-8000-' || lpad((case when j = 1 then 1 else g * 7 + j end)::text, 12, '0'))::uuid, g % 2 = 0 from generate_series(1, 20) g, generate_series(1, 8) j;
    insert into public.commu_groupe_message (groupe, de, texte) select 1 + i % 20, ('00000000-0000-4000-8000-' || lpad(((1 + i % 20) * 7 + 2 + i % 7)::text, 12, '0'))::uuid, 'message moyen de cinquante lettres environ, n° ' || i from generate_series(1, 10000) i;`);
  const plein = await contenu(); await run('groupes-amis.sql (rejoué)', lire('groupes-amis.sql')); vrai('rejoué : mêmes fonctions, rien de perdu', await photo() === P1 && await contenu() === plein);
  await run('groupes-amis-tests.sql (rejoué)', lire('groupes-amis-tests.sql')); await run('communaute-tests.sql (par-dessus)', lire('communaute-tests.sql')); await run('amis-tests.sql (par-dessus)', lire('amis-tests.sql')); await run('amis-presence-tests.sql (par-dessus)', lire('amis-presence-tests.sql'));
  // coût, au pire : 20 groupes de 8, 500 messages non lus dans chacun
  await db.exec(`insert into public.commu_reglage select c, 100 from unnest(array['longueur','ecart_s','par_minute','par_jour','age_compte_min','masque_apres','age_signaleur_min','signalements_jour','garde_general_h','garde_prive_j','garde_signalement_j','groupes_max']) c on conflict (cle) do nothing;
    insert into public.commu_reglage values ('ouvert_general', 1), ('ouvert_prive', 1), ('ouvert_groupes', 1) on conflict (cle) do update set valeur = 1; select set_config('request.jwt.claims', '{"sub":"${J(1)}"}', false);`);
  const taille = async (nom, q) => { const t = performance.now(); let o; for (let i = 0; i < 20; i++) o = JSON.stringify(await un(q)).length; console.log('mesure', nom, ':', o, 'octets,', ((performance.now() - t) / 20).toFixed(1), 'ms'); };
  for (const s of ['tout non lu', 'tout lu']) {
    if (s === 'tout lu') await db.exec('update public.commu_groupe_membre set lu = (select max(id) from public.commu_groupe_message)');
    await taille(`accueil, avant (${s})`, 'select public.ami_nouvelles()'); await taille(`accueil, avec 20 groupes (${s})`, `select public.groupe_lecture('nouvelles')`); await taille(`liste, avec 20 groupes (${s})`, `select public.groupe_lecture('conversations')`);
  }
  await taille('groupe, ouverture (50 messages)', `select public.groupe_lecture('groupe', '#1')`); await taille('groupe, rien de neuf', `select public.groupe_lecture('groupe', '#1', 9999999)`);
  await run('groupes-amis-retrait.sql', lire('groupes-amis-retrait.sql')); vrai('retrait : tout comme avant, droits compris', await photo() === avant);
  vrai('retrait : plus aucune fonction, groupes gardés', await un(`select not exists (select 1 from pg_proc where proname like 'groupe\\_%') and (select count(*) = 20 from public.commu_groupe)`));
  await run('groupes-amis-retrait.sql (rejoué)', lire('groupes-amis-retrait.sql')); vrai('retrait rejoué : pareil', await photo() === avant); await run('communaute-tests.sql (après le retrait)', lire('communaute-tests.sql'));
  await run('communaute.sql + amis-presence.sql rejoués, puis groupes-amis.sql', lire('communaute.sql') + lire('amis-presence.sql') + lire('groupes-amis.sql')); vrai('réinstallé : pareil, groupes retrouvés', await photo() === P1 && (await un('select count(*)::int from public.commu_groupe_message')) === 10000);
} catch (e) { echec = true; console.log('ARRÊT :', e.message, '; dernier contrôle :', notes.at(-1)); }
console.log(notes.filter(x => x.startsWith('ok')).length, 'contrôles ok'); process.exit(echec ? 1 : 0);
