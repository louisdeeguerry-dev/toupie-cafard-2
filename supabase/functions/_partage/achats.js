// Paiements Stripe en mode test (26/12/2026) : toute la logique des deux fonctions serveur, sans aucune dépendance.
// Utilisé tel quel par les Edge Functions Supabase (Deno) et par le test local outils/paiement-test.mjs (Node, faux Stripe).
// RÈGLES : les prix sont ICI, côté serveur ; le jeu n'envoie que le nom du produit. Aucune clé dans ce fichier :
// seulement des noms de variables d'environnement (voir docs/ACHATS-INTEGRES.md, partie « Paiement en mode test »).

// Les trois produits validés par Louis (26/12). Montants en centimes d'euro.
const RARETE_NOM = { fr: { commune: 'commune', rare: 'rare', epique: 'épique', legendaire: 'légendaire' },
  en: { commune: 'common', rare: 'rare', epique: 'epic', legendaire: 'legendary' } };
const MARCHE_NOM = { fr: 'Marché noir', en: 'Black market' };
export const PRODUITS = {
  pass:   { nom: 'Pass de combat (30 jours)', centimes: 499, jours: 30, boites: 0 },
  petite: { nom: 'Petite boîte (1 pièce)',    centimes: 100, jours: 0,  boites: 1 },
  grosse: { nom: 'Grosse boîte (5 pièces)',   centimes: 400, jours: 0,  boites: 5 },
};

// Accord du joueur avant de payer (26/12/2026, Louis : pas de remboursement). Code de la consommation, L221-28 13° : le droit de
// rétractation de 14 jours ne tombe que si le joueur 1) demande à recevoir tout de suite, 2) reconnaît perdre ce droit, 3) en reçoit
// la confirmation écrite. Le jeu montre ces textes avec une case non cochée (src/paiement.js, même ACCORD_VERSION) et envoie
// { immediat: true, renonce: true, version }. Sans cet accord, pas de page de paiement. Changer un texte = changer la version.
export const ACCORD_VERSION = '2026-12-26';
export const ACCORD = {
  fr: { definitif: 'Achat définitif : ni remboursement, ni retour en arrière. Tu reçois ton achat tout de suite.',
    case: 'Je veux recevoir mon achat tout de suite et je reconnais perdre mon droit de rétractation de 14 jours.',
    rappel: 'Achat définitif : ni remboursement, ni retour en arrière. Tu as demandé à recevoir ton achat tout de suite et reconnu perdre ton droit de rétractation de 14 jours.' },
  en: { definitif: 'Final purchase: no refund, no going back. You get your purchase right away.',
    case: 'I want to receive my purchase right away and I acknowledge that I lose my 14-day right of withdrawal.',
    rappel: 'Final purchase: no refund, no going back. You asked to receive your purchase right away and acknowledged that you lose your 14-day right of withdrawal.' },
};
export const accordValide = a => !!a && typeof a === 'object' && a.immediat === true && a.renonce === true && a.version === ACCORD_VERSION;
// Confirmation écrite (3e condition) : les reçus Stripe n'ont pas de texte libre ; la facture Checkout (invoice_creation, envoyée par
// e-mail avec un pied de page) en a un, mais elle est facturée à part par Stripe : allumée seulement si PAIEMENT_FACTURE vaut « oui ».
export const factureActive = env => env('PAIEMENT_FACTURE') === 'oui';

// Verrou du mode réel : tant que la variable serveur PAIEMENT_MODE_REEL ne vaut pas exactement « oui », seules les clés de
// test Stripe (sk_test_… ou rk_test_…) sont acceptées et tout événement livemode = true est refusé : rien ne peut encaisser
// pour de vrai par erreur.
export const modeReelPermis = env => env('PAIEMENT_MODE_REEL') === 'oui';
export const cleDeTest = cle => /^(sk|rk)_test_/.test(cle || '');
// Pages de paiement valables 1 h : Stripe exige au moins 30 min (au plus 24 h) au moment où il reçoit la demande.
// 26/12 : pas de boîtes payantes (contenu au hasard) en Belgique ; le pass reste vendable. Supabase ne documente AUCUN en-tête
// donnant le pays de la connexion dans une Edge Function (recherche du 26/12, voir docs/ACHATS-INTEGRES.md). Donc deux indices :
// 1) un en-tête de pays, seulement si PAYS_ENTETE nomme un en-tête dont Louis a vérifié la présence (rien par défaut) ;
// 2) le fuseau horaire envoyé par le jeu (Europe/Brussels), facile à changer par un tricheur : c'est un indice, pas une preuve.
export const PAYS_SANS_BOITES = new Set(['BE']);
export const FUSEAUX_SANS_BOITES = new Set(['Europe/Brussels']);
export function boitesInterdites(req, fuseau, env) {
  const nom = env('PAYS_ENTETE'), pays = nom ? String(req.headers.get(nom) || '').trim().toUpperCase() : '';
  return PAYS_SANS_BOITES.has(pays) || FUSEAUX_SANS_BOITES.has(String(fuseau || ''));
}

export const DUREE_PAGE_S = 60 * 60;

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
// Version d'API fixée (26/12) : allowed_payment_method_types n'existe qu'à partir de 2026-09-30.endive. Une seule constante,
// envoyée en en-tête Stripe-Version sur chaque appel. https://docs.stripe.com/api/versioning — https://docs.stripe.com/changelog
export const STRIPE_VERSION = '2026-12-16.endive';
export function stripe(env, f = fetch) {
  const api = env('STRIPE_API_URL') || 'https://api.stripe.com'; // STRIPE_API_URL : seulement pour le faux Stripe des tests
  return {
    async creerSession(params) {
      const corps = new URLSearchParams(params).toString();
      const r = await f(`${api}/v1/checkout/sessions`, { method: 'POST', body: corps,
        headers: { authorization: `Bearer ${env('STRIPE_SECRET_KEY')}`, 'content-type': 'application/x-www-form-urlencoded', 'stripe-version': STRIPE_VERSION } });
      const d = await r.json();
      if (!r.ok) throw new Error(`stripe : ${r.status} ${d?.error?.message || ''}`);
      return d;
    },
    // Marché noir : ferme une page restée ouverte (https://docs.stripe.com/api/checkout/sessions/expire). Stripe ne l'accepte que
    // pour une page « open » : erreur si elle est déjà payée ou déjà expirée.
    async expirerSession(id) {
      const r = await f(`${api}/v1/checkout/sessions/${encodeURIComponent(id)}/expire`, { method: 'POST', body: '',
        headers: { authorization: `Bearer ${env('STRIPE_SECRET_KEY')}`, 'content-type': 'application/x-www-form-urlencoded', 'stripe-version': STRIPE_VERSION } });
      const d = await r.json();
      if (!r.ok) throw new Error(`stripe : ${r.status} ${d?.error?.message || ''}`);
      return d;
    },
  };
}

// ------------------------------------------------------------------ Fonction 1 : paiement-creer
// Le jeu (joueur connecté) envoie { produit: 'pass' | 'petite' | 'grosse', accord: { immediat, renonce, version }, langue: 'fr' | 'en' }.
// Marché noir (27/12) : { produit: 'marche', piece: '<id>' } ; la pièce, son prix et le jour viennent de l'étal du SERVEUR.
// Sans accord valide : 400 accord_manquant, aucune page Stripe. La date de l'accord est celle du serveur.
// Réponse : { url } de la page de paiement Stripe (Checkout), sur laquelle le jeu envoie le joueur.
export async function creerPaiement(req, { env, db, st, maintenant = () => Date.now() }) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });
  const avecCors = rep => { for (const [k, v] of Object.entries(cors(env))) rep.headers.set(k, v); return rep; };
  if (req.method !== 'POST') return avecCors(json(405, { erreur: 'methode' }));
  const jeton = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const joueur = await db.joueur(jeton);
  if (!joueur) return avecCors(json(401, { erreur: 'non_connecte' }));
  let produit, accord, langue, fuseau, piece;
  try { ({ produit, accord, langue, fuseau, piece } = (await req.json()) || {}); } catch { /* corps illisible */ }
  const marche = produit === 'marche';
  let p = Object.hasOwn(PRODUITS, produit) ? PRODUITS[produit] : null;
  if (!p && !marche) return avecCors(json(400, { erreur: 'produit_inconnu' }));
  if (marche && (typeof piece !== 'string' || !/^[a-z0-9-]{1,60}$/.test(piece))) return avecCors(json(400, { erreur: 'marche_absente' }));
  // Belgique : le marché noir garde pour l'instant les mêmes limites que les boîtes (pièce de jeu payée en euros).
  if ((marche || p.boites > 0) && boitesInterdites(req, fuseau, env)) return avecCors(json(403, { erreur: 'pays_interdit' }));
  if (!accordValide(accord)) return avecCors(json(400, { erreur: 'accord_manquant' }));
  const L = langue === 'en' ? 'en' : 'fr', T = ACCORD[L], accordLe = new Date(maintenant()).toISOString();
  if (!modeReelPermis(env) && !cleDeTest(env('STRIPE_SECRET_KEY'))) return avecCors(json(500, { erreur: 'mode_reel_interdit' }));
  const retour = env('PAIEMENT_RETOUR_URL'); // adresse du jeu fixée côté serveur (jamais celle envoyée par le jeu)
  if (!retour) return avecCors(json(500, { erreur: 'serveur_non_configure' }));
  const sep = retour.includes('?') ? '&' : '?';
  let jour = null;
  if (marche) { // l'étal du jour, d'après l'heure du serveur ; rien de ce que le jeu envoie, sauf l'identifiant de la pièce
    let etal;
    try { etal = await db.rpc('marche_etal_a', { p_moment: new Date(maintenant()).toISOString() }); }
    catch { return avecCors(json(503, { erreur: 'marche_ferme' })); } // marché pas installé, ou retiré
    jour = etal?.jour;
    const v = await db.rpc('marche_verifier', { p_joueur: joueur, p_piece: piece, p_jour: jour });
    if (v?.etat !== 'ok') return avecCors(json(409, { erreur: 'marche_' + (v?.etat || 'absente') }));
    if (v.attente) { // une page déjà ouverte pour cette pièce aujourd'hui (onglet fermé, autre appareil) : on la ferme d'abord
      try { await st.expirerSession(v.attente); }
      catch { return avecCors(json(409, { erreur: 'marche_en_cours' })); } // déjà payée (livraison en route) ou déjà expirée
      await db.rpc('achat_abandonner', { p_session: v.attente });
    }
    // nom de la pièce pris dans la liste du SERVEUR (jamais celui du jeu), en anglais pour un joueur anglais
    const nomPiece = (L === 'en' ? v.nom_en : null) || v.nom || piece;
    p = { nom: `${MARCHE_NOM[L]}${L === 'en' ? ':' : ' :'} ${nomPiece} (${RARETE_NOM[L][v.rarete] || v.rarete})`, centimes: v.centimes, jours: 0, boites: 0 };
  }
  const session = await st.creerSession({
    mode: 'payment',
    // 26/12 : carte seulement. Apple Pay et Google Pay passent par la carte (docs Stripe) ; ni Klarna, ni Bancontact, ni WeChat…
    // allowed_payment_method_types : le paramètre des versions d'API Stripe 2026-09-30.endive et suivantes (payment_method_types y est refusé).
    'allowed_payment_method_types[0]': 'card',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(p.centimes),
    'line_items[0][price_data][product_data][name]': p.nom,
    client_reference_id: joueur,
    'metadata[joueur]': joueur, 'metadata[produit]': produit,
    'payment_intent_data[metadata][joueur]': joueur, 'payment_intent_data[metadata][produit]': produit,
    ...(marche ? { 'metadata[piece]': piece, 'metadata[jour]': jour,
      'payment_intent_data[metadata][piece]': piece, 'payment_intent_data[metadata][jour]': jour } : {}),
    'metadata[accord_version]': ACCORD_VERSION, 'metadata[accord_le]': accordLe,
    'payment_intent_data[metadata][accord_version]': ACCORD_VERSION, 'payment_intent_data[metadata][accord_le]': accordLe,
    'payment_intent_data[description]': `${p.nom}. ${T.rappel}`,
    locale: L,
    'custom_text[submit][message]': T.rappel, // affiché à côté du bouton Payer de la page Stripe (1200 caractères au plus)
    ...(factureActive(env) ? { 'invoice_creation[enabled]': 'true', 'invoice_creation[invoice_data][footer]': T.rappel,
      'invoice_creation[invoice_data][metadata][accord_version]': ACCORD_VERSION } : {}),
    success_url: `${retour}${sep}achats=1&paiement=ok`,
    cancel_url: `${retour}${sep}achats=1&paiement=annule`,
    expires_at: String(Math.floor(maintenant() / 1000) + DUREE_PAGE_S),
  });
  // Le paiement est noté « en attente » AVANT d'envoyer le joueur sur Stripe : le webhook ne livrera que ce qui est noté ici.
  if (marche) {
    let r; try { r = await db.rpc('marche_noter', { p_session: session.id, p_joueur: joueur, p_piece: piece, p_jour: jour,
      p_accord_version: ACCORD_VERSION, p_accord_le: accordLe }); } catch (e) { r = e; }
    if (r !== 'note') { // refusée au dernier moment (deux demandes en même temps…) : la page Stripe n'est jamais donnée au joueur
      try { await st.expirerSession(session.id); } catch { /* elle expirera seule dans l'heure, et le webhook l'abandonnera */ }
      if (r instanceof Error) throw r;
      return avecCors(json(409, { erreur: 'marche_' + r }));
    }
    return avecCors(json(200, { url: session.url }));
  }
  await db.rpc('achat_noter', { p_session: session.id, p_joueur: joueur, p_produit: produit, p_centimes: p.centimes,
    p_jours: p.jours, p_boites: p.boites, p_accord_version: ACCORD_VERSION, p_accord_le: accordLe });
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
  let ev; try { ev = JSON.parse(corps); } catch { return json(400, { erreur: 'corps' }); }
  const trace = r => db.rpc('achat_evenement', { p_id: String(ev.id), p_type: String(ev.type), p_resultat: String(r) });
  if (ev.livemode === true && !modeReelPermis(env)) { // argent réel alors que le mode réel n'est pas autorisé
    try { await trace('mode_reel_refuse'); } catch { /* la réponse d'erreur suffit */ }
    return json(400, { erreur: 'mode_reel_interdit' });
  }
  const o = ev.data?.object || {};
  let resultat = 'ignore';
  try {
    switch (ev.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        // payment_status 'paid' = argent reçu ; 'unpaid' = moyen de paiement lent : on attend async_payment_succeeded.
        if (o.payment_status !== 'paid') { resultat = 'attente'; break; }
        resultat = await livrer(db, o);
        if (resultat === 'inconnu' && estANous(o)) { // notre paiement, mais pas noté chez nous (panne entre Stripe et la base) :
          if (o.metadata.produit === 'marche') {      // marché noir : la pièce et le jour de la commande, au prix de CET étal
            const r = await db.rpc('marche_noter', { p_session: o.id, p_joueur: o.metadata.joueur, p_piece: o.metadata.piece,
              p_jour: o.metadata.jour, p_accord_version: o.metadata.accord_version || null, p_accord_le: o.metadata.accord_le || null,
              p_controle: false }); // payée : on livre même si le niveau 5 a été atteint entre-temps (l'exemplaire en trop devient un skin)
            if (r !== 'note') { resultat = 'a_traiter_marche_' + r; break; } // payée mais impossible à noter : trace, à traiter à la main
            resultat = await livrer(db, o);
            if (resultat === 'inconnu') throw new Error('paiement introuvable après reconstruction');
            break;
          }
          const p = PRODUITS[o.metadata.produit];      // on le note d'après ses metadata, avec NOS prix, puis on livre
          await db.rpc('achat_noter', { p_session: o.id, p_joueur: o.metadata.joueur, p_produit: o.metadata.produit,
            p_centimes: p.centimes, p_jours: p.jours, p_boites: p.boites,
            p_accord_version: o.metadata.accord_version || null, p_accord_le: o.metadata.accord_le || null }); // accord gardé par Stripe
          resultat = await livrer(db, o);
          if (resultat === 'inconnu') throw new Error('paiement introuvable après reconstruction');
        }
        break;
      case 'checkout.session.expired':
      case 'checkout.session.async_payment_failed':
        resultat = await db.rpc('achat_abandonner', { p_session: o.id });
        break;
      case 'charge.refunded':
        // Remboursement total seulement (refunded = true) ; un remboursement partiel ne reprend rien et reste à traiter à la main.
        // Reçu avant la livraison : noté (note_avant), et la livraison n'aura pas lieu.
        resultat = o.refunded ? await db.rpc('achat_rembourser', { p_intent: o.payment_intent || null, p_raison: 'rembourse' }) : 'partiel';
        break;
      case 'charge.dispute.created': // contestation auprès de la banque : traitée comme un remboursement
        resultat = await db.rpc('achat_rembourser', { p_intent: o.payment_intent || null, p_raison: 'conteste' });
        break;
    }
  } catch (e) {
    // Erreur : Stripe renverra l'événement plus tard ; la trace dit pourquoi.
    try { await trace('erreur : ' + String(e?.message || e).slice(0, 200)); } catch { /* base injoignable */ }
    return json(500, { erreur: 'traitement' });
  }
  // Noté APRÈS le traitement : si le traitement plante, Stripe renvoie l'événement et on recommence (chaque fonction SQL ne
  // change un paiement qu'une fois : un événement reçu deux fois ne livre ni ne reprend deux fois).
  await trace(resultat);
  return json(200, { recu: true, resultat });
}

const livrer = (db, o) => db.rpc('achat_livrer', { p_session: o.id, p_intent: o.payment_intent || null,
  p_centimes: o.amount_total ?? -1, p_devise: o.currency || '' });
// Paiement créé par paiement-creer : ses metadata portent un de NOS produits et un joueur (marché noir : avec sa pièce et son jour).
const estANous = o => !!o.metadata?.joueur && (Object.hasOwn(PRODUITS, o.metadata?.produit)
  || (o.metadata?.produit === 'marche' && !!o.metadata.piece && !!o.metadata.jour));
