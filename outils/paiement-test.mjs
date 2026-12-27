// Test local des paiements (26/12/2026) : faux Stripe + fausse base en mémoire, AUCUN appel réseau, aucune vraie clé.
// Lancement : node outils/paiement-test.mjs
// Contrôle supabase/functions/_partage/achats.js (la logique des deux fonctions serveur). La fausse base reproduit les règles de
// docs/supabase/achats.sql, mais ce n'est PAS le SQL lui-même (le SQL est testé par outils/achats-pglite.mjs).
import * as A from '../supabase/functions/_partage/achats.js';
import { readFileSync } from 'node:fs';
// version de l'accord du jeu lue dans le texte de src/paiement.js : le module importe la livraison du marché noir, qui tire Three.js
const VERSION_JEU = readFileSync(new URL('../src/paiement.js', import.meta.url), 'utf8').match(/export const ACCORD_VERSION = '([^']+)'/)[1];

const SECRET = 'whsec_essai_local_pas_une_vraie_cle', JOUR = 86400000;
let horloge = Date.parse('2027-01-10T12:00:00Z');
const maintenant = () => horloge;
const ENV = { STRIPE_WEBHOOK_SECRET: SECRET, STRIPE_SECRET_KEY: 'sk_test_factice', PAIEMENT_RETOUR_URL: 'http://localhost:8080/index.html',
  SUPABASE_URL: 'http://base.invalid', SUPABASE_SERVICE_ROLE_KEY: 'eyJ.factice' };
const env = n => ENV[n] || '';

// ---------------------------------------------------------------- Fausse base (mêmes règles que achats.sql)
function fausseBase() {
  const t = { paiements: new Map(), pass: new Map(), reprises: new Map(), evenements: new Map(), achats: new Map(),
    comptes: new Set(['uuid-alice', 'uuid-bob']) };
  const JOUEURS = { 'jeton-alice': 'uuid-alice', 'jeton-bob': 'uuid-bob' };
  const fn = {
    achat_noter({ p_session, p_joueur, p_produit, p_centimes, p_jours, p_boites, p_accord_version, p_accord_le }) {
      if (!['pass', 'petite', 'grosse'].includes(p_produit) || !(p_centimes > 0)) throw new Error('contrainte');
      if (!p_accord_version || !p_accord_le) throw new Error('accord_manquant'); // achats-accord.sql
      if (!t.paiements.has(p_session)) t.paiements.set(p_session, { session: p_session, joueur: t.comptes.has(p_joueur) ? p_joueur : null,
        produit: p_produit, centimes: p_centimes, jours: p_jours, boites: p_boites, etat: 'en_attente', intent: null,
        accord_version: p_accord_version, accord_le: p_accord_le });
      return 'note';
    },
    achat_livrer({ p_session, p_intent, p_centimes, p_devise }) {
      const v = t.paiements.get(p_session); if (!v) return 'inconnu';
      if (!['en_attente', 'abandonne'].includes(v.etat)) return 'deja';
      if (p_centimes !== v.centimes || String(p_devise).toLowerCase() !== 'eur') { v.etat = 'montant_faux'; v.intent = p_intent; return 'montant'; }
      if (t.reprises.has(p_intent)) { v.etat = t.reprises.get(p_intent); v.intent = p_intent; return 'repris_avant'; }
      v.etat = 'livre'; v.intent = p_intent;
      if (!v.joueur) return 'sans_joueur';
      if (v.jours > 0) t.pass.set(v.joueur, Math.max(t.pass.get(v.joueur) || 0, horloge) + v.jours * JOUR);
      t.achats.set(p_session, { joueur: v.joueur, produit: v.produit, centimes: v.centimes });
      return 'livre';
    },
    achat_abandonner({ p_session }) {
      const v = t.paiements.get(p_session); if (!v) return 'inconnu';
      if (v.etat !== 'en_attente') return 'deja'; v.etat = 'abandonne'; return 'abandonne';
    },
    achat_rembourser({ p_intent, p_raison }) {
      if (!p_intent) return 'inconnu';
      const v = [...t.paiements.values()].find(x => x.intent && x.intent === p_intent);
      if (!v) { if (!t.reprises.has(p_intent)) t.reprises.set(p_intent, p_raison); return 'note_avant'; }
      if (['rembourse', 'conteste'].includes(v.etat)) return 'deja';
      if (v.etat !== 'livre') return 'pas_livre';
      v.etat = p_raison;
      if (v.jours > 0 && v.joueur && t.pass.has(v.joueur)) t.pass.set(v.joueur, Math.max(horloge, t.pass.get(v.joueur) - v.jours * JOUR));
      return 'repris';
    },
    achat_evenement({ p_id, p_type, p_resultat }) { const neuf = !t.evenements.has(p_id); t.evenements.set(p_id, { p_type, p_resultat }); return neuf; },
  };
  return {
    t, appels: [], panne: null,
    async rpc(nom, args) { this.appels.push(nom); if (this.panne === nom) throw new Error('base en panne'); return fn[nom](args); },
    async joueur(jeton) { return JOUEURS[jeton] || null; },
    // côté joueur : mes_achats().boites = total des boîtes livrées et non reprises (jamais remis à zéro)
    total(j) { return [...t.paiements.values()].filter(v => v.joueur === j && v.etat === 'livre').reduce((s, v) => s + v.boites, 0); },
    supprimerCompte(j) { t.comptes.delete(j); t.pass.delete(j); for (const v of t.paiements.values()) if (v.joueur === j) v.joueur = null;
      for (const [k, a] of t.achats) if (a.joueur === j) t.achats.delete(k); },
  };
}

// ---------------------------------------------------------------- Faux Stripe
function fauxStripe() {
  let n = 0; const sessions = [];
  return { sessions, async creerSession(params) { n++; const s = { id: `cs_test_${n}`, url: `https://checkout.stripe.invalid/c/pay/cs_test_${n}`, params }; sessions.push(s); return s; } };
}
let numEv = 0;
const evenement = (type, objet, id = `evt_${++numEv}`) => JSON.stringify({ id, type, data: { object: objet } });
async function envoyer(ctx, corps, { secret = SECRET, decalage = 0, entete } = {}) {
  const ts = Math.floor(horloge / 1000) + decalage;
  const sig = entete ?? `t=${ts},v1=${await A.signer(secret, ts, corps)}`;
  const r = await A.webhook(new Request('http://x/paiement-webhook', { method: 'POST', body: corps, headers: { 'stripe-signature': sig } }), { env: ctx.env || env, db: ctx.db, maintenant });
  return { statut: r.status, ...(await r.json()) };
}
const ACCORD_OK = { immediat: true, renonce: true, version: A.ACCORD_VERSION };
async function creer(ctx, jeton, corps) { // le jeu envoie l'accord (case cochée) ; un test sans accord passe la clé « accord » lui-même
  if (corps && typeof corps === 'object' && !('accord' in corps)) corps = { ...corps, accord: ACCORD_OK };
  const r = await A.creerPaiement(new Request('http://x/paiement-creer', { method: 'POST', body: JSON.stringify(corps),
    headers: jeton ? { authorization: `Bearer ${jeton}` } : {} }), { env: ctx.env || env, db: ctx.db, st: ctx.st, maintenant });
  return { statut: r.status, ...(await r.json()) };
}
const nouveau = () => ({ db: fausseBase(), st: fauxStripe() });
const session = (ctx, i = -1) => ctx.st.sessions.at(i);
const paye = (s, centimes, extra = {}) => ({ id: s.id, payment_status: 'paid', payment_intent: `pi_${s.id}`, amount_total: centimes, currency: 'eur', ...extra });

// ---------------------------------------------------------------- Contrôles
let ok = 0, ko = 0;
const verif = (nom, cond, detail = '') => { if (cond) ok++; else { ko++; console.log('  ÉCHEC :', nom, detail); } };
const cas = async (titre, f) => { const a = ok, b = ko; await f(); console.log(`${ko > b ? '✗' : '✓'} ${titre} (${ok - a} ok${ko > b ? `, ${ko - b} échec(s)` : ''})`); };

await cas('1. Paiement normal (pass, petite, grosse) ; le prix vient du serveur', async () => {
  const c = nouveau();
  const r = await creer(c, 'jeton-alice', { produit: 'pass', prix: 1, centimes: 1, unit_amount: 1 }); // le jeu essaie de tricher sur le prix
  verif('réponse 200 + url', r.statut === 200 && r.url === session(c).url, JSON.stringify(r));
  const p = session(c).params;
  verif('prix 499 imposé', p['line_items[0][price_data][unit_amount]'] === '499' && p['line_items[0][price_data][currency]'] === 'eur');
  verif('mode payment, joueur dans metadata', p.mode === 'payment' && p['metadata[joueur]'] === 'uuid-alice' && p.client_reference_id === 'uuid-alice'
    && p['payment_intent_data[metadata][produit]'] === 'pass');
  verif('retour fixé côté serveur avec ?achats=1', p.success_url === 'http://localhost:8080/index.html?achats=1&paiement=ok' && p.cancel_url.endsWith('paiement=annule'));
  verif('expiration 1 h (marge sur le minimum de 30 min)', +p.expires_at === Math.floor(horloge / 1000) + 3600);
  verif('noté en attente', c.db.t.paiements.get(session(c).id).etat === 'en_attente');
  verif('rien livré avant le webhook', !c.db.t.pass.has('uuid-alice'));
  const w = await envoyer(c, evenement('checkout.session.completed', paye(session(c), 499)));
  verif('webhook 200 livré', w.statut === 200 && w.resultat === 'livre', JSON.stringify(w));
  verif('pass = maintenant + 30 j', c.db.t.pass.get('uuid-alice') === horloge + 30 * JOUR);
  // un 2e pass s'ajoute au premier
  await creer(c, 'jeton-alice', { produit: 'pass' }); await envoyer(c, evenement('checkout.session.completed', paye(session(c), 499)));
  verif('2e pass : + 30 j de plus', c.db.t.pass.get('uuid-alice') === horloge + 60 * JOUR);
  await creer(c, 'jeton-bob', { produit: 'petite' }); await envoyer(c, evenement('checkout.session.completed', paye(session(c), 100)));
  await creer(c, 'jeton-bob', { produit: 'grosse' }); const g = await envoyer(c, evenement('checkout.session.completed', paye(session(c), 400)));
  verif('prix petite 100 / grosse 400', session(c, -2).params['line_items[0][price_data][unit_amount]'] === '100' && session(c).params['line_items[0][price_data][unit_amount]'] === '400');
  verif('boîtes de Bob : total 1 + 5', g.resultat === 'livre' && c.db.total('uuid-bob') === 6);
  verif('Bob n\'a pas de pass, Alice pas de boîte', !c.db.t.pass.has('uuid-bob') && c.db.total('uuid-alice') === 0);
  verif('relire le total ne change rien', c.db.total('uuid-bob') === 6 && c.db.total('uuid-bob') === 6);
  const inconnu = await creer(c, 'jeton-alice', { produit: 'mega' });
  verif('produit inconnu refusé', inconnu.statut === 400 && inconnu.erreur === 'produit_inconnu');
  const proto = await creer(c, 'jeton-alice', { produit: '__proto__' });
  verif('produit __proto__ refusé', proto.statut === 400);
  // moyen de paiement lent : 'unpaid' puis async_payment_succeeded
  await creer(c, 'jeton-bob', { produit: 'petite' });
  const lent = await envoyer(c, evenement('checkout.session.completed', paye(session(c), 100, { payment_status: 'unpaid' })));
  verif('paiement lent : attente, rien livré', lent.resultat === 'attente' && c.db.total('uuid-bob') === 6);
  const fini = await envoyer(c, evenement('checkout.session.async_payment_succeeded', paye(session(c), 100)));
  verif('paiement lent réussi : livré', fini.resultat === 'livre' && c.db.total('uuid-bob') === 7);
  // montant reçu différent du prix noté
  await creer(c, 'jeton-bob', { produit: 'grosse' });
  const faux = await envoyer(c, evenement('checkout.session.completed', paye(session(c), 1)));
  verif('mauvais montant : rien livré', faux.resultat === 'montant' && c.db.total('uuid-bob') === 7);
  const inc = await envoyer(c, evenement('checkout.session.completed', paye({ id: 'cs_test_pas_note' }, 499)));
  verif('session inconnue sans nos metadata (étrangère) : 200, rien', inc.statut === 200 && inc.resultat === 'inconnu');
});

await cas('2. Webhook reçu deux fois (même événement, puis autre événement du même paiement)', async () => {
  const c = nouveau();
  await creer(c, 'jeton-bob', { produit: 'grosse' });
  const corps = evenement('checkout.session.completed', paye(session(c), 400), 'evt_double');
  const a = await envoyer(c, corps), b = await envoyer(c, corps);
  verif('1er livré, 2e déjà', a.resultat === 'livre' && b.resultat === 'deja', `${a.resultat}/${b.resultat}`);
  const d = await envoyer(c, evenement('checkout.session.async_payment_succeeded', paye(session(c), 400)));
  verif('autre événement du même paiement : déjà', d.resultat === 'deja');
  verif('5 boîtes, pas 10 ni 15', c.db.total('uuid-bob') === 5);
  verif('événement noté une fois', c.db.t.evenements.get('evt_double')?.p_resultat === 'deja');
  await creer(c, 'jeton-alice', { produit: 'pass' });
  const p = evenement('checkout.session.completed', paye(session(c), 499));
  await envoyer(c, p); await envoyer(c, p); await envoyer(c, p);
  verif('pass reçu 3 fois : 30 j une fois', c.db.t.pass.get('uuid-alice') === horloge + 30 * JOUR);
  const [x, y] = await Promise.all([envoyer(c, evenement('checkout.session.completed', paye(session(c, 0), 400))), envoyer(c, evenement('checkout.session.completed', paye(session(c, 0), 400)))]);
  verif('deux envois en même temps : aucun ne relivre', x.resultat === 'deja' && y.resultat === 'deja');
});

await cas('3. Mauvaise signature', async () => {
  const c = nouveau();
  await creer(c, 'jeton-alice', { produit: 'pass' });
  const corps = evenement('checkout.session.completed', paye(session(c), 499));
  const essais = {
    'mauvais secret': await envoyer(c, corps, { secret: 'whsec_autre' }),
    'sans en-tête': await envoyer(c, corps, { entete: '' }),
    'en-tête bidon': await envoyer(c, corps, { entete: 't=abc,v1=00' }),
    'trop vieille (6 min)': await envoyer(c, corps, { decalage: -360 }),
    'v0 seulement': await envoyer(c, corps, { entete: `t=${Math.floor(horloge / 1000)},v0=${await A.signer(SECRET, Math.floor(horloge / 1000), corps)}` }),
  };
  for (const [n, r] of Object.entries(essais)) verif(`${n} : 400`, r.statut === 400 && r.erreur === 'signature', JSON.stringify(r));
  // corps modifié après signature (ex. montant changé) : la signature ne colle plus
  const ts = Math.floor(horloge / 1000), sig = await A.signer(SECRET, ts, corps);
  const r = await A.webhook(new Request('http://x', { method: 'POST', body: corps.replace('"amount_total":499', '"amount_total":498'), headers: { 'stripe-signature': `t=${ts},v1=${sig}` } }), { env, db: c.db, maintenant });
  verif('corps modifié : 400', r.status === 400);
  verif('rien livré, aucune écriture', !c.db.t.pass.has('uuid-alice') && c.db.appels.filter(x => x !== 'achat_noter').length === 0);
  const bonne = await envoyer(c, corps, { decalage: -200 });
  verif('bonne signature (3 min 20 de retard) : livré', bonne.resultat === 'livre');
  const sansSecret = await A.webhook(new Request('http://x', { method: 'POST', body: corps, headers: { 'stripe-signature': `t=${ts},v1=${sig}` } }), { env: () => '', db: c.db, maintenant });
  verif('serveur sans secret configuré : 400', sansSecret.status === 400);
});

await cas('4. Paiement abandonné (page fermée puis expirée, ou paiement lent refusé)', async () => {
  const c = nouveau();
  await creer(c, 'jeton-alice', { produit: 'pass' });
  verif('noté en attente', c.db.t.paiements.get(session(c).id).etat === 'en_attente');
  const e = await envoyer(c, evenement('checkout.session.expired', { id: session(c).id, payment_status: 'unpaid' }));
  verif('expirée : abandonné', e.resultat === 'abandonne');
  verif('rien livré', !c.db.t.pass.has('uuid-alice'));
  const tard = await envoyer(c, evenement('checkout.session.completed', paye(session(c), 499)));
  verif('argent reçu après abandon : livré quand même', tard.resultat === 'livre' && c.db.t.pass.get('uuid-alice') === horloge + 30 * JOUR);
  await creer(c, 'jeton-bob', { produit: 'grosse' });
  await envoyer(c, evenement('checkout.session.completed', paye(session(c), 400, { payment_status: 'unpaid' })));
  const ref = await envoyer(c, evenement('checkout.session.async_payment_failed', { id: session(c).id }));
  verif('paiement lent refusé : abandonné, 0 boîte', ref.resultat === 'abandonne' && c.db.total('uuid-bob') === 0);
});

await cas('5. Remboursement (pass raccourci, boîtes reprises) et contestation', async () => {
  const c = nouveau();
  await creer(c, 'jeton-alice', { produit: 'pass' }); const s1 = session(c); await envoyer(c, evenement('checkout.session.completed', paye(s1, 499)));
  await creer(c, 'jeton-alice', { produit: 'pass' }); await envoyer(c, evenement('checkout.session.completed', paye(session(c), 499)));
  horloge += 5 * JOUR;
  const r = await envoyer(c, evenement('charge.refunded', { id: 'ch_1', payment_intent: `pi_${s1.id}`, refunded: true, amount_refunded: 499, amount: 499 }));
  verif('remboursé : repris', r.resultat === 'repris');
  verif('2 pass, 1 remboursé : il reste 30 j depuis l\'achat', c.db.t.pass.get('uuid-alice') === horloge - 5 * JOUR + 30 * JOUR, String((c.db.t.pass.get('uuid-alice') - horloge) / JOUR));
  const r2 = await envoyer(c, evenement('charge.refunded', { id: 'ch_1', payment_intent: `pi_${s1.id}`, refunded: true }));
  verif('2e remboursement du même paiement : déjà', r2.resultat === 'deja');
  const r3 = await envoyer(c, evenement('charge.refunded', { id: 'ch_2', payment_intent: `pi_${session(c).id}`, refunded: true }));
  verif('dernier pass remboursé : fini maintenant', r3.resultat === 'repris' && c.db.t.pass.get('uuid-alice') === horloge);
  // boîtes : le total livré baisse au remboursement ; le jeu retire la différence de la sauvegarde
  await creer(c, 'jeton-bob', { produit: 'grosse' }); const g = session(c); await envoyer(c, evenement('checkout.session.completed', paye(g, 400)));
  await creer(c, 'jeton-bob', { produit: 'petite' }); const p = session(c); await envoyer(c, evenement('checkout.session.completed', paye(p, 100)));
  verif('total 6 boîtes', c.db.total('uuid-bob') === 6);
  await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${p.id}`, refunded: true }));
  verif('petite remboursée : total 5', c.db.total('uuid-bob') === 5);
  await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${g.id}`, refunded: true }));
  verif('grosse remboursée : total 0', c.db.total('uuid-bob') === 0);
  await creer(c, 'jeton-bob', { produit: 'grosse' }); const q = session(c); await envoyer(c, evenement('checkout.session.completed', paye(q, 400)));
  const part = await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${q.id}`, refunded: false, amount_refunded: 100 }));
  verif('remboursement partiel : rien repris', part.resultat === 'partiel' && c.db.total('uuid-bob') === 5);
  const lit = await envoyer(c, evenement('charge.dispute.created', { id: 'dp_1', charge: 'ch_9', payment_intent: `pi_${q.id}` }));
  verif('contestation : reprise', lit.resultat === 'repris' && c.db.total('uuid-bob') === 0 && c.db.t.paiements.get(q.id).etat === 'conteste');
  const apres = await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${q.id}`, refunded: true }));
  verif('remboursement après contestation : déjà', apres.resultat === 'deja');
  const sansP = await envoyer(c, evenement('charge.refunded', { payment_intent: 'pi_inconnu', refunded: true }));
  verif('remboursement d\'un paiement pas encore vu : noté pour plus tard', sansP.resultat === 'note_avant' && c.db.t.reprises.has('pi_inconnu'));
});

await cas('6. Joueur non connecté', async () => {
  const c = nouveau();
  const a = await creer(c, null, { produit: 'pass' });
  const b = await creer(c, 'jeton-perime', { produit: 'pass' });
  verif('sans jeton : 401', a.statut === 401 && a.erreur === 'non_connecte');
  verif('jeton invalide : 401', b.statut === 401);
  verif('aucune page Stripe créée, rien noté', c.st.sessions.length === 0 && c.db.t.paiements.size === 0);
  const get = await A.creerPaiement(new Request('http://x', { method: 'GET', headers: { authorization: 'Bearer jeton-alice' } }), { env, db: c.db, st: c.st, maintenant });
  verif('GET refusé', get.status === 405);
  const opt = await A.creerPaiement(new Request('http://x', { method: 'OPTIONS' }), { env, db: c.db, st: c.st, maintenant });
  verif('OPTIONS (navigateur) : 204 + CORS', opt.status === 204 && !!opt.headers.get('access-control-allow-origin'));
});

await cas('7. Appels HTTP réels construits correctement (faux fetch)', async () => {
  const vus = [];
  const f = async (url, o = {}) => { vus.push({ url, ...o }); return new Response(JSON.stringify(url.includes('/auth/') ? { id: 'uuid-x' } : url.includes('stripe') ? { id: 'cs_test_9', url: 'https://u' } : 'note'), { status: 200 }); };
  const envH = n => ({ ...ENV, STRIPE_API_URL: 'http://stripe.invalid' })[n] || '';
  const st = A.stripe(envH, f), db = A.base(envH, f);
  await st.creerSession({ mode: 'payment', 'line_items[0][price_data][product_data][name]': 'Petite boîte (1 pièce)' });
  verif('Stripe : POST /v1/checkout/sessions en formulaire', vus[0].url === 'http://stripe.invalid/v1/checkout/sessions' && vus[0].method === 'POST'
    && vus[0].headers['content-type'] === 'application/x-www-form-urlencoded' && vus[0].body.includes('line_items%5B0%5D%5Bprice_data%5D'));
  verif('Stripe : clé dans l\'en-tête, pas dans le corps', vus[0].headers.authorization === 'Bearer sk_test_factice' && !vus[0].body.includes('sk_test'));
  await db.rpc('achat_livrer', { p_session: 'cs' });
  verif('Base : POST /rest/v1/rpc/achat_livrer', vus[1].url === 'http://base.invalid/rest/v1/rpc/achat_livrer' && vus[1].headers.apikey === 'eyJ.factice');
  verif('Joueur lu par /auth/v1/user', (await db.joueur('tok')) === 'uuid-x' && vus[2].headers.authorization === 'Bearer tok');
  verif('nouvelle clé secrète prioritaire', A.cleBase(n => ({ SUPABASE_SECRET_KEYS: '{"default":"sb_secret_x"}', SUPABASE_SERVICE_ROLE_KEY: 'eyJ' })[n]) === 'sb_secret_x');
  const db2 = A.base(n => ({ SUPABASE_URL: 'http://b', SUPABASE_SECRET_KEYS: '{"default":"sb_secret_x"}' })[n], f);
  await db2.rpc('x', {});
  verif('nouvelle clé : pas d\'en-tête Bearer', vus.at(-1).headers.authorization === undefined && vus.at(-1).headers.apikey === 'sb_secret_x');
});

// ---------------------------------------------------------------- Corrections de la relecture du 26/12
await cas('8. (1) Boîtes : total cumulé, jamais remis à zéro ; la sauvegarde applique la différence', async () => {
  const c = nouveau();
  // même calcul que lireLivraisons (src/paiement.js) : écart = total serveur − total déjà compté
  const appliquer = (save, total) => { const e = total - (save.boitesPayees || 0); if (e) { save.boites = Math.max(0, save.boites + e); save.boitesPayees = total; } return e; };
  await creer(c, 'jeton-bob', { produit: 'grosse' }); await envoyer(c, evenement('checkout.session.completed', paye(session(c), 400)));
  const save = { boites: 2 };
  // réponse perdue : le jeu n'a rien enregistré, mais le serveur n'a rien remis à zéro
  verif('réponse perdue : le total reste 5 au serveur', c.db.total('uuid-bob') === 5);
  verif('lecture suivante : +5', appliquer(save, c.db.total('uuid-bob')) === 5 && save.boites === 7);
  verif('relire : rien de plus', appliquer(save, c.db.total('uuid-bob')) === 0 && save.boites === 7);
  const ancienne = { boites: 2 }; // ancienne sauvegarde (avant l'achat) rechargée sur un autre appareil
  verif('ancienne sauvegarde : rattrapée une fois', appliquer(ancienne, c.db.total('uuid-bob')) === 5 && appliquer(ancienne, c.db.total('uuid-bob')) === 0);
  await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${session(c).id}`, refunded: true }));
  verif('remboursé : −5 une fois', appliquer(save, c.db.total('uuid-bob')) === -5 && save.boites === 2 && appliquer(save, 0) === 0);
});

await cas('9. (2) Remboursement ou contestation reçus AVANT la livraison', async () => {
  const c = nouveau();
  await creer(c, 'jeton-alice', { produit: 'pass' }); const s = session(c);
  const r = await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${s.id}`, refunded: true }));
  verif('remboursement d\'abord : noté pour plus tard', r.statut === 200 && r.resultat === 'note_avant');
  const l = await envoyer(c, evenement('checkout.session.completed', paye(s, 499)));
  verif('livraison ensuite : rien livré', l.resultat === 'repris_avant' && !c.db.t.pass.has('uuid-alice') && c.db.t.paiements.get(s.id).etat === 'rembourse');
  verif('relivrer : déjà', (await envoyer(c, evenement('checkout.session.completed', paye(s, 499)))).resultat === 'deja');
  await creer(c, 'jeton-bob', { produit: 'grosse' }); const g = session(c);
  await envoyer(c, evenement('charge.dispute.created', { id: 'dp_2', payment_intent: `pi_${g.id}` }));
  const lg = await envoyer(c, evenement('checkout.session.completed', paye(g, 400)));
  verif('contestation d\'abord : 0 boîte, état conteste', lg.resultat === 'repris_avant' && c.db.total('uuid-bob') === 0 && c.db.t.paiements.get(g.id).etat === 'conteste');
});

await cas('10. (3) Paiement à nous mais session inconnue de la base', async () => {
  const c = nouveau();
  const nous = { id: 'cs_test_perdue', payment_status: 'paid', payment_intent: 'pi_perdue', amount_total: 100, currency: 'eur', metadata: { joueur: 'uuid-bob', produit: 'petite', accord_version: A.ACCORD_VERSION, accord_le: '2027-01-10T11:00:00.000Z' } };
  const r = await envoyer(c, evenement('checkout.session.completed', nous));
  verif('accord de Stripe gardé dans la base', c.db.t.paiements.get('cs_test_perdue').accord_le === '2027-01-10T11:00:00.000Z');
  const sansAcc = await envoyer(c, evenement('checkout.session.completed', { ...nous, id: 'cs_test_sans_accord', metadata: { joueur: 'uuid-bob', produit: 'petite' } }));
  verif('session sans accord : refusée (500, Stripe réessaie), rien livré', sansAcc.statut === 500 && c.db.total('uuid-bob') === 1, JSON.stringify(sansAcc));
  verif('reconstruit d\'après les metadata et livré', r.statut === 200 && r.resultat === 'livre' && c.db.total('uuid-bob') === 1);
  verif('prix pris chez nous (100), pas dans l\'événement', c.db.t.paiements.get('cs_test_perdue').centimes === 100);
  const triche = await envoyer(c, evenement('checkout.session.completed', { ...nous, id: 'cs_test_perdue2', amount_total: 1 }));
  verif('montant faux : rien livré', triche.resultat === 'montant' && c.db.total('uuid-bob') === 1);
  c.db.panne = 'achat_livrer';
  const p = await envoyer(c, evenement('checkout.session.completed', { ...nous, id: 'cs_test_perdue3', payment_intent: 'pi_3' }, 'evt_panne'));
  verif('base en panne : erreur 500 (Stripe renverra)', p.statut === 500 && p.erreur === 'traitement');
  verif('et une trace', /^erreur/.test(c.db.t.evenements.get('evt_panne')?.p_resultat || ''));
  c.db.panne = null;
  const rp = await envoyer(c, evenement('checkout.session.completed', { ...nous, id: 'cs_test_perdue3', payment_intent: 'pi_3' }, 'evt_panne'));
  verif('renvoi de Stripe : livré, trace mise à jour', rp.resultat === 'livre' && c.db.t.evenements.get('evt_panne').p_resultat === 'livre');
  const etr = await envoyer(c, evenement('checkout.session.completed', { ...nous, id: 'cs_autre', metadata: { commande: '42' } }));
  const etr2 = await envoyer(c, evenement('checkout.session.completed', { ...nous, id: 'cs_autre2', metadata: { joueur: 'x', produit: 'toString' } }));
  verif('événement étranger : 200, rien', etr.statut === 200 && etr.resultat === 'inconnu' && etr2.statut === 200 && etr2.resultat === 'inconnu');
  verif('rien noté pour un étranger', !c.db.t.paiements.has('cs_autre') && !c.db.t.paiements.has('cs_autre2'));
});

await cas('11. (5) Compte supprimé : la preuve du paiement reste, rien ne plante', async () => {
  const c = nouveau();
  await creer(c, 'jeton-alice', { produit: 'pass' }); const a = session(c); await envoyer(c, evenement('checkout.session.completed', paye(a, 499)));
  await creer(c, 'jeton-alice', { produit: 'grosse' }); const b = session(c); // payé seulement après la suppression
  c.db.supprimerCompte('uuid-alice');
  verif('paiement gardé, sans joueur', c.db.t.paiements.get(a.id)?.etat === 'livre' && c.db.t.paiements.get(a.id).joueur === null);
  const l = await envoyer(c, evenement('checkout.session.completed', paye(b, 400)));
  verif('paiement reçu après suppression : 200, noté livré sans joueur', l.statut === 200 && l.resultat === 'sans_joueur' && c.db.t.paiements.get(b.id).etat === 'livre');
  const r = await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${a.id}`, refunded: true }));
  verif('remboursement après suppression : repris, 200', r.statut === 200 && r.resultat === 'repris');
  const m = await envoyer(c, evenement('checkout.session.completed', { id: 'cs_test_fantome', payment_status: 'paid', payment_intent: 'pi_f', amount_total: 100, currency: 'eur', metadata: { joueur: 'uuid-alice', produit: 'petite', accord_version: A.ACCORD_VERSION, accord_le: '2027-01-10T11:00:00.000Z' } }));
  verif('reconstruit pour un compte supprimé : sans joueur, 200', m.statut === 200 && m.resultat === 'sans_joueur');
});

await cas('12. (6) Verrou du mode réel', async () => {
  const avec = extra => n => ({ ...ENV, ...extra })[n] || '';
  for (const cle of ['sk_live_x', 'rk_live_x', 'pk_test_x', '', 'sk_test']) {
    const c = { ...nouveau(), env: avec({ STRIPE_SECRET_KEY: cle }) };
    const r = await creer(c, 'jeton-alice', { produit: 'pass' });
    verif(`clé « ${cle.slice(0, 7) || 'vide'} » refusée`, r.statut === 500 && r.erreur === 'mode_reel_interdit' && c.st.sessions.length === 0, JSON.stringify(r));
  }
  const rk = { ...nouveau(), env: avec({ STRIPE_SECRET_KEY: 'rk_test_x' }) };
  verif('clé restreinte de test acceptée', (await creer(rk, 'jeton-alice', { produit: 'pass' })).statut === 200);
  for (const v of ['OUI', 'true', '1', 'oui ']) {
    const c = { ...nouveau(), env: avec({ STRIPE_SECRET_KEY: 'sk_live_x', PAIEMENT_MODE_REEL: v }) };
    verif(`PAIEMENT_MODE_REEL « ${v} » ne déverrouille pas`, (await creer(c, 'jeton-alice', { produit: 'pass' })).statut === 500);
  }
  const ouvert = { ...nouveau(), env: avec({ STRIPE_SECRET_KEY: 'sk_live_x', PAIEMENT_MODE_REEL: 'oui' }) };
  verif('PAIEMENT_MODE_REEL = oui : clé réelle acceptée', (await creer(ouvert, 'jeton-alice', { produit: 'pass' })).statut === 200);
  const c = nouveau();
  await creer(c, 'jeton-alice', { produit: 'pass' });
  const vrai = await envoyer(c, JSON.stringify({ id: 'evt_live', type: 'checkout.session.completed', livemode: true, data: { object: paye(session(c), 499) } }));
  verif('événement livemode refusé : 400, rien livré', vrai.statut === 400 && vrai.erreur === 'mode_reel_interdit' && !c.db.t.pass.has('uuid-alice'));
  verif('et tracé', c.db.t.evenements.get('evt_live')?.p_resultat === 'mode_reel_refuse');
  const test = await envoyer(c, JSON.stringify({ id: 'evt_t', type: 'checkout.session.completed', livemode: false, data: { object: paye(session(c), 499) } }));
  verif('livemode false : livré', test.resultat === 'livre');
  await creer(ouvert, 'jeton-alice', { produit: 'pass' });
  const ok2 = await envoyer(ouvert, JSON.stringify({ id: 'evt_l2', type: 'checkout.session.completed', livemode: true, data: { object: paye(session(ouvert), 499) } }));
  verif('livemode avec PAIEMENT_MODE_REEL = oui : livré', ok2.resultat === 'livre');
});

await cas('13. Accord « achat définitif » (26/12) : obligatoire, gardé, montré sur la page Stripe', async () => {
  verif('même version de texte dans le jeu et le serveur', VERSION_JEU === A.ACCORD_VERSION, VERSION_JEU + ' / ' + A.ACCORD_VERSION);
  for (const [nom, accord] of [['absent', undefined], ['null', null], ['case non cochée', { immediat: true, renonce: false, version: A.ACCORD_VERSION }],
    ['« oui » en texte', { immediat: 'true', renonce: 'true', version: A.ACCORD_VERSION }], ['ancienne version', { immediat: true, renonce: true, version: '2020-01-01' }]]) {
    const c = nouveau(); const r = await creer(c, 'jeton-alice', { produit: 'pass', accord });
    verif(`accord ${nom} : 400 accord_manquant, ni page Stripe ni ligne`, r.statut === 400 && r.erreur === 'accord_manquant' && c.st.sessions.length === 0 && c.db.t.paiements.size === 0, JSON.stringify(r));
  }
  const c = nouveau(); const r = await creer(c, 'jeton-alice', { produit: 'grosse' }); const p = session(c).params, l = c.db.t.paiements.get(session(c).id);
  verif('accord valide : page créée', r.statut === 200);
  verif('date et version gardées avec le paiement (date du serveur)', l.accord_version === A.ACCORD_VERSION && l.accord_le === new Date(horloge).toISOString(), JSON.stringify(l));
  verif('date et version aussi dans les metadata Stripe', p['metadata[accord_version]'] === A.ACCORD_VERSION && p['metadata[accord_le]'] === l.accord_le
    && p['payment_intent_data[metadata][accord_version]'] === A.ACCORD_VERSION);
  verif('texte à côté du bouton Payer de Stripe (≤ 1200 car.)', p['custom_text[submit][message]'] === A.ACCORD.fr.rappel && A.ACCORD.fr.rappel.length <= 1200
    && /remboursement/.test(p['custom_text[submit][message]']) && /rétractation/.test(p['custom_text[submit][message]']));
  verif('texte aussi dans la description du paiement', p['payment_intent_data[description]'].includes(A.ACCORD.fr.rappel));
  verif('page Stripe en français', p.locale === 'fr');
  verif('sans PAIEMENT_FACTURE : pas de facture (payante chez Stripe)', !Object.keys(p).some(k => k.startsWith('invoice_creation')));
  const e = nouveau(); await creer(e, 'jeton-alice', { produit: 'pass', langue: 'en' }); const pe = session(e).params;
  verif('joueur anglais : page et texte en anglais', pe.locale === 'en' && pe['custom_text[submit][message]'] === A.ACCORD.en.rappel && /refund/.test(A.ACCORD.en.rappel));
  const x = nouveau(); await creer(x, 'jeton-alice', { produit: 'pass', langue: 'xx' });
  verif('langue inconnue : français', session(x).params.locale === 'fr');
  const fct = { ...nouveau(), env: n => ({ ...ENV, PAIEMENT_FACTURE: 'oui' })[n] || '' }; await creer(fct, 'jeton-alice', { produit: 'pass' }); const pf = session(fct).params;
  verif('PAIEMENT_FACTURE = oui : facture envoyée par e-mail avec le texte en pied', pf['invoice_creation[enabled]'] === 'true' && pf['invoice_creation[invoice_data][footer]'] === A.ACCORD.fr.rappel);
  verif('le jeu ne peut pas changer le prix avec l\'accord', p['line_items[0][price_data][unit_amount]'] === 400 || p['line_items[0][price_data][unit_amount]'] === '400', p['line_items[0][price_data][unit_amount]']);
});

await cas('14. Belgique : pas de boîtes payantes, le pass reste vendable ; page Stripe : carte seulement (26/12)', async () => {
  const avec = async (corps, entetes = {}, envPlus = {}) => { const c = { ...nouveau(), env: n => ({ ...ENV, ...envPlus })[n] || '' };
    const r = await A.creerPaiement(new Request('http://x/paiement-creer', { method: 'POST', body: JSON.stringify({ accord: ACCORD_OK, ...corps }),
      headers: { authorization: 'Bearer jeton-alice', ...entetes } }), { env: c.env, db: c.db, st: c.st, maintenant });
    return { c, statut: r.status, ...(await r.json()) }; };
  for (const produit of ['petite', 'grosse']) {
    const r = await avec({ produit, fuseau: 'Europe/Brussels' });
    verif(`fuseau Bruxelles, ${produit} : 403 pays_interdit, ni page Stripe ni ligne`, r.statut === 403 && r.erreur === 'pays_interdit' && r.c.st.sessions.length === 0 && r.c.db.t.paiements.size === 0, JSON.stringify({ s: r.statut, e: r.erreur }));
  }
  const rp = await avec({ produit: 'pass', fuseau: 'Europe/Brussels' });
  verif('fuseau Bruxelles, pass : vendu (200)', rp.statut === 200 && rp.c.st.sessions.length === 1);
  const rf = await avec({ produit: 'grosse', fuseau: 'Europe/Paris' });
  verif('fuseau Paris, grosse boîte : vendue', rf.statut === 200);
  const rs = await avec({ produit: 'petite' });
  verif('sans fuseau ni en-tête : vendue (aucun pays inventé)', rs.statut === 200);
  const rh = await avec({ produit: 'petite' }, { 'x-pays-test': 'be' }, { PAYS_ENTETE: 'x-pays-test' });
  verif('en-tête de pays nommé par PAYS_ENTETE = BE : 403', rh.statut === 403 && rh.erreur === 'pays_interdit');
  const rh2 = await avec({ produit: 'petite' }, { 'x-pays-test': 'BE' });
  verif('même en-tête sans PAYS_ENTETE : ignoré (vendue)', rh2.statut === 200);
  const rh3 = await avec({ produit: 'pass' }, { 'x-pays-test': 'BE' }, { PAYS_ENTETE: 'x-pays-test' });
  verif('en-tête BE, pass : vendu', rh3.statut === 200);
  const rfr = await avec({ produit: 'grosse' }, { 'x-pays-test': 'FR' }, { PAYS_ENTETE: 'x-pays-test' });
  verif('en-tête FR, grosse boîte : vendue', rfr.statut === 200);
  for (const produit of ['pass', 'petite', 'grosse']) {
    const r = await avec({ produit }); const p = r.c.st.sessions[0].params;
    const types = Object.keys(p).filter(k => /payment_method_types/.test(k));
    verif(`${produit} : carte seulement (allowed_payment_method_types = [card])`, p['allowed_payment_method_types[0]'] === 'card' && types.length === 1, types.join(','));
    verif(`${produit} : ni automatic_payment_methods ni payment_method_configuration`, !Object.keys(p).some(k => /automatic_payment_methods|payment_method_configuration|payment_method_options/.test(k)));
  }
});

await cas('15. Version d\'API Stripe fixée (26/12) : en-tête Stripe-Version sur chaque appel', async () => {
  const vus = []; const f = async (url, o) => { vus.push({ url, o }); return new Response(JSON.stringify({ id: 'cs_x', url: 'https://x' }), { status: 200 }); };
  await A.stripe(n => ({ STRIPE_SECRET_KEY: 'sk_test_x' })[n] || '', f).creerSession({ mode: 'payment', 'allowed_payment_method_types[0]': 'card' });
  verif('un seul appel à Stripe', vus.length === 1);
  verif('Stripe-Version = 2026-12-16.endive', vus[0]?.o?.headers?.['stripe-version'] === '2026-12-16.endive', JSON.stringify(vus[0]?.o?.headers));
  verif('constante exportée', A.STRIPE_VERSION === '2026-12-16.endive');
  verif('appel vers /v1/checkout/sessions', String(vus[0]?.url).endsWith('/v1/checkout/sessions'));
});

console.log(`\n${ok} contrôles ok, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
