// Contrôle de supabase/functions/_partage/notifications.js sans réseau ni vraie base (27/12/2026).
// 1) Chiffrement : vecteurs de la RFC 8291 (annexe A) ; 2) la fonction serveur, branchée sur docs/supabase/notifications.sql joué
// dans PGlite (comme PostgREST : rôle service_role), et un faux service de notifications qui DÉCHIFFRE chaque message et vérifie
// la signature VAPID, comme le ferait Google, Mozilla ou Apple.
// Lancement : node outils/notifications-test.mjs <dossier où @electric-sql/pglite est installé>   (ou variable PGLITE_DIR)
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chiffrer, b64u, deB64u, notifications, TEXTES, serviceConnu, GROUPE, PARALLELE } from '../supabase/functions/_partage/notifications.js';
import { base } from '../supabase/functions/_partage/achats.js';

let ok = 0, ko = 0;
const verif = (nom, cond, detail = '') => { if (cond) ok++; else { ko++; console.log('ÉCHEC', nom, detail); } };
const enc = new TextEncoder(), dec = new TextDecoder();
const concat = (...l) => { const r = new Uint8Array(l.reduce((n, a) => n + a.length, 0)); let i = 0; for (const a of l) { r.set(a, i); i += a.length; } return r; };
const hkdf = async (sel, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sel, info },
  await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
const jwk = (pub, d) => { const p = deB64u(pub); return { kty: 'EC', crv: 'P-256', x: b64u(p.slice(1, 33)), y: b64u(p.slice(33, 65)), ...(d ? { d } : {}), ext: true }; };

// Ce que fait le téléphone en recevant : déchiffrer avec sa clé privée et son secret (RFC 8291).
async function dechiffrer(corps, uaPriveeJwk, uaPub, auth) {
  const sel = corps.slice(0, 16), lg = corps[20], asPub = corps.slice(21, 21 + lg), chiffre = corps.slice(21 + lg);
  const priv = await crypto.subtle.importKey('jwk', uaPriveeJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
  const as = await crypto.subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const partage = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: as }, priv, 256));
  const ikm = await hkdf(auth, partage, concat(enc.encode('WebPush: info\0'), uaPub, asPub), 32);
  const cek = await hkdf(sel, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(sel, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const clair = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce },
    await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), chiffre));
  verif('dernier octet de bourrage = 2', clair[clair.length - 1] === 2);
  return dec.decode(clair.slice(0, -1));
}

// ------------------------------------------------------------------ 1. Vecteurs de la RFC 8291, annexe A
{
  const V = { texte: 'V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24', auth: 'BTBZMqHH6r4Tts7J_aSIgg',
    asPub: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8', asPriv: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',
    uaPub: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', uaPriv: 'q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94',
    sel: 'DGv6ra1nlYgDCS1FRnbzlw', ikm: 'S4lYMb_L0FxCeq0WhDx813KgSYqU26kOyzWUdsXYyrg', cek: 'oIhVW04MRdy2XN9CiKLxTg', nonce: '4h_95klXJ5E_qnoN' };
  const paireServeur = { publicKey: await crypto.subtle.importKey('jwk', jwk(V.asPub), { name: 'ECDH', namedCurve: 'P-256' }, true, []),
    privateKey: await crypto.subtle.importKey('jwk', jwk(V.asPub, V.asPriv), { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) };
  const texte = dec.decode(deB64u(V.texte));
  const r = await chiffrer(texte, V.uaPub, V.auth, { sel: deB64u(V.sel), paireServeur });
  verif('RFC 8291 : IKM', b64u(r.ikm) === V.ikm, b64u(r.ikm));
  verif('RFC 8291 : CEK', b64u(r.cek) === V.cek, b64u(r.cek));
  verif('RFC 8291 : NONCE', b64u(r.nonce) === V.nonce, b64u(r.nonce));
  verif('RFC 8291 : en-tête (sel, 4096, 65, clé du serveur)', b64u(r.corps.slice(0, 16)) === V.sel && r.corps[18] === 16 && r.corps[20] === 65
    && b64u(r.corps.slice(21, 86)) === V.asPub);
  verif('RFC 8291 : 104 octets en tout', r.corps.length === 86 + texte.length + 1 + 16, r.corps.length);
  verif('RFC 8291 : le destinataire relit le texte', await dechiffrer(r.corps, jwk(V.uaPub, V.uaPriv), deB64u(V.uaPub), deB64u(V.auth)) === texte);
}
verif('services connus', serviceConnu('https://fcm.googleapis.com/fcm/send/x') && serviceConnu('https://web.push.apple.com/abc')
  && serviceConnu('https://wns2-par02p.notify.windows.com/w/?token=x') && !serviceConnu('http://fcm.googleapis.com/x')
  && !serviceConnu('https://evil.example/fcm.googleapis.com') && !serviceConnu('https://fcm.googleapis.com.evil.example/x'));

// ------------------------------------------------------------------ 2. La fonction serveur sur le vrai SQL (PGlite)
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase');
const pg = new PGlite();
await pg.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema public to anon, authenticated, service_role;
alter role service_role bypassrls;
-- comme sur Supabase : service_role a d'office les droits sur les nouvelles tables (notifications.sql les retire aux joueurs seulement)
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
await pg.exec(readFileSync(join(ici, 'schema.sql'), 'utf8'));
const sql = readFileSync(join(ici, 'notifications.sql'), 'utf8');
await pg.exec(sql.slice(0, sql.indexOf('-- ------------------------------------------------------------------ 5.')));
await pg.exec(`insert into auth.users (id, raw_user_meta_data) values ('22222222-2222-2222-2222-222222222222', '{"pseudo":"Essai"}')`);
await pg.exec('set role service_role');
// Faux PostgREST (/rest/v1/rpc), branché sur le VRAI base() de la fonction (achats.js) par un faux fetch, avec les vraies règles :
// arguments nommés ; « returns table » → liste JSON, coupée à 1 000 lignes (réglage max-rows de Supabase) ; autre type → valeur JSON ;
// « returns void » → 204 sans corps ; erreur SQL → 400 et { message }. Le jeton de connexion est vérifié par un faux /auth/v1/user.
const MAX_LIGNES = 1000, URL_BASE = 'https://base.test';
const rpcAppels = [];
let panne = null; // (nom, args) => true : la base répond 500 pour cet appel (essai « une erreur ne bloque pas les autres »)
async function fauxPostgrest(url, o = {}) {
  const u = new URL(url);
  if (u.pathname === '/auth/v1/user') return o.headers?.authorization === 'Bearer eyJ-bon'
    ? Response.json({ id: '22222222-2222-2222-2222-222222222222' }) : new Response('{}', { status: 401 });
  const nom = u.pathname.replace('/rest/v1/rpc/', ''), args = JSON.parse(o.body || '{}');
  rpcAppels.push(nom);
  if (panne?.(nom, args)) return new Response('{"message":"panne simulée"}', { status: 500 });
  const [{ retour, ensemble } = {}] = (await pg.query("select prorettype::regtype::text retour, proretset ensemble from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [nom])).rows;
  if (!retour) return new Response('{"message":"fonction inconnue"}', { status: 404 });
  const noms = Object.keys(args), vals = noms.map(n => args[n]), liste = noms.map((n, i) => `${n} => $${i + 1}`).join(', ');
  try {
    if (ensemble) {
      const rows = (await pg.query(`select * from public.${nom}(${liste})`, vals)).rows.slice(0, MAX_LIGNES);
      return Response.json(rows.map(x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v instanceof Date ? v.toISOString().slice(0, 10) : v]))));
    }
    const v = (await pg.query(`select public.${nom}(${liste}) as r`, vals)).rows[0].r;
    return retour === 'void' ? new Response(null, { status: 204 }) : Response.json(v);
  } catch (e) { return new Response(JSON.stringify({ message: e.message }), { status: 400 }); }
}
const db = base(n => ({ SUPABASE_URL: URL_BASE, SUPABASE_SERVICE_ROLE_KEY: 'cle-de-service-factice' })[n] || '', fauxPostgrest);
const env = n => ({ NOTIF_ORIGINE: 'https://toupieroyale.fr' })[n] || '';
const appel = async (corps, entetes = {}, f) => {
  const r = await notifications(new Request('https://x/functions/v1/notifications', { method: 'POST', headers: { 'x-forwarded-for': '203.0.113.7', ...entetes },
    body: typeof corps === 'string' ? corps : JSON.stringify(corps) }), { env, db, f });
  return { s: r.status, j: await r.json().catch(() => null), h: r.headers };
};

// Téléphones fictifs : chacun a sa paire de clés et son secret, comme un vrai abonnement PushSubscription.
const fz = (await pg.query("select name from pg_timezone_names where extract(hour from now() at time zone name) = 18 and name like '%/%' order by name limit 1")).rows[0].name;
const hierLocal = (await pg.query(`select ((now() at time zone '${fz}')::date - 1)::text j`)).rows[0].j;
const telephones = {};
async function telephone(nom, langue = 'fr', endpoint = `https://fcm.googleapis.com/fcm/send/${nom}`) {
  const p = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', p.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16));
  telephones[endpoint] = { nom, priv: await crypto.subtle.exportKey('jwk', p.privateKey), pub, auth, recu: [] };
  return { action: 'abonner', abonnement: { endpoint, keys: { p256dh: b64u(pub), auth: b64u(auth) } }, langue, fuseau: fz, jour: hierLocal };
}

let r = await appel({ action: 'cle' });
const clePub = r.j?.cle;
verif('cle : clés d\'envoi créées au premier appel', r.s === 200 && deB64u(clePub || '').length === 65 && deB64u(clePub)[0] === 4, JSON.stringify(r.j));
verif('cle : la même ensuite', (await appel({ action: 'cle' })).j.cle === clePub);
verif('CORS limité au jeu', r.h.get('access-control-allow-origin') === 'https://toupieroyale.fr');
const priv = (await pg.query("select valeur from public.notif_reglages where cle = 'vapid'")).rows[0]?.valeur;
verif('clé privée gardée dans la base seulement (jamais renvoyée)', !!priv && !JSON.stringify(r.j).includes('"d"'));

const a1 = await telephone('alice'), a2 = await telephone('bob', 'en');
verif('abonner (fr)', (await appel(a1)).s === 200);
verif('abonner (en), lié au compte si connecté', (await appel(a2, { authorization: 'Bearer eyJ-bon' })).s === 200);
verif('joueur lié enregistré', (await pg.query("select joueur from public.notif_abonnements where endpoint like '%/bob'")).rows[0].joueur === '22222222-2222-2222-2222-222222222222');
verif('adresse d\'un service inconnu refusée', (await appel({ ...a1, abonnement: { ...a1.abonnement, endpoint: 'https://evil.example/x' } })).s === 400);
verif('clés farfelues refusées', (await appel({ ...a1, abonnement: { ...a1.abonnement, keys: { p256dh: 'x', auth: 'y' } } })).s === 400);
verif('fuseau inconnu refusé', (await appel({ ...a1, fuseau: 'Mars/Olympus' })).s === 400);
verif('corps trop long refusé', (await appel('{"action":"cle","x":"' + 'a'.repeat(5000) + '"}')).s === 413);
verif('pas du JSON refusé', (await appel('pas du json')).s === 400);
verif('GET refusé', (await notifications(new Request('https://x/', { method: 'GET' }), { env, db })).status === 405);
verif('OPTIONS (CORS) : 204', (await notifications(new Request('https://x/', { method: 'OPTIONS' }), { env, db })).status === 204);
verif('action inconnue refusée', (await appel({ action: 'tout' })).s === 400);
// abonnements en masse depuis une même adresse IP : 10 par heure
let codes = []; for (let i = 0; i < 11; i++) codes.push((await appel(await telephone('masse' + i), { 'x-forwarded-for': '198.51.100.9' })).s);
verif('masse : 10 acceptés puis 429', codes.slice(0, 10).every(s => s === 200) && codes[10] === 429, codes.join(','));
await pg.query("delete from public.notif_abonnements where endpoint like '%/masse%'");

// L'envoi : seul l'appel qui a le secret de la planification passe.
const pousses = [];
const faux = statut => async (url, o) => {
  const t = telephones[url]; pousses.push(url);
  verif('envoi : en-têtes', o.headers['content-encoding'] === 'aes128gcm' && o.headers.ttl === '21600' && o.headers.urgency === 'normal');
  const [, jeton, k] = o.headers.authorization.match(/^vapid t=([^,]+), k=(.+)$/) || [];
  verif('envoi : k = clé publique', k === clePub);
  const [h, c, sig] = jeton.split('.'), corps = JSON.parse(dec.decode(deB64u(c)));
  const pubV = await crypto.subtle.importKey('raw', deB64u(clePub), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  verif('envoi : signature VAPID valide', await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pubV, deB64u(sig), enc.encode(h + '.' + c)));
  verif('envoi : aud = origine du service, exp ≤ 24 h', corps.aud === new URL(url).origin && corps.exp - Date.now() / 1000 <= 24 * 3600 && corps.sub === 'https://toupieroyale.fr/');
  t.recu.push(JSON.parse(await dechiffrer(new Uint8Array(o.body), t.priv, t.pub, t.auth)));
  return new Response(null, { status: statut(t.nom) });
};
verif('envoyer sans secret : 403', (await appel({ action: 'envoyer' }, {}, faux(() => 201))).s === 403);
verif('envoyer avec un faux secret : 403', (await appel({ action: 'envoyer' }, { 'x-envoi': 'a'.repeat(64) }, faux(() => 201))).s === 403);
verif('rien poussé sans le secret', pousses.length === 0);
const secret = (await pg.query("select valeur from public.notif_reglages where cle = 'envoi'")).rows[0].valeur;
const c3 = await telephone('carole'); await appel(c3);
const mort = await telephone('mort'); await appel(mort);
r = await appel({ action: 'envoyer' }, { 'x-envoi': secret }, faux(nom => nom === 'mort' ? 410 : nom === 'carole' ? 503 : 201));
verif('envoyer : 2 partis, 1 mort, 1 échec', r.s === 200 && r.j.partis === 2 && r.j.morts === 1 && r.j.echecs === 1, JSON.stringify(r.j));
const tA = telephones['https://fcm.googleapis.com/fcm/send/alice'], tB = telephones['https://fcm.googleapis.com/fcm/send/bob'];
verif('texte reçu (fr) = missions du jour', tA.recu.length === 1 && tA.recu[0].corps === TEXTES.missions.fr.corps && tA.recu[0].type === 'missions', JSON.stringify(tA.recu));
verif('texte reçu (en)', tB.recu[0]?.corps === TEXTES.missions.en.corps);
verif('« marché noir » préparé mais pas envoyé', !!TEXTES.marche?.fr && ![...tA.recu, ...tB.recu].some(m => m.type === 'marche'));
verif('abonnement mort effacé', (await pg.query("select count(*)::int n from public.notif_abonnements where endpoint like '%/mort'")).rows[0].n === 0);
pousses.length = 0;
r = await appel({ action: 'envoyer' }, { 'x-envoi': secret }, faux(() => 201));
verif('même jour, second passage : seulement celui qui avait échoué', r.j.partis === 1 && pousses.length === 1 && pousses[0].endsWith('/carole'), JSON.stringify(r.j) + pousses);

// Il rejoue, puis se désabonne
verif('joue', (await appel({ action: 'joue', endpoint: a1.abonnement.endpoint, jour: hierLocal, langue: 'fr' })).j.ok === true);
verif('desabonner efface', (await appel({ action: 'desabonner', endpoint: a1.abonnement.endpoint })).j.ok === true
  && (await pg.query("select count(*)::int n from public.notif_abonnements where endpoint like '%/alice'")).rows[0].n === 0);

// Forme réelle des réponses de PostgREST, lue par la fonction à travers le vrai base() : texte, booléen, liste (jamais de « void »).
const retours = (await pg.query("select proname, prorettype::regtype::text r, proretset s from pg_proc where proname like 'notif\\_%' and pronamespace = 'public'::regnamespace order by 1")).rows;
verif('aucune fonction notif_ ne renvoie void (PostgREST : 204 sans corps)', retours.length >= 7 && retours.every(x => x.r !== 'void'), JSON.stringify(retours));

// ------------------------------------------------------------------ 3. Envoi à 2 500 abonnés, par groupes, avec pannes
await pg.query('delete from public.notif_abonnements');
const modele = telephones[a1.abonnement.endpoint];
await pg.query(`insert into public.notif_abonnements (endpoint, p256dh, auth, langue, fuseau, dernier_jour)
  select 'https://fcm.googleapis.com/fcm/send/n' || lpad(i::text, 4, '0'), $1, $2, case when i % 2 = 0 then 'fr' else 'en' end, $3, $4::date
  from generate_series(1, 2500) i`, [b64u(modele.pub), b64u(modele.auth), fz, hierLocal]);
const num = url => +url.slice(-4);
const sortVoulu = n => n === 42 ? 'jette' : n % 250 === 3 ? 410 : n % 100 === 7 ? 503 : 201;
const recus = new Map(); let enVol = 0, maxEnVol = 0;
const fMasse = async url => {
  const n = num(url); recus.set(n, (recus.get(n) || 0) + 1);
  enVol++; maxEnVol = Math.max(maxEnVol, enVol); await new Promise(r => setTimeout(r, 1)); enVol--;
  const s = sortVoulu(n); if (s === 'jette') throw new Error('réseau coupé'); return new Response(null, { status: s });
};
panne = (nom, args) => nom === 'notif_envoye' && args.p_endpoint.endsWith('/n0100'); // la base tombe sur un joueur
rpcAppels.length = 0;
const t0 = Date.now();
r = await appel({ action: 'envoyer' }, { 'x-envoi': secret }, fMasse);
const duree = Date.now() - t0;
const attendu = { partis: 0, morts: 0, echecs: 0 };
for (let n = 1; n <= 2500; n++) { const s = sortVoulu(n); if (s === 410) attendu.morts++; else if (s === 201 && n !== 100) attendu.partis++; else attendu.echecs++; }
verif('2 500 : chacun prévenu une fois, aucun deux fois', recus.size === 2500 && [...recus.values()].every(v => v === 1), recus.size);
verif('2 500 : comptes exacts (pannes du service et de la base comptées en échec, les autres continuent)',
  r.s === 200 && r.j.partis === attendu.partis && r.j.morts === attendu.morts && r.j.echecs === attendu.echecs && !r.j.coupe, JSON.stringify(r.j) + JSON.stringify(attendu));
verif(`2 500 : par groupes de ${GROUPE} (5 groupes, 6 lectures de la liste)`, r.j.groupes === 5 && rpcAppels.filter(x => x === 'notif_a_envoyer').length === 6, rpcAppels.filter(x => x === 'notif_a_envoyer').length);
verif(`2 500 : au plus ${PARALLELE} envois à la fois, et plus d'un`, maxEnVol <= PARALLELE && maxEnVol > 1, maxEnVol);
const notes = (await pg.query('select count(*)::int n from public.notif_abonnements where dernier_envoi is not null')).rows[0].n;
verif('2 500 : la base a noté exactement ceux partis', notes === attendu.partis, notes);
verif('2 500 : abonnements morts effacés', (await pg.query('select count(*)::int n from public.notif_abonnements')).rows[0].n === 2500 - attendu.morts);
console.log(`(2 500 abonnés : ${duree} ms, ${maxEnVol} envois à la fois au plus)`);
// Second passage dans la même heure : seulement ceux en échec, une fois chacun ; plus de panne
panne = null; recus.clear();
r = await appel({ action: 'envoyer' }, { 'x-envoi': secret }, async url => { const n = num(url); recus.set(n, (recus.get(n) || 0) + 1); return new Response(null, { status: 201 }); });
verif('second passage : seulement les échecs du premier, une fois chacun', r.j.partis === attendu.echecs && recus.size === attendu.echecs && [...recus.values()].every(v => v === 1), JSON.stringify(r.j));
verif('troisième passage : plus personne', (await appel({ action: 'envoyer' }, { 'x-envoi': secret }, async () => new Response(null, { status: 201 }))).j.partis === 0);
// La liste ne se lit plus au milieu (base en panne) : ce qui est fait est gardé, la réponse le dit
await pg.query('update public.notif_abonnements set dernier_envoi = null, silences = 0');
panne = (nom, args) => nom === 'notif_a_envoyer' && args.p_apres;
r = await appel({ action: 'envoyer' }, { 'x-envoi': secret }, async () => new Response(null, { status: 201 }));
verif('liste coupée au 2e groupe : premier groupe parti, « coupe » signalé', r.s === 200 && r.j.partis === GROUPE && r.j.coupe === true, JSON.stringify(r.j));
panne = null;

console.log(`${ok} contrôles réussis, ${ko} échecs`);
await pg.close();
process.exit(ko ? 1 : 0);
