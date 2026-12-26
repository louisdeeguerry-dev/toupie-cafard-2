// Test local des paiements (26/12/2026) : faux Stripe + fausse base en mémoire, AUCUN appel réseau, aucune vraie clé.
// Lancement : node outils/paiement-test.mjs
// Contrôle supabase/functions/_partage/achats.js (la logique des deux fonctions serveur). La fausse base reproduit les règles de
// docs/supabase/achats.sql, mais ce n'est PAS le SQL lui-même (pour le SQL : Postgres embarqué, à faire).
import * as A from '../supabase/functions/_partage/achats.js';

const SECRET = 'whsec_essai_local_pas_une_vraie_cle', JOUR = 86400000;
let horloge = Date.parse('2027-01-10T12:00:00Z');
const maintenant = () => horloge;
const ENV = { STRIPE_WEBHOOK_SECRET: SECRET, STRIPE_SECRET_KEY: 'sk_test_factice', PAIEMENT_RETOUR_URL: 'http://localhost:8080/index.html',
  SUPABASE_URL: 'http://base.invalid', SUPABASE_SERVICE_ROLE_KEY: 'eyJ.factice' };
const env = n => ENV[n] || '';

// ---------------------------------------------------------------- Fausse base (mêmes règles que achats.sql)
function fausseBase() {
  const t = { paiements: new Map(), pass: new Map(), boites: new Map(), evenements: new Map() };
  const JOUEURS = { 'jeton-alice': 'uuid-alice', 'jeton-bob': 'uuid-bob' };
  const B = j => t.boites.get(j) || { a_recuperer: 0, a_reprendre: 0 };
  const fn = {
    achat_noter({ p_session, p_joueur, p_produit, p_centimes, p_jours, p_boites }) {
      if (!['pass', 'petite', 'grosse'].includes(p_produit) || !(p_centimes > 0)) throw new Error('contrainte');
      if (!t.paiements.has(p_session)) t.paiements.set(p_session, { session: p_session, joueur: p_joueur, produit: p_produit, centimes: p_centimes,
        jours: p_jours, boites: p_boites, etat: 'en_attente', intent: null });
      return 'note';
    },
    achat_livrer({ p_session, p_intent, p_centimes, p_devise }) {
      const v = t.paiements.get(p_session); if (!v) return 'inconnu';
      if (v.etat !== 'en_attente') return 'deja';
      if (p_centimes !== v.centimes || String(p_devise).toLowerCase() !== 'eur') { v.etat = 'montant_faux'; v.intent = p_intent; return 'montant'; }
      v.etat = 'livre'; v.intent = p_intent;
      if (v.jours > 0) t.pass.set(v.joueur, Math.max(t.pass.get(v.joueur) || 0, horloge) + v.jours * JOUR);
      if (v.boites > 0) { const b = B(v.joueur); b.a_recuperer += v.boites; t.boites.set(v.joueur, b); }
      return 'livre';
    },
    achat_abandonner({ p_session }) {
      const v = t.paiements.get(p_session); if (!v) return 'inconnu';
      if (v.etat !== 'en_attente') return 'deja'; v.etat = 'abandonne'; return 'abandonne';
    },
    achat_rembourser({ p_intent, p_raison }) {
      const v = [...t.paiements.values()].find(x => x.intent && x.intent === p_intent); if (!v) return 'inconnu';
      if (['rembourse', 'conteste'].includes(v.etat)) return 'deja';
      if (v.etat !== 'livre') return 'pas_livre';
      v.etat = p_raison;
      if (v.jours > 0 && t.pass.has(v.joueur)) t.pass.set(v.joueur, Math.max(horloge, t.pass.get(v.joueur) - v.jours * JOUR));
      if (v.boites > 0) { const b = B(v.joueur), pris = Math.min(b.a_recuperer, v.boites); b.a_recuperer -= pris; b.a_reprendre += v.boites - pris; t.boites.set(v.joueur, b); }
      return 'repris';
    },
    achat_evenement({ p_id, p_type, p_resultat }) { if (t.evenements.has(p_id)) return false; t.evenements.set(p_id, { p_type, p_resultat }); return true; },
  };
  return {
    t, appels: [],
    async rpc(nom, args) { this.appels.push(nom); return fn[nom](args); },
    async joueur(jeton) { return JOUEURS[jeton] || null; },
    // côté joueur : recuperer_mes_boites()
    recuperer(j) { const b = B(j); t.boites.set(j, { a_recuperer: 0, a_reprendre: 0 }); return { ajout: b.a_recuperer, retrait: b.a_reprendre }; },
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
  const r = await A.webhook(new Request('http://x/paiement-webhook', { method: 'POST', body: corps, headers: { 'stripe-signature': sig } }), { env, db: ctx.db, maintenant });
  return { statut: r.status, ...(await r.json()) };
}
async function creer(ctx, jeton, corps) {
  const r = await A.creerPaiement(new Request('http://x/paiement-creer', { method: 'POST', body: JSON.stringify(corps),
    headers: jeton ? { authorization: `Bearer ${jeton}` } : {} }), { env, db: ctx.db, st: ctx.st, maintenant });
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
  verif('expiration 30 min', +p.expires_at === Math.floor(horloge / 1000) + 1800);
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
  verif('boîtes de Bob : 1 + 5 à récupérer', g.resultat === 'livre' && c.db.t.boites.get('uuid-bob').a_recuperer === 6);
  verif('Bob n\'a pas de pass, Alice pas de boîte', !c.db.t.pass.has('uuid-bob') && !c.db.t.boites.has('uuid-alice'));
  const rec = c.db.recuperer('uuid-bob');
  verif('récupération une seule fois', rec.ajout === 6 && c.db.recuperer('uuid-bob').ajout === 0);
  const inconnu = await creer(c, 'jeton-alice', { produit: 'mega' });
  verif('produit inconnu refusé', inconnu.statut === 400 && inconnu.erreur === 'produit_inconnu');
  const proto = await creer(c, 'jeton-alice', { produit: '__proto__' });
  verif('produit __proto__ refusé', proto.statut === 400);
  // moyen de paiement lent : 'unpaid' puis async_payment_succeeded
  await creer(c, 'jeton-bob', { produit: 'petite' });
  const lent = await envoyer(c, evenement('checkout.session.completed', paye(session(c), 100, { payment_status: 'unpaid' })));
  verif('paiement lent : attente, rien livré', lent.resultat === 'attente' && c.db.t.boites.get('uuid-bob').a_recuperer === 0);
  const fini = await envoyer(c, evenement('checkout.session.async_payment_succeeded', paye(session(c), 100)));
  verif('paiement lent réussi : livré', fini.resultat === 'livre' && c.db.t.boites.get('uuid-bob').a_recuperer === 1);
  // montant reçu différent du prix noté
  await creer(c, 'jeton-bob', { produit: 'grosse' });
  const faux = await envoyer(c, evenement('checkout.session.completed', paye(session(c), 1)));
  verif('mauvais montant : rien livré', faux.resultat === 'montant' && c.db.t.boites.get('uuid-bob').a_recuperer === 1);
  const inc = await envoyer(c, evenement('checkout.session.completed', paye({ id: 'cs_test_pas_note' }, 499)));
  verif('session inconnue (pas créée par nous) : rien', inc.resultat === 'inconnu');
});

await cas('2. Webhook reçu deux fois (même événement, puis autre événement du même paiement)', async () => {
  const c = nouveau();
  await creer(c, 'jeton-bob', { produit: 'grosse' });
  const corps = evenement('checkout.session.completed', paye(session(c), 400), 'evt_double');
  const a = await envoyer(c, corps), b = await envoyer(c, corps);
  verif('1er livré, 2e déjà', a.resultat === 'livre' && b.resultat === 'deja', `${a.resultat}/${b.resultat}`);
  const d = await envoyer(c, evenement('checkout.session.async_payment_succeeded', paye(session(c), 400)));
  verif('autre événement du même paiement : déjà', d.resultat === 'deja');
  verif('5 boîtes, pas 10 ni 15', c.db.t.boites.get('uuid-bob').a_recuperer === 5);
  verif('événement noté une fois', [...c.db.t.evenements.keys()].filter(k => k === 'evt_double').length === 1);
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
  verif('paiement après abandon : rien livré', tard.resultat === 'deja' && !c.db.t.pass.has('uuid-alice'));
  await creer(c, 'jeton-bob', { produit: 'grosse' });
  await envoyer(c, evenement('checkout.session.completed', paye(session(c), 400, { payment_status: 'unpaid' })));
  const ref = await envoyer(c, evenement('checkout.session.async_payment_failed', { id: session(c).id }));
  verif('paiement lent refusé : abandonné, 0 boîte', ref.resultat === 'abandonne' && !c.db.t.boites.has('uuid-bob'));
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
  // boîtes : une pas encore récupérée (annulée), une déjà dans la sauvegarde (à retirer)
  await creer(c, 'jeton-bob', { produit: 'grosse' }); const g = session(c); await envoyer(c, evenement('checkout.session.completed', paye(g, 400)));
  verif('5 boîtes récupérées par le jeu', c.db.recuperer('uuid-bob').ajout === 5);
  await creer(c, 'jeton-bob', { produit: 'petite' }); const p = session(c); await envoyer(c, evenement('checkout.session.completed', paye(p, 100)));
  await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${p.id}`, refunded: true }));
  verif('petite pas encore récupérée : annulée', c.db.t.boites.get('uuid-bob').a_recuperer === 0 && c.db.t.boites.get('uuid-bob').a_reprendre === 0);
  await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${g.id}`, refunded: true }));
  const rec = c.db.recuperer('uuid-bob');
  verif('grosse déjà récupérée : 5 à retirer de la sauvegarde', rec.ajout === 0 && rec.retrait === 5, JSON.stringify(rec));
  await creer(c, 'jeton-bob', { produit: 'grosse' }); const q = session(c); await envoyer(c, evenement('checkout.session.completed', paye(q, 400)));
  const part = await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${q.id}`, refunded: false, amount_refunded: 100 }));
  verif('remboursement partiel : rien repris', part.resultat === 'partiel' && c.db.t.boites.get('uuid-bob').a_recuperer === 5);
  const lit = await envoyer(c, evenement('charge.dispute.created', { id: 'dp_1', charge: 'ch_9', payment_intent: `pi_${q.id}` }));
  verif('contestation : reprise', lit.resultat === 'repris' && c.db.t.boites.get('uuid-bob').a_recuperer === 0 && c.db.t.paiements.get(q.id).etat === 'conteste');
  const apres = await envoyer(c, evenement('charge.refunded', { payment_intent: `pi_${q.id}`, refunded: true }));
  verif('remboursement après contestation : déjà', apres.resultat === 'deja');
  const sansP = await envoyer(c, evenement('charge.refunded', { payment_intent: 'pi_inconnu', refunded: true }));
  verif('remboursement d\'un paiement inconnu : rien', sansP.resultat === 'inconnu');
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

console.log(`\n${ok} contrôles ok, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
