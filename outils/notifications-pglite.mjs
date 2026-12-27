// Contrôle de docs/supabase/notifications.sql sans toucher à Supabase (27/12/2026) : Postgres embarqué PGlite, comme classe-pglite.mjs.
// Lancement : node outils/notifications-pglite.mjs <dossier où @electric-sql/pglite est installé>   (ou variable PGLITE_DIR)
// La partie 5 (planification pg_cron / pg_net) n'existe que sur Supabase : elle n'est PAS jouée ici (seulement lue).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase');
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const db = new PGlite();
const lire = n => readFileSync(join(ici, n), 'utf8');
let ok = 0, ko = 0;
const verif = (nom, cond, detail = '') => { if (cond) ok++; else { ko++; console.log('ÉCHEC', nom, detail); } };
const q = async (sql, p = []) => (await db.query(sql, p)).rows;
const refus = async (nom, sql) => { try { await db.exec(sql); verif(nom, false, '(accepté)'); } catch (e) { verif(nom, /permission denied|secret_invalide/.test(e.message), e.message); } };

await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema public to anon, authenticated, service_role;
-- comme sur Supabase : droits donnés d'office aux trois rôles sur toute nouvelle table / fonction (notifications.sql doit les retirer)
alter role service_role bypassrls;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
await db.exec(lire('schema.sql'));
const sql = lire('notifications.sql'), coupe = sql.indexOf('-- ------------------------------------------------------------------ 5.');
verif('partie 5 trouvée', coupe > 0);
await db.exec(sql.slice(0, coupe)); await db.exec(sql.slice(0, coupe)); // deux fois : rejouable sans erreur
console.log('OK notifications.sql (parties 1 à 4, deux fois)');
verif('cron dans la partie 5', /cron\.schedule\('notifications-quotidiennes', '0 \* \* \* \*'/.test(sql.slice(coupe)));

// --- Les joueurs ne voient rien et ne lancent rien
for (const r of ['anon', 'authenticated']) {
  await db.exec(`set role ${r}`);
  await refus(`${r} : lire les abonnements`, 'select * from public.notif_abonnements');
  await refus(`${r} : lire les réglages`, 'select * from public.notif_reglages');
  await refus(`${r} : écrire`, `insert into public.notif_abonnements (endpoint, p256dh, auth, fuseau, dernier_jour) values ('https://x/aaaaaaaaaaaaaaaaaaaa', '${'a'.repeat(87)}', 'bbbbbbbbbbbbbbbbbbbbbb', 'Europe/Paris', current_date)`);
  await refus(`${r} : clés d'envoi`, 'select * from public.notif_cles()');
  await refus(`${r} : liste d'envoi`, "select * from public.notif_a_envoyer('x')");
  await refus(`${r} : abonner`, "select public.notif_abonner('a','b','c','fr','Europe/Paris',current_date,null,null)");
  await db.exec('reset role');
}
await db.exec('set role service_role');
const secret = (await q("select valeur from public.notif_reglages where cle = 'envoi'"))[0].valeur;
verif('secret tiré (64 caractères)', /^[0-9a-f]{64}$/.test(secret));
verif('rejouer garde le même secret', (await q("select count(*)::int n from public.notif_reglages where cle = 'envoi'"))[0].n === 1);

// --- Clés d'envoi : la première paire posée gagne
verif('pas de clés au départ', (await q('select * from public.notif_cles()')).length === 0);
await q("select * from public.notif_cles('PUB1', 'PRIV1')"); const c2 = await q("select * from public.notif_cles('PUB2', 'PRIV2')");
verif('première paire gardée', c2[0]?.publique === 'PUB1' && c2[0]?.privee === 'PRIV1', JSON.stringify(c2));

// --- Abonner
const P = 'B' + 'a'.repeat(86), A = 'c'.repeat(22), E = n => `https://fcm.googleapis.com/fcm/send/essai-${n}`;
const fz = (await q("select name from pg_timezone_names where extract(hour from now() at time zone name) = 18 and name like '%/%' order by name limit 1"))[0]?.name;
const pasDixHuit = (await q("select name from pg_timezone_names where extract(hour from now() at time zone name) = 6 and name like '%/%' order by name limit 1"))[0]?.name;
verif('fuseaux trouvés', !!fz && !!pasDixHuit, `${fz} ${pasDixHuit}`);
const hier = `(now() at time zone '${fz}')::date - 1`;
const abonner = (n, ip = 'ip1', fuseau = fz, jour = hier, joueur = null, max = 10, tot = 100000) =>
  q(`select public.notif_abonner($1, $2, $3, 'fr', $4, ${jour}, $5, $6, $7, $8) r`, [E(n), P, A, fuseau, joueur, ip, max, tot]).then(r => r[0].r);
verif('abonner', await abonner(1) === 'ok');
verif('fuseau inconnu refusé', await abonner(2, 'ip1', 'Mars/Olympus') === 'fuseau');
verif('même appareil : mise à jour, pas de doublon', await abonner(1) === 'ok' && (await q('select count(*)::int n from public.notif_abonnements'))[0].n === 1);
let r10 = []; for (let i = 0; i < 10; i++) r10.push(await abonner(100 + i, 'ip-masse'));
verif('10e abonnement de la même IP accepté, 11e refusé', r10.filter(x => x === 'ok').length === 10 && await abonner(200, 'ip-masse') === 'limite');
verif('autre IP pas gênée', await abonner(201, 'ip-autre') === 'ok');
verif('plafond total', await abonner(300, 'ip-x', fz, hier, null, 10, 5) === 'plein');
verif('jour farfelu remplacé par le jour du serveur', await abonner(301, 'ip-y', fz, "'2001-01-01'") === 'ok'
  && (await q(`select dernier_jour = (now() at time zone '${fz}')::date b from public.notif_abonnements where endpoint = $1`, [E(301)]))[0].b);
await q('delete from public.notif_abonnements where endpoint <> $1', [E(1)]);

// --- Qui reçoit à 18 h
const liste = () => q('select endpoint, langue, jour from public.notif_a_envoyer($1)', [secret]);
await refus('mauvais secret refusé', "select * from public.notif_a_envoyer('pas-le-bon')");
await refus('secret vide refusé', 'select * from public.notif_a_envoyer(null)');
let l = await liste(); verif('pas joué aujourd\'hui, 18 h chez lui : reçoit', l.length === 1 && l[0].endpoint === E(1), JSON.stringify(l));
verif('notif_envoye renvoie un booléen (vrai : trouvé)', (await q('select public.notif_envoye($1, $2) r', [E(1), l[0].jour]))[0].r === true);
verif('notif_envoye : faux pour une adresse inconnue', (await q('select public.notif_envoye($1, $2) r', [E(999), l[0].jour]))[0].r === false);
verif('au plus une par jour', (await liste()).length === 0);
await abonner(2, 'ip2', pasDixHuit);
verif('pas 18 h chez lui : rien', !(await liste()).some(x => x.endpoint === E(2)));
// par groupes : triés par adresse, p_limite au plus (1 000 au plus), après p_apres
await abonner(4, 'ip4', fz, hier); await abonner(5, 'ip5', fz, hier); await abonner(6, 'ip6', fz, hier);
const g1 = await q('select endpoint from public.notif_a_envoyer($1, 18, 3, 2, null)', [secret]);
const g2 = await q('select endpoint from public.notif_a_envoyer($1, 18, 3, 2, $2)', [secret, g1[g1.length - 1]?.endpoint]);
verif('par groupes : 2 puis 1, triés, sans doublon', g1.length === 2 && g2.length === 1 && g1[0].endpoint < g1[1].endpoint && g1[1].endpoint < g2[0].endpoint, JSON.stringify([g1, g2]));
verif('par groupes : jamais plus de 1 000', (await q("select pg_get_functiondef('public.notif_a_envoyer(text, int, int, int, text)'::regprocedure) d"))[0].d.includes('least(greatest(coalesce(p_limite, 500), 1), 1000)'));
await q('delete from public.notif_abonnements where endpoint in ($1, $2, $3)', [E(4), E(5), E(6)]);
await abonner(3, 'ip3', fz, `(now() at time zone '${fz}')::date`);
verif('a joué aujourd\'hui : rien', !(await liste()).some(x => x.endpoint === E(3)));
// trois silences : on se tait ; il revient : on reprend
await q("update public.notif_abonnements set dernier_envoi = null, silences = 3 where endpoint = $1", [E(1)]);
verif('3 notifications sans retour : on se tait', (await liste()).length === 0);
await q(`select public.notif_joue($1, ${hier}, 'en')`, [E(1)]);
const apres = (await q('select silences, langue from public.notif_abonnements where endpoint = $1', [E(1)]))[0];
verif('retour dans le jeu : silences à 0, langue suivie', apres.silences === 0 && apres.langue === 'en', JSON.stringify(apres));
verif('et il peut de nouveau recevoir', (await liste()).some(x => x.endpoint === E(1) && x.langue === 'en'));
verif('joue sur un inconnu : false', (await q("select public.notif_joue('https://fcm.googleapis.com/x', current_date, 'fr') r"))[0].r === false);
// 30 jours sans retour : effacé
await q(`update public.notif_abonnements set dernier_jour = (now() at time zone '${fz}')::date - 31 where endpoint = $1`, [E(1)]);
await liste();
verif('30 jours sans retour : effacé', (await q('select count(*)::int n from public.notif_abonnements where endpoint = $1', [E(1)]))[0].n === 0);

// --- Désactivation, abonnement mort, suppression du compte
await abonner(4, 'ip4');
verif('désactiver efface', (await q('select public.notif_effacer($1) r', [E(4)]))[0].r === true
  && (await q('select count(*)::int n from public.notif_abonnements where endpoint = $1', [E(4)]))[0].n === 0);
await db.exec('reset role');
const uid = '11111111-1111-1111-1111-111111111111';
await q(`insert into auth.users (id, raw_user_meta_data) values ($1, '{"pseudo":"Essai"}')`, [uid]);
await db.exec('set role service_role');
await abonner(5, 'ip5', fz, hier, uid);
await db.exec('reset role');
await db.exec(`set request.jwt.claim.sub = '${uid}'`);
await db.exec('set role authenticated');
try { await q('select public.supprimer_mon_compte()'); verif('supprimer_mon_compte() lancé par le joueur', true); } catch (e) { verif('supprimer_mon_compte() lancé par le joueur', false, e.message); }
await db.exec('reset role');
verif('compte supprimé : abonnement lié effacé', (await q('select count(*)::int n from public.notif_abonnements where endpoint = $1', [E(5)]))[0].n === 0);

console.log(`${ok} contrôles réussis, ${ko} échecs`);
await db.close();
process.exit(ko ? 1 : 0);
