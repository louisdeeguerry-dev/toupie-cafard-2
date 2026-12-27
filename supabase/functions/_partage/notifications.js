// Notifications sur téléphone (27/12/2026) : toute la logique de la fonction serveur « notifications », sans aucune dépendance.
// Utilisée telle quelle par l'Edge Function Supabase (Deno) et par le test local outils/notifications-test.mjs (Node, faux services).
// Normes suivies : Web Push (RFC 8030), chiffrement du contenu (RFC 8291 + RFC 8188, aes128gcm), clés d'envoi VAPID (RFC 8292).
// RÈGLES : aucune clé dans ce fichier. La paire de clés d'envoi (VAPID) est CRÉÉE par la fonction à son premier appel et gardée dans
// la base (table notif_reglages, illisible pour les joueurs) : elle ne passe par personne. Mode d'emploi : docs/NOTIFICATIONS.md.

// ------------------------------------------------------------------ Textes (le serveur les envoie ; le téléphone les affiche)
// Vrai au moment de l'envoi : les missions du jour changent à minuit, heure du joueur (src/missions.js, periodes()) ; on n'écrit
// qu'à 18 h chez lui et seulement s'il n'a pas ouvert le jeu de la journée : celles du jour l'attendent, toutes neuves.
export const TEXTES = {
  missions: {
    fr: { titre: 'Toupie Royale', corps: '🎯 Tes missions du jour sont prêtes !' },
    en: { titre: 'Toupie Royale', corps: '🎯 Your daily missions are ready!' },
  },
  // Place prête pour la suite, PAS ACTIVÉE (absente de TYPES_ACTIFS) : à n'allumer que quand le marché noir existera dans le jeu
  // et qu'on saura qu'il a vraiment changé pour ce joueur.
  marche: {
    fr: { titre: 'Toupie Royale', corps: '🕶️ Le marché noir a changé.' },
    en: { titre: 'Toupie Royale', corps: '🕶️ The black market has changed.' },
  },
};
export const TYPES_ACTIFS = ['missions'];
export const HEURE_ENVOI = 18, MAX_SILENCES = 3;
export const GROUPE = 500, PARALLELE = 20; // envoi : 500 abonnés par appel à la base (≤ 1 000, limite de Supabase), 20 envois à la fois

// Services de notifications acceptés (adresses d'abonnement des navigateurs connus). Toute autre adresse est refusée :
// on n'enverra jamais de requête vers un serveur choisi par un inconnu.
const SERVICES = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^web\.push\.apple\.com$/,
  /^[a-z0-9-]+\.notify\.windows\.com$/, /^android\.googleapis\.com$/];
export const serviceConnu = endpoint => { try { const u = new URL(endpoint); return u.protocol === 'https:' && SERVICES.some(r => r.test(u.hostname)); } catch { return false; } };

// ------------------------------------------------------------------ Base64url et petits outils
const enc = new TextEncoder();
export const b64u = b => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const deB64u = s => { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(t, c => c.charCodeAt(0)); };
const concat = (...l) => { const r = new Uint8Array(l.reduce((n, a) => n + a.length, 0)); let i = 0; for (const a of l) { r.set(a, i); i += a.length; } return r; };
async function hkdf(sel, ikm, info, n) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sel, info }, k, n * 8));
}

// ------------------------------------------------------------------ Clés d'envoi (VAPID, RFC 8292)
export async function creerClesVapid() {
  const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { publique: b64u(await crypto.subtle.exportKey('raw', p.publicKey)), privee: JSON.stringify(await crypto.subtle.exportKey('jwk', p.privateKey)) };
}
// Lues dans la base ; créées au premier appel (la base garde la première paire posée, voir notif_cles dans notifications.sql)
export async function clesVapid(db) {
  let [c] = await db.rpc('notif_cles', {});
  if (!c?.publique) { const n = await creerClesVapid(); [c] = await db.rpc('notif_cles', { p_publique: n.publique, p_privee: n.privee }); }
  return c;
}
// Jeton signé ES256 (WebCrypto signe déjà au format r||s demandé par les JWT). sub : une adresse du jeu, pas d'e-mail.
export async function jetonVapid(privee, endpoint, sub, maintenantS) {
  const cle = await crypto.subtle.importKey('jwk', JSON.parse(privee), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const corps = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.'
    + b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: maintenantS + 12 * 3600, sub })));
  return corps + '.' + b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, cle, enc.encode(corps)));
}

// ------------------------------------------------------------------ Chiffrement du contenu (RFC 8291, aes128gcm)
// p256dh / auth : clés publiques de l'abonnement (base64url). essai : { sel, paireServeur } fixés (vecteurs de la RFC) ; sinon au hasard.
export async function chiffrer(texte, p256dh, auth, essai = {}) {
  const uaPub = deB64u(p256dh), secret = deB64u(auth);
  const paire = essai.paireServeur || await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', paire.publicKey));
  const ua = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const partage = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: ua }, paire.privateKey, 256));
  const ikm = await hkdf(secret, partage, concat(enc.encode('WebPush: info\0'), uaPub, asPub), 32);
  const sel = essai.sel || crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(sel, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(sel, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const chiffre = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, concat(enc.encode(texte), new Uint8Array([2]))));
  const entete = concat(sel, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub); // taille d'enregistrement 4096
  return { corps: concat(entete, chiffre), ikm, cek, nonce };
}

// Une notification vers un abonnement. Renvoie le code HTTP du service (201 = partie ; 404 / 410 = abonnement mort).
export async function pousser(abo, message, vapid, { f = fetch, maintenantS, sub }) {
  const { corps } = await chiffrer(JSON.stringify(message), abo.p256dh, abo.auth);
  const jeton = await jetonVapid(vapid.privee, abo.endpoint, sub, maintenantS);
  const r = await f(abo.endpoint, { method: 'POST', body: corps, headers: {
    'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '21600', urgency: 'normal',
    topic: 'missions', authorization: `vapid t=${jeton}, k=${vapid.publique}` } });
  return r.status;
}

// ------------------------------------------------------------------ La fonction serveur
// Actions (corps JSON) : cle (adresse publique des clés d'envoi), abonner, joue, desabonner, envoyer (planification seulement).
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
async function hacherIp(req, sel) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || '';
  if (!ip) return null;
  return b64u(await crypto.subtle.digest('SHA-256', enc.encode(sel + '|' + ip))).slice(0, 22);
}
export async function notifications(req, { env, db, f = fetch, maintenant = () => Date.now() }) {
  const cors = { 'access-control-allow-origin': env('NOTIF_ORIGINE') || '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
    'access-control-allow-methods': 'POST, OPTIONS' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  const rep = await traiter(req, { env, db, f, maintenant }).catch(e => (console.error('notifications', e?.message), json({ erreur: 'serveur' }, 500)));
  for (const [k, v] of Object.entries(cors)) rep.headers.set(k, v);
  return rep;
}
async function traiter(req, { env, db, f, maintenant }) {
  if (req.method !== 'POST') return json({ erreur: 'methode' }, 405);
  const brut = await req.text();
  if (brut.length > 4000) return json({ erreur: 'trop_long' }, 413);
  let c; try { c = JSON.parse(brut); } catch { return json({ erreur: 'json' }, 400); }
  const abo = c?.abonnement, endpoint = typeof c?.endpoint === 'string' ? c.endpoint : abo?.endpoint;
  const langue = c?.langue === 'en' ? 'en' : 'fr', jour = JOUR.test(c?.jour || '') ? c.jour : null;

  if (c?.action === 'cle') return json({ cle: (await clesVapid(db)).publique });

  if (c?.action === 'abonner') {
    if (typeof endpoint !== 'string' || !serviceConnu(endpoint) || endpoint.length > 1000) return json({ erreur: 'adresse' }, 400);
    const p256dh = abo?.keys?.p256dh, auth = abo?.keys?.auth;
    if (!/^[A-Za-z0-9_-]{80,100}$/.test(p256dh || '') || !/^[A-Za-z0-9_-]{16,32}$/.test(auth || '')) return json({ erreur: 'cles' }, 400);
    const fuseau = typeof c.fuseau === 'string' && c.fuseau.length <= 64 ? c.fuseau : 'Europe/Paris';
    const jeton = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const joueur = jeton.startsWith('eyJ') ? await db.joueur(jeton) : null; // lié au compte seulement si connecté
    const [{ valeur: sel } = {}] = await db.rpc('notif_sel', {}).catch(() => [{}]);
    const r = await db.rpc('notif_abonner', { p_endpoint: endpoint, p_p256dh: p256dh, p_auth: auth, p_langue: langue, p_fuseau: fuseau,
      p_jour: jour, p_joueur: joueur, p_ip: await hacherIp(req, sel || 'tc2') });
    return r === 'ok' ? json({ ok: true }) : json({ erreur: r }, r === 'fuseau' ? 400 : 429);
  }
  if (c?.action === 'joue') {
    if (typeof endpoint !== 'string' || !serviceConnu(endpoint)) return json({ erreur: 'adresse' }, 400);
    return json({ ok: await db.rpc('notif_joue', { p_endpoint: endpoint, p_jour: jour, p_langue: langue }) });
  }
  if (c?.action === 'desabonner') {
    if (typeof endpoint !== 'string') return json({ erreur: 'adresse' }, 400);
    return json({ ok: await db.rpc('notif_effacer', { p_endpoint: endpoint }) });
  }
  if (c?.action === 'envoyer') {
    // Seule la planification connaît ce secret (tiré au hasard dans la base à l'installation) ; la base refuse tout autre appel.
    const secret = req.headers.get('x-envoi') || '';
    // Par groupes de GROUPE (Supabase coupe une réponse à 1 000 lignes) : chaque groupe reprend après la dernière adresse du
    // précédent (la base les trie), donc jamais deux fois le même et jamais de boucle sur ceux en échec. Dans un groupe, PARALLELE
    // envois à la fois. Une erreur sur un joueur (base ou service d'envoi) est comptée en échec et n'arrête jamais les autres.
    const groupe = apres => db.rpc('notif_a_envoyer', { p_secret: secret, p_heure: HEURE_ENVOI, p_max_silences: MAX_SILENCES, p_limite: GROUPE, p_apres: apres });
    let liste; try { liste = await groupe(null); }
    catch (e) { if (/secret_invalide/.test(e?.message || '')) return json({ erreur: 'interdit' }, 403); throw e; }
    const vapid = await clesVapid(db), maintenantS = Math.floor(maintenant() / 1000);
    const sub = env('NOTIF_SUB') || 'https://toupieroyale.fr/';
    let partis = 0, morts = 0, echecs = 0, groupes = 0, coupe = false;
    const vus = new Set();
    const un = async a => {
      if (vus.has(a.endpoint)) return; vus.add(a.endpoint);
      const type = 'missions'; if (!TYPES_ACTIFS.includes(type)) return;
      const t = TEXTES[type][a.langue === 'en' ? 'en' : 'fr'];
      let s; try { s = await pousser(a, { type, titre: t.titre, corps: t.corps, langue: a.langue }, vapid, { f, maintenantS, sub }); } catch { s = 0; }
      try {
        if (s === 404 || s === 410) { await db.rpc('notif_effacer', { p_endpoint: a.endpoint }); morts++; }
        else if (s >= 200 && s < 300) { await db.rpc('notif_envoye', { p_endpoint: a.endpoint, p_jour: a.jour }); partis++; }
        else echecs++; // 429, 5xx… : pas de nouvel essai aujourd'hui (il ne sera plus 18 h chez lui) ; demain, normalement
      } catch { echecs++; } // parti mais non noté (base en panne) : compté en échec, les autres continuent
    };
    while (Array.isArray(liste) && liste.length) {
      groupes++;
      for (let i = 0; i < liste.length; i += PARALLELE) await Promise.all(liste.slice(i, i + PARALLELE).map(un));
      if (liste.length < GROUPE) break;
      const dernier = liste[liste.length - 1].endpoint;
      try { liste = await groupe(dernier); } catch { coupe = true; break; } // base en panne : on garde ce qui est fait
    }
    return json({ partis, morts, echecs, groupes, ...(coupe ? { coupe: true } : {}) });
  }
  return json({ erreur: 'action' }, 400);
}
