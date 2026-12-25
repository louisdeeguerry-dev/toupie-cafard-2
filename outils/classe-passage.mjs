// Passage de la base classée DÉJÀ INSTALLÉE (classe.sql du commit 78c2da3) au classe.sql actuel, sans perte de données (25/12).
// PGlite (comme outils/classe-pglite.mjs) : socle, schema.sql, ANCIEN classe.sql, données (rangs, match fini, match en cours avec un
// envoi, file), puis le classe.sql actuel deux fois ; contrôles : rien de perdu, l'ancien match en cours se termine, les contrôles
// habituels passent sur la base migrée. Lancement : node outils/classe-passage.mjs <dossier où PGlite est installé>
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..'), ici = join(racine, 'docs', 'supabase');
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const db = new PGlite(), notes = [];
const lire = n => readFileSync(join(ici, n), 'utf8');
const ancien = execSync('git show 78c2da3:docs/supabase/classe.sql', { cwd: racine, encoding: 'utf8', maxBuffer: 1 << 24 });
const run = async (nom, sql) => {
  try { await db.exec(sql, { onNotice: x => notes.push(x.message) }); console.log('OK', nom); }
  catch (e) { console.log('ERREUR', nom, ':', e.message); process.exitCode = 1; throw e; }
};
const u = i => `'00000000-0000-4000-8000-${String(i).padStart(12, '0')}'::uuid`;
const compter = async () => (await db.query(`select (select count(*) from public.classe_rang) r, (select sum(points) from public.classe_rang) p,
  (select sum(points_solo) from public.classe_rang) s, (select count(*) from public.classe_match) m, (select count(*) from public.classe_match_joueur) mj,
  (select count(*) from public.classe_vote) v, (select count(*) from public.classe_file) f`)).rows[0];
try {
  await run('socle', `create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
  await run('schema.sql', lire('schema.sql'));
  await run('classe.sql de 78c2da3 (installé)', ancien);
  await run('données de la base installée', `
insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
  select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, 'passage-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_passage_' || i),
         'authenticated', 'authenticated', now(), now() from generate_series(101, 106) i;
insert into public.classe_rang (joueur, points, parties, points_solo) values (${u(101)}, 120, 4, 40), (${u(102)}, 60, 2, 0), (${u(103)}, 0, 1, -40), (${u(104)}, 300, 9, 10);
insert into public.classe_match (id, reference, depart_le, etat, humains, fini_le, compte) values
  ('10000000-0000-4000-8000-000000000001', 120, now() - interval '1 hour', 'fini', 2, now() - interval '50 minutes', true),
  ('10000000-0000-4000-8000-000000000002', 60, now() - interval '4 minutes', 'en_cours', 2, null, null);
insert into public.classe_match_joueur (match, place, joueur, bot, entre_le, rang_final, points_gagnes) values
  ('10000000-0000-4000-8000-000000000001', 1, ${u(101)}, false, now() - interval '1 hour', 1, 40),
  ('10000000-0000-4000-8000-000000000001', 2, ${u(103)}, false, now() - interval '1 hour', 8, -40);
insert into public.classe_match_joueur (match, place, joueur, bot, entre_le, rang_final, points_gagnes)
  select '10000000-0000-4000-8000-000000000001', g, null, true, now() - interval '1 hour', null, null from generate_series(3, 8) g;
insert into public.classe_match_joueur (match, place, joueur, bot, entre_le, vu_le) values
  ('10000000-0000-4000-8000-000000000002', 1, ${u(102)}, false, now() - interval '5 minutes', now()),
  ('10000000-0000-4000-8000-000000000002', 2, ${u(104)}, false, now() - interval '5 minutes', now() - interval '2 minutes'); -- éliminé parti sans compléter
insert into public.classe_match_joueur (match, place, joueur, bot, entre_le)
  select '10000000-0000-4000-8000-000000000002', g, null, true, now() - interval '4 minutes' from generate_series(3, 8) g;
insert into public.classe_vote (match, place, places, envoye_le) values ('10000000-0000-4000-8000-000000000002', 2, '{null,8,null,null,null,null,null,null}', now() - interval '1 minute');
insert into public.classe_file (joueur, points) values (${u(105)}, 0);`);
  const avant = await compter();
  await run('classe.sql actuel (passage)', lire('classe.sql'));
  await run('classe.sql actuel (rejoué)', lire('classe.sql'));
  const apres = await compter();
  const ok = (c, nom) => { console.log(c ? 'ok :' : 'ÉCHEC :', nom); if (!c) process.exitCode = 1; };
  ok(JSON.stringify(avant) === JSON.stringify(apres), `P1 rien de perdu (${JSON.stringify(apres)})`);
  const s0 = (await db.query(`select count(*)::int n, sum(points_seul)::int p, sum(parties_seul)::int q from public.classe_rang`)).rows[0];
  ok(s0.n === 4 && s0.p === 0 && s0.q === 0, `P1 bis colonnes points_seul / parties_seul ajoutées, 0 pour les 4 joueurs déjà là (${JSON.stringify(s0)})`);
  const s1 = (await db.query(`select count(*)::int n from public.classe_rang where meilleur <> points`)).rows[0];
  ok(s1.n === 0, 'P1 ter colonne meilleur ajoutée : égale aux points actuels pour les joueurs déjà là (25/12, boîtes de rang)');
  const m2 = (await db.query(`select points_bots, reference from public.classe_match where id = '10000000-0000-4000-8000-000000000002'`)).rows[0];
  ok(m2.points_bots === null && m2.reference === 60, 'P2 ancien match : points_bots vide (colonne ajoutée), référence gardée');
  await db.query(`select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000102","role":"authenticated"}', false)`);
  await db.query(`set role authenticated`);
  let r = (await db.query(`select public.classe_battre() as r`)).rows[0].r;
  ok(r.etat === 'partie' && r.points_bots === 60 && r.joueurs.filter(j => j.bot).every(j => j.points === 60), 'P3 ancien match en cours : bots à la référence (60) pour tous');
  r = (await db.query(`select public.classe_rendre_resultat('10000000-0000-4000-8000-000000000002', '{1,8,2,3,4,5,6,7}') as r`)).rows[0].r;
  await db.query(`set role postgres`);
  // 25/12 : seul témoin de lui-même : sa place annoncée, barème normal (avant le 25/12 : borne 7e, 0 point)
  ok(r.etat === 'fini' && r.moi?.rang === 1 && r.moi?.points === 40, `P4 l'ancien match se termine après le passage, règle du 25/12 (seul témoin : sa place annoncée, 1er +40) (${JSON.stringify(r)})`);
  const rg = (await db.query(`select joueur, points from public.classe_rang order by joueur`)).rows.map(x => x.points);
  ok(JSON.stringify(rg) === JSON.stringify([120, 60 + 40, 0, 300 - 40]), `P5 rangs : anciens gardés, résultat appliqué (${rg})`);
  const sl = (await db.query(`select points_seul, parties_seul from public.classe_rang order by joueur`)).rows.map(x => [x.points_seul, x.parties_seul]);
  ok(JSON.stringify(sl) === JSON.stringify([[0, 0], [40, 1], [0, 0], [0, 0]]), `P6 l'ancien match : 102, seul à attester sa place, points_seul +40 ; les autres 0 (${JSON.stringify(sl)})`);
  await run('classe-tests.sql (base migrée)', lire('classe-tests.sql'));
  await run('classe-tests-seul.sql (base migrée)', lire('classe-tests-seul.sql'));
  await run('classe-tests-depart.sql (base migrée)', lire('classe-tests-depart.sql'));
  await run('classe-tests-ladder.sql (base migrée)', lire('classe-tests-ladder.sql')); // 25/12 : classement
} catch (e) { console.log("ERREUR", e.message); process.exitCode = 1; }
console.log(notes.filter(x => x.startsWith('ok')).length, 'contrôles SQL ok ; dernier message :', notes.at(-1));
