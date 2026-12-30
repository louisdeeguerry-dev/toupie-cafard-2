// Contrôle de docs/supabase/communaute.sql (30/12/2026) sans toucher à Supabase : PGlite, comme outils/amis-pglite.mjs.
//   node outils/communaute-pglite.mjs <dossier où @electric-sql/pglite est installé> [dossier privé des réglages]
// Avec le dossier privé : vérifie que reglages.sql passe, sans afficher aucune valeur.
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { join, dirname } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase'), dossier = process.argv[2] || process.env.PGLITE_DIR, prive = process.argv[3];
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const notes = [], db = new PGlite(), lire = n => readFileSync(join(ici, n), 'utf8');
const run = async (nom, sql) => { const avant = notes.length;
  try { await db.exec(sql, { onNotice: x => notes.push(x.message) }); console.log('OK', nom, '—', notes.slice(avant).filter(x => x.startsWith('ok')).length, 'contrôles'); }
  catch (e) { console.log('ERREUR', nom, ':', e.message, (e.where || '').slice(0, 300)); throw e; } };
const un = async sql => Object.values((await db.query(sql)).rows[0])[0];
const vrai = async (nom, sql) => { const v = await un(sql); notes.push((v === true ? 'ok : ' : 'ÉCHEC : ') + nom); console.log(notes.at(-1)); if (v !== true) throw new Error(nom); };
const corps = () => un(`select prosrc from pg_proc where oid = 'public.ami_nouvelles()'::regprocedure`).then(s => s.replace(/\r/g, '').trim());
let echec = false;
try {
  await run('socle', `create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated; alter default privileges in schema public grant all on tables to anon, authenticated;`); // comme Supabase
  for (const f of ['schema.sql', 'classe.sql', 'recherche.sql', 'amis.sql']) await run(f, lire(f));
  const avant = await corps();
  await run('communaute.sql', lire('communaute.sql')); await run('communaute.sql (rejoué)', lire('communaute.sql'));
  await run('communaute-tests.sql', lire('communaute-tests.sql')); await run('amis-tests.sql (par-dessus)', lire('amis-tests.sql'));
  if (prive) {
    await run('réglages privés', readFileSync(join(prive, 'reglages.sql'), 'utf8')); await run('réglages privés (rejoués)', readFileSync(join(prive, 'reglages.sql'), 'utf8'));
    await vrai('réglages privés complets, tout fermé', `select count(*) = 13 and not public.commu_ouvert('ouvert_general') and not public.commu_ouvert('ouvert_prive') from public.commu_reglage where cle <> 'purge_le'`);
    await run('ouverture', `select public.commu_admin_regler('ouvert_general', 1); select public.commu_admin_regler('ouvert_prive', 1);`);
    await vrai('réglages privés : ouvert après les deux lignes', `select public.commu_ouvert('ouvert_general') and public.commu_ouvert('ouvert_prive')`);
    const banales = ['Bonjour tout le monde', 'Qui veut faire un duel ?', 'bien joué, trop fort', 'je suis content', 'ma toupie est cassée', 'on se retrouve à 18 h', 'j\'ai gagné la dispute', 'tu connais la mythique ?', 'nice game, well played', 'je continue demain', 'les gobelins sont durs', 'mon record : 12500', 'quel concours !', 'j\'ai culbuté le nid', 'scunthorpe', 'classe et passe', 'il faut attaquer', 'ça me violente un peu', 'a tout de suite les amis'];
    const pris = []; for (const b of banales) if ((await db.query('select public.commu_mot_interdit($1) or public.commu_lien($1) or public.commu_coordonnees($1) as x', [b])).rows[0].x) pris.push(b);
    console.log('phrases banales refusées par la vraie liste :', pris); if (pris.length) throw new Error('faux positifs');
  }
  // Taille des réponses et temps de calcul, pour l'estimation des appels
  await db.exec(`insert into auth.users (id, email, raw_user_meta_data) select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, i || '@example.com', jsonb_build_object('pseudo', 'joueuse_' || i) from generate_series(1, 200) i;
    insert into public.commu_reglage select c, 100 from unnest(array['longueur','ecart_s','par_minute','par_jour','age_compte_min','masque_apres','age_signaleur_min','signalements_jour','garde_general_h','garde_prive_j','garde_signalement_j']) c on conflict (cle) do nothing;
    insert into public.commu_reglage values ('ouvert_general', 1), ('ouvert_prive', 1) on conflict (cle) do update set valeur = 1;
    insert into public.commu_message (de, texte) select ('00000000-0000-4000-8000-' || lpad((1 + i % 200)::text, 12, '0'))::uuid, 'message moyen de cinquante lettres environ, n° ' || i from generate_series(1, 5000) i;
    select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000001"}', false);`);
  const taille = async (nom, q) => { const t = performance.now(); let o; for (let i = 0; i < 50; i++) o = JSON.stringify(await un(q)).length; console.log('mesure', nom, ':', o, 'octets,', ((performance.now() - t) / 50).toFixed(1), 'ms'); };
  await taille('chat, ouverture (50 messages)', 'select public.commu_general(0)'); await taille('chat, rien de neuf', 'select public.commu_general((select max(id) from public.commu_message))');
  await taille('accueil', 'select public.ami_nouvelles()'); console.log('mesure base :', await un(`select pg_total_relation_size('public.commu_message') / 5000`), 'octets par message, index compris');
  await db.exec(`delete from public.commu_message`);
  await run('communaute-retrait.sql', lire('communaute-retrait.sql')); await run('communaute-retrait.sql (rejoué)', lire('communaute-retrait.sql'));
  if (await corps() !== avant) throw new Error('ami_nouvelles pas revenue'); console.log('ok : retrait : ami_nouvelles d\'origine');
  await vrai('retrait : plus aucune fonction ni vue, tables gardées', `select not exists (select 1 from pg_proc where proname like 'commu\\_%') and to_regclass('public.commu_a_moderer') is null and to_regclass('public.commu_message') is not null`);
  await run('amis-tests.sql (après le retrait)', lire('amis-tests.sql')); await run('communaute.sql (réinstallé)', lire('communaute.sql')); await run('communaute-tests.sql (réinstallé)', lire('communaute-tests.sql'));
} catch (e) { echec = true; console.log('ARRÊT :', e.message, '; dernier contrôle :', notes.at(-1)); }
console.log(notes.filter(x => x.startsWith('ok')).length, 'contrôles ok'); process.exit(echec ? 1 : 0);
