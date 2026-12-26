// Paiements Stripe en mode test (26/12/2026) : toute la logique des deux fonctions serveur, sans aucune dépendance.
// Utilisé tel quel par les Edge Functions Supabase (Deno) et par le test local outils/paiement-test.mjs (Node, faux Stripe).
// RÈGLES : les prix sont ICI, côté serveur ; le jeu n'envoie que le nom du produit. Aucune clé dans ce fichier :
// seulement des noms de variables d'environnement (voir docs/ACHATS-INTEGRES.md, partie « Paiement en mode test »).

// Les trois produits validés par Louis (26/12). Montants en centimes d'euro.
export const PRODUITS = {
  pass:   { nom: 'Pass de combat (30 jours)', centimes: 499, jours: 30, boites: 0 },
  petite: { nom: 'Petite boîte (1 pièce)',    centimes: 100, jours: 0,  boites: 1 },
  grosse: { nom: 'Grosse boîte (5 pièces)',   centimes: 400, jours: 0,  boites: 5 },
};

const json = (statut, corps) => new Response(JSON.stringify(corps), { status: statut, headers: { 'content-type': 'application/json' } });

// Clé secrète de la base : nouvelle forme (SUPABASE_SECRET_KEYS, JSON {"default": "sb_secret_…"}) ou ancienne (SUPABASE_SERVICE_ROLE_KEY).
export function cleBase(env) {
  try { const k = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default; if (k) return k; } catch { /* ancienne forme */ }
  return env('SUPABASE_SERVICE_ROLE_KEY') || '';
}
const entetesBase = cle => ({ apikey: cle, ...(cle.startsWith('eyJ') ? { authorization: `Bearer ${cle}` } : {}), 'content-type': 'application/json' });

// Appel d'une fonction SQL de docs/supabase/achats.sql avec la clé secrète (seul rôle autorisé à les lancer).
export function base(env, f = fetch) {
  const url = env('SUPABASE_URL'), cle = cleBase(env);
  return {
    async rpc(nom, args) {
      const r = await f(`${url}/rest/v1/rpc/${nom}`, { method: 'POST', headers: entetesBase(cle), body: JSON.stringify(args) });
      if (!r.ok) throw new Error(`base ${nom} : ${r.status} ${await r.text()}`);
      return r.json();
    },
    // Le joueur qui appelle : son jeton de connexion est vérifié par le serveur d'authentification de Supabase (/auth/v1/user).
    async joueur(jeton) {
      if (!jeton) return null;
      const r = await f(`${url}/auth/v1/user`, { headers: { apikey: cle, authorization: `Bearer ${jeton}` } });
      if (!r.ok) return null;
      const u = await r.json();
      return u?.id ? u.id : null;
    },
  };
}

// Stripe par son API web (https://docs.stripe.com/api/checkout/sessions/create), paramètres en x-www-form-urlencoded.
export function stripe(env, f = fetch) {
  const api = env('STRIPE_API_URL') || 'https://api.stripe.com'; // STRIPE_API_URL : seulement pour le faux Stripe des tests
  return {
    async creerSession(params) {
      const corps = new URLSearchParams(params).toString();
      const r = await f(`${api}/v1/checkout/sessions`, { method: 'POST', body: corps,
        headers: { authorization: `Bearer ${env('STRIPE_SECRET_KEY')}`, 'content-type': 'application/x-www-form-urlencoded' } });
      const d = await r.json();
      if (!r.ok) throw new Error(`stripe : ${r.status} ${d?.error?.message || ''}`);
      return d;
    },
  };
}

// ------------------------------------------------------------------ Fonction 1 : paiement-creer
// Le jeu (joueur connecté) envoie { produit: 'pass' | 'petite' | 'grosse' } ; rien d'autre n'est lu.
// Réponse : { url } de la page de paiement Stripe (Checkout), sur laquelle le jeu envoie le joueur.
export async function creerPaiement(req, { env, db, st, maintenant = () => Date.now() }) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });
  const avecCors = rep => { for (const [k, v] of Object.entries(cors(env))) rep.headers.set(k, v); return rep; };
  if (req.method !== 'POST') return avecCors(json(405, { erreur: 'methode' }));
  const jeton = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const joueur = await db.joueur(jeton);
  if (!joueur) return avecCors(json(401, { erreur: 'non_connecte' }));
  let produit;
  try { produit = (await req.json())?.produit; } catch { /* corps illisible */ }
  const p = Object.hasOwn(PRODUITS, produit) ? PRODUITS[produit] : null;
  if (!p) return avecCors(json(400, { erreur: 'produit_inconnu' }));
  const retour = env('PAIEMENT_RETOUR_URL'); // adresse du jeu fixée côté serveur (jamais celle envoyée par le jeu)
  if (!retour) return avecCors(json(500, { erreur: 'serveur_non_configure' }));
  const sep = retour.includes('?') ? '&' : '?';
  const session = await st.creerSession({
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(p.centimes),
    'line_items[0][price_data][product_data][name]': p.nom,
    client_reference_id: joueur,
    'metadata[joueur]': joueur, 'metadata[produit]': produit,
    'payment_intent_data[metadata][joueur]': joueur, 'payment_intent_data[metadata][produit]': produit,
    success_url: `${retour}${sep}achats=1&paiement=ok`,
    cancel_url: `${retour}${sep}achats=1&paiement=annule`,
    expires_at: String(Math.floor(maintenant() / 1000) + 30 * 60), // 30 min : le minimum permis par Stripe
  });
  // Le paiement est noté « en attente » AVANT d'envoyer le joueur sur Stripe : le webhook ne livrera que ce qui est noté ici.
  await db.rpc('achat_noter', { p_session: session.id, p_joueur: joueur, p_produit: produit, p_centimes: p.centimes,
    p_jours: p.jours, p_boites: p.boites });
  return avecCors(json(200, { url: session.url }));
}

function cors(env) {
  return { 'access-control-allow-origin': env('PAIEMENT_ORIGINE') || '*', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
    'access-control-allow-methods': 'POST, OPTIONS' };
}

// ------------------------------------------------------------------ Signature des webhooks Stripe
// Schéma officiel (https://docs.stripe.com/webhooks) : en-tête Stripe-Signature « t=<horodatage>,v1=<hex> » ;
// v1 = HMAC-SHA256(secret whsec_…, `${t}.${corps brut}`) ; écart toléré 300 s. WebCrypto : marche dans Deno et Node.
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
export async function signer(secret, t, corps) {
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(`${t}.${corps}`)));
}
const egaux = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export async function signatureValide(secret, entete, corps, maintenantS, tolerance = 300) {
  if (!secret || !entete) return false;
  const morceaux = entete.split(',').map(x => x.trim().split('='));
  const t = Number(morceaux.find(([k]) => k === 't')?.[1]);
  const v1 = morceaux.filter(([k]) => k === 'v1').map(([, v]) => v || '');
  if (!Number.isFinite(t) || !v1.length || Math.abs(maintenantS - t) > tolerance) return false;
  const attendu = await signer(secret, t, corps);
  return v1.some(v => egaux(v, attendu));
}

// ------------------------------------------------------------------ Fonction 2 : paiement-webhook (appelée par Stripe)
// Livraison UNE seule fois par paiement : Stripe peut envoyer un événement plusieurs fois, mais la fonction SQL achat_livrer ne
// livre que si le paiement est encore « en attente » (verrou de ligne) ; achat_rembourser ne reprend qu'une fois.
export async function webhook(req, { env, db, maintenant = () => Date.now() }) {
  if (req.method !== 'POST') return json(405, { erreur: 'methode' });
  const corps = await req.text(); // corps BRUT : la signature porte sur lui, octet pour octet
  const ok = await signatureValide(env('STRIPE_WEBHOOK_SECRET'), req.headers.get('stripe-signature'), corps, Math.floor(maintenant() / 1000));
  if (!ok) return json(400, { erreur: 'signature' });
  const ev = JSON.parse(corps);
  const o = ev.data?.object || {};
  let resultat = 'ignore';
  switch (ev.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      // payment_status 'paid' = argent reçu ; 'unpaid' = moyen de paiement lent : on attend async_payment_succeeded.
      if (o.payment_status === 'paid') resultat = await db.rpc('achat_livrer', { p_session: o.id, p_intent: o.payment_intent || null,
        p_centimes: o.amount_total ?? -1, p_devise: o.currency || '' });
      else resultat = 'attente';
      break;
    case 'checkout.session.expired':
    case 'checkout.session.async_payment_failed':
      resultat = await db.rpc('achat_abandonner', { p_session: o.id });
      break;
    case 'charge.refunded':
      // Remboursement total seulement (refunded = true) ; un remboursement partiel ne reprend rien et reste à traiter à la main.
      resultat = o.refunded ? await db.rpc('achat_rembourser', { p_intent: o.payment_intent || null, p_raison: 'rembourse' }) : 'partiel';
      break;
    case 'charge.dispute.created': // contestation auprès de la banque : traitée comme un remboursement
      resultat = await db.rpc('achat_rembourser', { p_intent: o.payment_intent || null, p_raison: 'conteste' });
      break;
  }
  // Noté APRÈS le traitement : si le traitement plante, Stripe renvoie l'événement et on recommence (chaque fonction SQL ne
  // change un paiement qu'une fois : un événement reçu deux fois ne livre ni ne reprend deux fois).
  await db.rpc('achat_evenement', { p_id: ev.id, p_type: ev.type, p_resultat: String(resultat) });
  return json(200, { recu: true, resultat });
}
