// Essai local du marché noir (27/12/2026) : les deux fonctions serveur (supabase/functions/_partage/achats.js) avec un faux
// Stripe, et la VRAIE base SQL (docs/supabase/*.sql) dans PGlite derrière un faux PostgREST qui répond comme le vrai
// (fonction scalaire → valeur JSON, jsonb → objet, void → 204, erreur SQL → 400 {message}, fonction absente → 404 PGRST202).
// Puis la livraison côté jeu (src/marcheLivraison.js). AUCUN appel réseau, aucune vraie clé, rien sur la vraie base ni chez Stripe.
// Lancement : node outils/marche-noir-test.mjs D:/Outils/pglite   (ou variable PGLITE_DIR)
import { readFileSync } from 'node:fs';
import { createRequire, register } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as A from '../supabase/functions/_partage/achats.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..'), sql = n => readFileSync(join(racine, 'docs', 'supabase', n), 'utf8');
// version de l'accord du jeu, lue dans le texte de src/paiement.js (le module tire tout le jeu)
const VERSION_JEU = readFileSync(join(racine, 'src', 'paiement.js'), 'utf8').match(/export const ACCORD_VERSION = '([^']+)'/)[1];
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);

let ok = 0, ko = 0;
const verif = (nom, cond, detail = '') => { if (cond) ok++; else { ko++; console.log('  ÉCHEC :', nom, detail); } };

// ---------------------------------------------------------------- Base : schema + achats + accord + marché, dans PGlite
const pg = new PGlite();
const ALICE = '22222222-2222-2222-2222-222222222222', BOB = '33333333-3333-3333-3333-333333333333', CHLOE = '44444444-4444-4444-4444-444444444444';
await pg.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated, service_role;
insert into auth.users (id) values ('${ALICE}'), ('${BOB}'), ('${CHLOE}');`);
for (const f of ['schema.sql', 'achats.sql', 'achats-accord.sql', 'marche-noir.sql']) await pg.exec(sql(f));

// ---------------------------------------------------------------- Faux PostgREST (rôle service_role, comme la clé secrète)
const JETONS = { 'Bearer eyJ-bon': ALICE, 'Bearer eyJ-bob': BOB, 'Bearer eyJ-chloe': CHLOE };
let panne = null, horlogeSql = null; const appels = [];
async function fauxPostgrest(url, o = {}) {
  const u = new URL(url);
  if (u.pathname === '/auth/v1/user') { const id = JETONS[o.headers?.authorization]; return id ? Response.json({ id }) : new Response('{}', { status: 401 }); }
  const nom = u.pathname.replace('/rest/v1/rpc/', ''), args = JSON.parse(o.body || '{}');
  appels.push(nom);
  if (panne?.(nom)) return new Response('{"code":"PGRST202","message":"Could not find the function"}', { status: 404 });
  const [{ retour } = {}] = (await pg.query("select prorettype::regtype::text retour from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [nom])).rows;
  if (!retour) return new Response('{"code":"PGRST202","message":"Could not find the function"}', { status: 404 });
  const noms = Object.keys(args), vals = noms.map(n => args[n]), liste = noms.map((n, i) => `${n} => $${i + 1}`).join(', ');
  try {
    await pg.exec('set role service_role');
    const v = (await pg.query(`select public.${nom}(${liste}) as r`, vals)).rows[0].r;
    return retour === 'void' ? new Response(null, { status: 204 }) : Response.json(v instanceof Date ? v.toISOString() : v);
  } catch (e) { return new Response(JSON.stringify({ message: e.message }), { status: 400 }); }
  finally { await pg.exec('reset role'); }
}
const ENV = { STRIPE_WEBHOOK_SECRET: 'whsec_essai_local_pas_une_vraie_cle', STRIPE_SECRET_KEY: 'sk_test_factice',
  PAIEMENT_RETOUR_URL: 'http://localhost:8080/index.html', SUPABASE_URL: 'http://base.invalid', SUPABASE_SERVICE_ROLE_KEY: 'eyJ.factice' };
const env = n => ENV[n] || '';
const db = A.base(env, fauxPostgrest);

// ---------------------------------------------------------------- Faux Stripe (sessions open / complete / expired)
const sessions = new Map(); let nSession = 0;
const fauxStripeFetch = async (url, o) => {
  const u = new URL(url), m = u.pathname.match(/^\/v1\/checkout\/sessions(?:\/([^/]+)\/expire)?$/);
  if (!m) return Response.json({ error: { message: 'inconnu' } }, { status: 404 });
  if (!m[1]) {
    const p = Object.fromEntries(new URLSearchParams(o.body)), id = `cs_test_${++nSession}`;
    sessions.set(id, { id, etat: 'open', p }); return Response.json({ id, url: `https://checkout.stripe.invalid/${id}`, status: 'open' });
  }
  const s = sessions.get(decodeURIComponent(m[1]));
  if (!s) return Response.json({ error: { message: 'No such checkout.session' } }, { status: 404 });
  if (s.etat !== 'open') return Response.json({ error: { message: 'Only Checkout Sessions with a status in [open] can be expired.' } }, { status: 400 });
  s.etat = 'expired'; return Response.json({ id: s.id, status: 'expired' });
};
const st = A.stripe(n => ({ ...ENV, STRIPE_API_URL: 'http://stripe.invalid' })[n] || '', fauxStripeFetch);

// ---------------------------------------------------------------- Appels
let horloge = Date.now(); // l'heure réelle : mes_achats().marche_jour compare au jour de Paris de now()
const maintenant = () => horloge;
const ACCORD = { immediat: true, renonce: true, version: VERSION_JEU };
async function creer(corps, jeton = 'Bearer eyJ-bon') {
  const r = await A.creerPaiement(new Request('https://x/functions/v1/paiement-creer', { method: 'POST', headers: { authorization: jeton,
    'content-type': 'application/json' }, body: JSON.stringify({ accord: ACCORD, langue: 'fr', ...corps }) }), { env, db, st, maintenant });
  const j = await r.json(), id = j.url ? j.url.split('/').pop() : null;
  return { statut: r.status, j, id, s: id ? sessions.get(id) : null };
}
let nEv = 0;
async function evenement(type, objet) {
  const corps = JSON.stringify({ id: `evt_${++nEv}`, type, livemode: false, data: { object: objet } }), t = Math.floor(horloge / 1000);
  const r = await A.webhook(new Request('https://x/functions/v1/paiement-webhook', { method: 'POST',
    headers: { 'stripe-signature': `t=${t},v1=${await A.signer(ENV.STRIPE_WEBHOOK_SECRET, t, corps)}` }, body: corps }), { env, db, maintenant });
  return { statut: r.status, ...(await r.json()) };
}
// Ce que Stripe envoie une fois la page payée : le montant affiché sur SA page (celui de la session), et les metadata.
const paye = s => { s.etat = 'complete'; const md = {}; for (const [k, v] of Object.entries(s.p)) { const m = k.match(/^metadata\[(.+)\]$/); if (m) md[m[1]] = v; }
  return evenement('checkout.session.completed', { id: s.id, payment_status: 'paid', payment_intent: 'pi_' + s.id,
    amount_total: +s.p['line_items[0][price_data][unit_amount]'], currency: s.p['line_items[0][price_data][currency]'], metadata: md }); };
const etalA = async t => (await fauxPostgrest('http://base.invalid/rest/v1/rpc/marche_etal_a', { body: JSON.stringify({ p_moment: new Date(t).toISOString() }) })).json();
async function mesAchats(joueur) {
  await pg.exec(`select set_config('request.jwt.claim.sub', '${joueur}', false); set role authenticated;`);
  try { return (await pg.query('select public.mes_achats() r')).rows[0].r; } finally { await pg.exec('reset role'); }
}
const ligne = async s => (await pg.query('select * from public.paiements where session = $1', [s])).rows[0];
const PRIX = { commune: 70, rare: 110, epique: 160, legendaire: 240 };

// ================================================================ 1. Étal du jour, le même pour tous
const etal = await etalA(horloge), jour = etal.jour, [p0, p1, p2, p3] = etal.pieces;
verif('étal : 4 pièces', etal.pieces.length === 4);
verif('étal : prix de la table serveur', etal.pieces.every(p => p.centimes === PRIX[p.rarete]), JSON.stringify(etal.pieces));
const heureParis = t => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
verif('étal : fin = minuit suivant à Paris', /00:00$/.test(heureParis(new Date(etal.fin))) && Date.parse(etal.fin) > horloge && Date.parse(etal.fin) - horloge <= 25 * 3600e3, etal.fin + ' ' + heureParis(new Date(etal.fin)));
const duJeu = await (await fauxPostgrest('http://base.invalid/rest/v1/rpc/marche_du_jour', { body: '{}' })).json();
verif('marche_du_jour (côté jeu) rend un étal de 4 pièces', duJeu.pieces?.length === 4);
const a1 = await creer({ produit: 'marche', piece: p0.piece }), b1 = await creer({ produit: 'marche', piece: p0.piece }, 'Bearer eyJ-bob');
verif('Alice et Bob achètent la même pièce du même étal', a1.statut === 200 && b1.statut === 200, JSON.stringify([a1.j, b1.j]));
verif('page Stripe : prix du serveur', +a1.s.p['line_items[0][price_data][unit_amount]'] === p0.centimes);
verif('page Stripe : metadata pièce + jour', a1.s.p['metadata[piece]'] === p0.piece && a1.s.p['metadata[jour]'] === jour && a1.s.p['metadata[produit]'] === 'marche');
verif('page Stripe : nom avec la pièce et la rareté', /^Marché noir : .+ \((commune|rare|épique|légendaire)\)$/.test(a1.s.p['line_items[0][price_data][product_data][name]']), a1.s.p['line_items[0][price_data][product_data][name]']);
verif('page Stripe : carte seulement, 1 h, rappel de l\'accord', a1.s.p['allowed_payment_method_types[0]'] === 'card'
  && +a1.s.p.expires_at === Math.floor(horloge / 1000) + 3600 && !!a1.s.p['custom_text[submit][message]']);
verif('noté en attente avant Stripe', (await ligne(a1.id))?.etat === 'en_attente' && (await ligne(a1.id))?.centimes === p0.centimes);

// ================================================================ 2. Tricheur : prix, pièce, produit
const t1 = await creer({ produit: 'marche', piece: p1.piece, centimes: 1, prix: 1, montant: 1, jour: '2020-01-01', rarete: 'commune' });
verif('tricheur : prix et jour envoyés ignorés', t1.statut === 200 && +t1.s.p['line_items[0][price_data][unit_amount]'] === p1.centimes && t1.s.p['metadata[jour]'] === jour);
const montantFaux = await evenement('checkout.session.completed', { id: t1.id, payment_status: 'paid', payment_intent: 'pi_t1', amount_total: 1, currency: 'eur',
  metadata: { joueur: ALICE, produit: 'marche', piece: p1.piece, jour } });
verif('tricheur : montant payé différent → rien de livré', montantFaux.resultat === 'montant' && (await ligne(t1.id)).etat === 'montant_faux', JSON.stringify(montantFaux));
const absente = (await pg.query("select id from public.marche_pieces where actif and id <> all($1)", [etal.pieces.map(p => p.piece)])).rows[0].id;
verif('pièce absente de l\'étal → 409 marche_absente', (await creer({ produit: 'marche', piece: absente })).j.erreur === 'marche_absente');
verif('pièce mal formée → 400', (await creer({ produit: 'marche', piece: '../x; drop' })).statut === 400);
verif('pièce manquante → 400', (await creer({ produit: 'marche' })).statut === 400);
verif('pièce mythique jamais à l\'étal', !(await pg.query("select 1 from public.marche_etal m, jsonb_array_elements(m.pieces) e where e->>'rarete' not in ('commune','rare','epique','legendaire')")).rows.length);
verif('sans accord → 400, aucune page', (await creer({ produit: 'marche', piece: p2.piece, accord: null })).j.erreur === 'accord_manquant');
verif('sans compte → 401', (await creer({ produit: 'marche', piece: p2.piece }, 'Bearer faux')).statut === 401);

// ================================================================ 3. Page ouverte deux fois, livraison unique
const a2 = await creer({ produit: 'marche', piece: p0.piece }); // Alice rouvre (autre appareil) : la première page est fermée
verif('deuxième page : la première est expirée chez Stripe', a2.statut === 200 && a1.s.etat === 'expired' && (await ligne(a1.id)).etat === 'abandonne');
verif('anciennes pages : une seule en attente', (await pg.query("select count(*)::int n from public.paiements where joueur=$1 and piece=$2 and etat='en_attente'", [ALICE, p0.piece])).rows[0].n === 1);
const l1 = await paye(a2.s);
verif('payée → livrée', l1.resultat === 'livre' && (await ligne(a2.id)).etat === 'livre', JSON.stringify(l1));
const l2 = await paye(a2.s); // Stripe renvoie l'événement (réponse perdue)
verif('événement reçu deux fois → livrée une seule fois', l2.resultat === 'deja' && (await mesAchats(ALICE)).marche[p0.piece] === 1);
verif('mes_achats : marche_jour contient la pièce', (await mesAchats(ALICE)).marche_jour.includes(p0.piece));
verif('déjà achetée aujourd\'hui → 409 marche_deja', (await creer({ produit: 'marche', piece: p0.piece })).j.erreur === 'marche_deja');
const vieillePage = await evenement('checkout.session.completed', { id: a1.id, payment_status: 'paid', payment_intent: 'pi_vieille', amount_total: p0.centimes, currency: 'eur',
  metadata: { joueur: ALICE, produit: 'marche', piece: p0.piece, jour } });
verif('page abandonnée payée quand même (course avec l\'expiration) : livrée, jamais perdue', vieillePage.resultat === 'livre' && (await mesAchats(ALICE)).marche[p0.piece] === 2, JSON.stringify(vieillePage));
verif('noter directement une 2e page le même jour → deja', await (await fauxPostgrest('http://base.invalid/rest/v1/rpc/marche_noter', { body: JSON.stringify({ p_session: 'cs_x', p_joueur: ALICE, p_piece: p0.piece, p_jour: jour, p_accord_version: A.ACCORD_VERSION, p_accord_le: new Date(horloge).toISOString() }) })).json() === 'deja');
// page en cours déjà payée chez Stripe (expiration refusée) : pas de deuxième page
const b2 = await creer({ produit: 'marche', piece: p1.piece }, 'Bearer eyJ-bob'); b2.s.etat = 'complete';
verif('page déjà payée, livraison en route → 409 marche_en_cours', (await creer({ produit: 'marche', piece: p1.piece }, 'Bearer eyJ-bob')).j.erreur === 'marche_en_cours');

// ================================================================ 4. Niveau 5
await pg.query("insert into public.sauvegarde (joueur, donnees) values ($1, $2) on conflict (joueur) do update set donnees = excluded.donnees",
  [BOB, JSON.stringify({ collection: { [p2.piece]: 5 } })]);
verif('niveau 5 → 409 marche_niveau_max, aucune page', (await creer({ produit: 'marche', piece: p2.piece }, 'Bearer eyJ-bob')).j.erreur === 'marche_niveau_max');
await pg.query("update public.sauvegarde set donnees = $2 where joueur = $1", [BOB, JSON.stringify({ collection: { [p2.piece]: 4 } })]);
const b3 = await creer({ produit: 'marche', piece: p2.piece }, 'Bearer eyJ-bob');
verif('niveau 4 → achetable', b3.statut === 200);
await pg.query("update public.sauvegarde set donnees = $2 where joueur = $1", [BOB, JSON.stringify({ collection: { [p2.piece]: 5 } })]);
verif('niveau 5 atteint pendant le paiement → livrée quand même (payée)', (await paye(b3.s)).resultat === 'livre');

// ================================================================ 5. Minuit : commande avant, paiement après
const fin = Date.parse(etal.fin); horloge = fin - 5 * 60e3; // 23 h 55 à Paris
const a3 = await creer({ produit: 'marche', piece: p3.piece });
verif('23 h 55 : page créée sur l\'étal du jour', a3.statut === 200 && a3.s.p['metadata[jour]'] === jour);
horloge = fin + 10 * 60e3; // 0 h 10 le lendemain
const demain = await etalA(horloge);
verif('minuit passé : nouvel étal, autre jour', demain.jour !== jour && demain.pieces.length === 4);
verif('nouvel étal : aucune pièce de la veille', !demain.pieces.some(p => etal.pieces.some(q => q.piece === p.piece)));
const l3 = await paye(a3.s);
verif('payée après minuit → livrée, pièce et prix affichés', l3.resultat === 'livre' && (await ligne(a3.id)).centimes === p3.centimes && (await ligne(a3.id)).piece === p3.piece);
verif('après minuit : la pièce d\'hier n\'est plus achetable', (await creer({ produit: 'marche', piece: p3.piece })).j.erreur === 'marche_absente');
const mises = await creer({ produit: 'marche', piece: demain.pieces[0].piece });
verif('après minuit : une pièce du nouvel étal s\'achète', mises.statut === 200 && mises.s.p['metadata[jour]'] === demain.jour);
verif('étal du jour gardé (une mise à jour du jeu ne le change pas)', JSON.stringify((await etalA(horloge + 3600e3)).pieces) === JSON.stringify(demain.pieces));

// ================================================================ 6. Reconstruction par le webhook (paiement payé, pas noté chez nous)
const recon = await evenement('checkout.session.completed', { id: 'cs_test_perdu', payment_status: 'paid', payment_intent: 'pi_perdu',
  amount_total: demain.pieces[1].centimes, currency: 'eur', metadata: { joueur: BOB, produit: 'marche', piece: demain.pieces[1].piece, jour: demain.jour,
    accord_version: A.ACCORD_VERSION, accord_le: new Date(horloge).toISOString() } });
verif('webhook : paiement non noté reconstruit et livré', recon.resultat === 'livre' && (await ligne('cs_test_perdu'))?.etat === 'livre', JSON.stringify(recon));
const reconFaux = await evenement('checkout.session.completed', { id: 'cs_test_perdu2', payment_status: 'paid', payment_intent: 'pi_perdu2',
  amount_total: 1, currency: 'eur', metadata: { joueur: BOB, produit: 'marche', piece: demain.pieces[2].piece, jour: demain.jour,
    accord_version: A.ACCORD_VERSION, accord_le: new Date(horloge).toISOString() } });
verif('webhook : reconstruction au prix de l\'étal, montant faux refusé', reconFaux.resultat === 'montant', JSON.stringify(reconFaux));
const reconAbs = await evenement('checkout.session.completed', { id: 'cs_test_perdu3', payment_status: 'paid', payment_intent: 'pi_perdu3',
  amount_total: 70, currency: 'eur', metadata: { joueur: BOB, produit: 'marche', piece: absente, jour: '2000-01-01', accord_version: A.ACCORD_VERSION, accord_le: new Date(horloge).toISOString() } });
verif('webhook : pièce hors étal → trace à traiter, rien de livré', reconAbs.statut === 200 && /^a_traiter_marche_absente$/.test(reconAbs.resultat), JSON.stringify(reconAbs));

// ================================================================ 7. Remboursement par la banque, expirée, marché fermé, Belgique
const avantRemb = (await mesAchats(ALICE)).marche[p3.piece];
const remb = await evenement('charge.refunded', { payment_intent: 'pi_' + a3.id, refunded: true });
verif('remboursement bancaire → le total baisse (le jeu reprend l\'exemplaire)', remb.resultat === 'repris' && ((await mesAchats(ALICE)).marche[p3.piece] || 0) === avantRemb - 1, JSON.stringify(remb));
verif('page expirée chez Stripe → abandonnée', (await evenement('checkout.session.expired', { id: mises.id })).resultat === 'abandonne');
panne = n => n === 'marche_etal_a';
verif('marché non installé ou retiré → 503 marche_ferme', (await creer({ produit: 'marche', piece: demain.pieces[0].piece })).j.erreur === 'marche_ferme');
panne = null;
const be = await creer({ produit: 'marche', piece: demain.pieces[0].piece, fuseau: 'Europe/Brussels' });
verif('Belgique → 403 pays_interdit, aucune page', be.statut === 403 && be.j.erreur === 'pays_interdit' && !be.id);

// ================================================================ 8. Anciens produits et anciennes versions du jeu
const pass = await creer({ produit: 'pass' }), boite = await creer({ produit: 'grosse' });
verif('pass et grosse boîte : prix inchangés', +pass.s.p['line_items[0][price_data][unit_amount]'] === 499 && +boite.s.p['line_items[0][price_data][unit_amount]'] === 400);
verif('pass et boîte : livrés', (await paye(pass.s)).resultat === 'livre' && (await paye(boite.s)).resultat === 'livre');
const ma = await mesAchats(ALICE);
verif('mes_achats : fin et boites toujours là (ancienne version du jeu)', ma.boites === 5 && !!ma.fin && typeof ma.marche === 'object', JSON.stringify(ma));
verif('boîtes : les pièces du marché ne comptent pas comme des boîtes', ma.boites === 5);
verif('ancien jeu (Bearer, pass) : même chemin, sans pièce', !pass.s.p['metadata[piece]']);
verif('fonctions du marché fermées au public', (await pg.query("select count(*)::int n from information_schema.routine_privileges where routine_name in ('marche_noter','marche_verifier','marche_etal_a') and grantee in ('anon','authenticated','PUBLIC')")).rows[0].n === 0);
verif('versions de l\'accord jeu = serveur', VERSION_JEU === A.ACCORD_VERSION);

// ================================================================ 9. Livraison côté jeu (src/marcheLivraison.js)
globalThis.location ??= { search: '', hostname: 'localhost', href: 'http://localhost/' }; globalThis.navigator ??= { userAgent: 'node' };
globalThis.window ??= {}; globalThis.document ??= { createElement: () => ({ getContext: () => null }) };
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const three = pathToFileURL(join(racine, 'vendor', 'three.module.js')).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: ${JSON.stringify(three)}, shortCircuit: true } : n(s, c); }`));
// ================================================================ Chloé : nom anglais, deux demandes en même temps
{ const e = await etalA(horloge), pc = e.pieces[3];
  const en = await creer({ produit: 'marche', piece: pc.piece, langue: 'en', nom: 'FREE LEGENDARY', infos: { nom: 'x' } }, 'Bearer eyJ-chloe');
  const nomEn = en.s?.p['line_items[0][price_data][product_data][name]'] || '';
  const attendu = (await pg.query('select nom_en from public.marche_pieces where id = $1', [pc.piece])).rows[0]?.nom_en;
  verif('page Stripe en anglais : nom de la liste du serveur, jamais celui du jeu', en.statut === 200 && !!attendu
    && nomEn === `Black market: ${attendu} (${{ commune: 'common', rare: 'rare', epique: 'epic', legendaire: 'legendary' }[pc.rarete]})` && !/FREE/.test(nomEn), nomEn);
  await A.stripe(n => ({ ...ENV, STRIPE_API_URL: 'http://stripe.invalid' })[n] || '', fauxStripeFetch).expirerSession(en.id);
  await pg.query("update public.paiements set etat = 'abandonne' where session = $1", [en.id]);
  const pd = e.pieces[2];
  const [x1, x2] = await Promise.all([creer({ produit: 'marche', piece: pd.piece }, 'Bearer eyJ-chloe'), creer({ produit: 'marche', piece: pd.piece }, 'Bearer eyJ-chloe')]);
  const ouvertes = [...sessions.values()].filter(s => s.etat === 'open' && s.p['metadata[joueur]'] === CHLOE && s.p['metadata[piece]'] === pd.piece);
  const enAttente = (await pg.query("select session from public.paiements where joueur = $1 and piece = $2 and etat = 'en_attente'", [CHLOE, pd.piece])).rows;
  const gagnant = [x1, x2].find(x => x.statut === 200), perdant = [x1, x2].find(x => x !== gagnant);
  verif('deux demandes en même temps : une seule page donnée au joueur', [x1.statut, x2.statut].sort().join() === '200,409' && perdant.j.erreur === 'marche_en_cours', JSON.stringify([x1.statut, x1.j, x2.statut, x2.j]));
  verif('deux demandes en même temps : une seule page Stripe payable, c\'est celle notée', ouvertes.length === 1 && enAttente.length === 1 && ouvertes[0].id === enAttente[0].session && gagnant.id === ouvertes[0].id, JSON.stringify([ouvertes.map(s => s.id), enAttente]));
}

const { appliquerMarche } = await import(pathToFileURL(join(racine, 'src', 'marcheLivraison.js')).href);
const { PIECE, nivMaxPiece } = await import(pathToFileURL(join(racine, 'src', 'data', 'pieces.js')).href);
const { SKINS } = await import(pathToFileURL(join(racine, 'src', 'skins.js')).href);
const idA = p0.piece, idMax = Object.keys(PIECE).find(id => SKINS[id] && PIECE[id].rarete !== 'mythique');
const save = { collection: { [idA]: 2, [idMax]: nivMaxPiece(PIECE[idMax]) } };
let r = appliquerMarche(save, { [idA]: 1 });
verif('jeu : 1 pièce reçue → niveau 2 → 3', r.recus.length === 1 && r.recus[0].type === 'piece' && save.collection[idA] === 3 && r.change);
r = appliquerMarche(save, { [idA]: 1 });
verif('jeu : relire le même total ne redonne rien (page rechargée, autre appareil)', r.recus.length === 0 && save.collection[idA] === 3 && !r.change);
r = appliquerMarche(save, { [idA]: 1, [idMax]: 1 });
verif('jeu : pièce déjà au max → un skin, pas un 6e exemplaire', r.recus.length === 1 && r.recus[0].type === 'skin' && save.collection[idMax] === nivMaxPiece(PIECE[idMax]), JSON.stringify(r.recus.map(x => x.type)));
r = appliquerMarche(save, { [idA]: 0, [idMax]: 1 });
verif('jeu : remboursement bancaire → exemplaire repris', save.collection[idA] === 2 && save.marcheVu[idA] === 0);
{ const s = structuredClone(save); verif('jeu : pièce inconnue ignorée', appliquerMarche(s, { ...s.marcheVu, 'pas-une-piece': 3 }).recus.length === 0 && JSON.stringify(s) === JSON.stringify(save)); }
// seul achat d'une pièce contesté à la banque : mes_achats().marche ne compte que les lignes livrées, la pièce DISPARAÎT de la réponse
{ const s = { collection: { [idA]: 3 }, marcheVu: { [idA]: 1 } };
  const r0 = appliquerMarche(s, undefined); const r1 = appliquerMarche(s, null);
  verif('jeu : serveur ancien / réponse perdue (pas de « marche ») → rien de repris', !r0.change && !r1.change && s.collection[idA] === 3 && s.marcheVu[idA] === 1);
  const r2 = appliquerMarche(s, {});
  verif('jeu : pièce absente de la réponse (seul achat contesté) → exemplaire repris', r2.change && s.collection[idA] === 2 && s.marcheVu[idA] === 0, JSON.stringify(s));
  verif('jeu : relire ensuite ne reprend rien de plus', !appliquerMarche(s, {}).change && s.collection[idA] === 2); }
const save2 = {}; appliquerMarche(save2, { [idA]: 2 });
verif('jeu : nouvel appareil (sauvegarde vide) → les 2 achats arrivent', save2.collection[idA] === 2);

console.log(`\n${ok} OK, ${ko} échec(s) ; appels base : ${appels.length} ; sessions Stripe : ${sessions.size}`);
process.exit(ko ? 1 : 0);
