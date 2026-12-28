// Contrôle de docs/supabase/marche-noir.sql sans toucher à Supabase : Postgres embarqué PGlite (installé HORS du dépôt).
// Lancement : node outils/marche-noir-pglite.mjs D:/Outils/pglite   (ou variable PGLITE_DIR)
// Installe schema.sql, achats.sql, achats-accord.sql, des achats « d'avant » (pass, boîtes), puis marche-noir.sql deux fois
// (rejouable), et contrôle : droits par rôle, étal identique et gardé, minuit de Paris (hiver, été, changements d'heure),
// tirage (4 pièces différentes, pas de mythique ni de pièce de départ, rien de la veille, raretés à chances égales),
// prix, pièce absente, un achat par pièce et par jour, niveau 5, livraison unique, montant faux, remboursement,
// anciens achats inchangés, puis le retrait (marche-noir-retrait.sql) sans perte. Une seule connexion (pas de vraie concurrence).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { piecesDuJeu } from './marche-noir-pieces.mjs';

const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase');
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const db = new PGlite(), lire = n => readFileSync(join(ici, n), 'utf8');
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';
const { PIECE, DEPART } = await import(pathToFileURL(join(ici, '..', '..', 'src', 'data', 'pieces.js')).href);
const PRIX = { commune: 70, rare: 110, epique: 160, legendaire: 240 };

let ok = 0, ko = 0;
const verif = (nom, cond, detail = '') => { if (cond) ok++; else { ko++; console.log('  ÉCHEC :', nom, detail); } };
async function en(role, joueur, sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${joueur || ''}', false); set role ${role};`);
  try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { erreur: e.message }; }
  finally { await db.exec('reset role;'); }
}
const serveur = async (sql, p) => { const r = await en('service_role', null, sql, p); if (r.erreur) throw new Error(r.erreur); return Object.values(r.rows[0])[0]; };
const refuse = r => !!r.erreur && /permission denied|row-level security|does not exist/i.test(r.erreur);
const total = async j => (await en('authenticated', j, 'select public.mes_achats() r')).rows?.[0].r || {};
const ACC = '2026-12-26', LE = '2027-01-10T11:00:00Z';
const etal = t => serveur('select public.marche_etal_a($1::timestamptz)', [t]);
const noter = (s, j, piece, jour, controle = true) => serveur('select public.marche_noter($1,$2::uuid,$3,$4::date,$5,$6::timestamptz,$7)', [s, j, piece, jour, ACC, LE, controle]);
const verifier = (j, piece, jour) => serveur('select public.marche_verifier($1::uuid,$2,$3::date)', [j, piece, jour]);
const livrer = (s, c, dev = 'eur') => serveur('select public.achat_livrer($1,$2,$3,$4)', [s, 'pi_' + s, c, dev]);
const ids = e => e.pieces.map(p => p.piece);

try {
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated, service_role;
insert into auth.users (id) values ('${A}'), ('${B}');`);
  for (const f of ['schema.sql', 'achats.sql', 'achats-accord.sql']) await db.exec(lire(f));
  // ---- Achats d'avant le marché (pass + boîtes), qui ne doivent pas bouger
  await serveur("select public.achat_noter('cs_av1',$1::uuid,'pass',499,30,0,$2,$3::timestamptz)", [A, ACC, LE]);
  await serveur("select public.achat_noter('cs_av2',$1::uuid,'grosse',400,0,5,$2,$3::timestamptz)", [A, ACC, LE]);
  await livrer('cs_av1', 499); await livrer('cs_av2', 400);
  const avant = await total(A), lignesAvant = (await db.query('select session, produit, centimes, etat from public.paiements order by session')).rows;
  await db.exec(lire('marche-noir.sql'));
  await db.exec(lire('marche-noir.sql'));
  console.log('OK schema + achats + accord + marche-noir.sql (rejoué)');
  const apres = await total(A);
  verif('anciens achats : boîtes et pass inchangés', apres.boites === avant.boites && apres.fin === avant.fin && JSON.stringify(apres.marche) === '{}', JSON.stringify(apres));
  verif('anciens achats : lignes de paiement inchangées', JSON.stringify((await db.query('select session, produit, centimes, etat from public.paiements order by session')).rows) === JSON.stringify(lignesAvant));
  verif('une seule contrainte sur produit', (await db.query("select count(*)::int n from pg_constraint where conrelid='public.paiements'::regclass and contype='c' and pg_get_constraintdef(oid) like '%grosse%'")).rows[0].n === 1);
  verif('boîtes encore vendables après installation', await serveur("select public.achat_noter('cs_av3',$1::uuid,'petite',100,0,1,$2,$3::timestamptz)", [B, ACC, LE]) === 'note');
  verif('produit inconnu toujours refusé', await serveur("select public.achat_noter('cs_x',$1::uuid,'mega',100,0,1,$2,$3::timestamptz)", [B, ACC, LE]).then(() => false, () => true));
  verif('marche sans pièce refusé par la table', await db.query("insert into public.paiements (session, produit, centimes) values ('cs_y','marche',70)").then(() => false, () => true));

  // ---- Liste des pièces = jeu
  const liste = (await db.query('select id, rarete, niveau_max from public.marche_pieces where actif order by id')).rows;
  const jeu = piecesDuJeu();
  verif('liste du serveur = jeu (après installation)', JSON.stringify(liste.map(p => [p.id, p.rarete, p.niveau_max])) === JSON.stringify(jeu.map(p => [p.id, p.rarete, p.niveauMax])));
  verif('aucune pièce de départ ni mythique', liste.every(p => !Object.values(DEPART).includes(p.id) && PIECE[p.id]?.rarete !== 'mythique'));

  // ---- Droits
  verif('anon lit l\'étal du jour', !(await en('anon', null, 'select public.marche_du_jour() r')).erreur);
  verif('joueur lit l\'étal du jour', !(await en('authenticated', A, 'select public.marche_du_jour() r')).erreur);
  for (const [nom, sql] of [['marche_etal_a', "select public.marche_etal_a(now())"], ['marche_noter', `select public.marche_noter('cs_t','${A}','x',current_date,'v',now(),false)`],
    ['marche_verifier', `select public.marche_verifier('${A}','x',current_date)`], ['marche_exemplaires', `select public.marche_exemplaires('${A}','x')`],
    ['table marche_etal', 'select * from public.marche_etal'], ['table marche_pieces', 'select * from public.marche_pieces'],
    ['écrire marche_etal', "insert into public.marche_etal values (current_date + 40, '[]')"]])
    for (const role of ['anon', 'authenticated']) verif(`${role} : ${nom} refusé`, refuse(await en(role, A, sql)));

  // ---- Étal : identique pour tous, gardé, minuit de Paris
  const auj = await en('anon', null, 'select public.marche_du_jour() r'), auj2 = await en('authenticated', B, 'select public.marche_du_jour() r');
  verif('même étal pour anon et pour un joueur', JSON.stringify(auj.rows[0].r) === JSON.stringify(auj2.rows[0].r));
  const h1 = await etal('2027-01-15T08:00:00Z'), h2 = await etal('2027-01-15T22:59:59Z'), h3 = await etal('2027-01-15T23:00:00Z');
  verif('hiver : même étal toute la journée de Paris', JSON.stringify(h1) === JSON.stringify(h2) && h1.jour === '2027-01-15');
  verif('hiver : minuit de Paris = 23:00 UTC, nouvel étal', h3.jour === '2027-01-16' && JSON.stringify(ids(h3)) !== JSON.stringify(ids(h2)));
  verif('hiver : fin = minuit de Paris', Date.parse(h1.fin) === Date.parse('2027-01-15T23:00:00Z'), h1.fin);
  const e1 = await etal('2027-07-10T21:59:59Z'), e2 = await etal('2027-07-10T22:00:00Z');
  verif('été : minuit de Paris = 22:00 UTC', e1.jour === '2027-07-10' && e2.jour === '2027-07-11' && Date.parse(e1.fin) === Date.parse('2027-07-10T22:00:00Z'));
  const c1 = await etal('2027-03-28T12:00:00Z'), c2 = await etal('2027-10-31T12:00:00Z');
  verif('passage à l\'heure d\'été (28/03/2027) : fin 22:00 UTC', Date.parse(c1.fin) === Date.parse('2027-03-28T22:00:00Z'), c1.fin);
  verif('passage à l\'heure d\'hiver (31/10/2027) : fin 23:00 UTC', Date.parse(c2.fin) === Date.parse('2027-10-31T23:00:00Z'), c2.fin);
  verif('veille du passage : fin 23:00 UTC', Date.parse((await etal('2027-03-27T12:00:00Z')).fin) === Date.parse('2027-03-27T23:00:00Z'));
  // une « mise à jour du jeu » en pleine journée (liste des pièces changée) ne change pas l'étal déjà tiré
  await db.exec("update public.marche_pieces set actif = false where rarete = 'legendaire'");
  verif('liste changée en cours de journée : étal du jour inchangé', JSON.stringify(await etal('2027-01-15T12:00:00Z')) === JSON.stringify(h1));
  const sansLeg = await etal('2027-02-01T12:00:00Z');
  verif('pièce retirée : plus jamais tirée ensuite', sansLeg.pieces.length === 4 && sansLeg.pieces.every(p => p.rarete !== 'legendaire'));
  await db.exec(lire('marche-noir.sql')); // réinstallation = la liste revient d'après le jeu
  verif('réinstallation : pièces retirées remises', (await db.query("select count(*)::int n from public.marche_pieces where actif and rarete='legendaire'")).rows[0].n === piecesDuJeu().filter(p => p.rarete === 'legendaire').length); // 28/12 : compté d'après le jeu (10 → 13 légendaires)

  // ---- Tirage sur 400 jours d'affilée
  const comptes = { commune: 0, rare: 0, epique: 0, legendaire: 0 }; let precedent = null, malTires = 0, prixFaux = 0, jours = 0;
  for (let d = 0; d < 400; d++) {
    const e = await etal(new Date(Date.parse('2028-01-01T11:00:00Z') + d * 86400000).toISOString()); jours++;
    const l = ids(e);
    if (l.length !== 4 || new Set(l).size !== 4 || (precedent && l.some(x => precedent.includes(x)))
      || e.pieces.some(p => PIECE[p.piece]?.rarete !== p.rarete || p.rarete === 'mythique' || Object.values(DEPART).includes(p.piece))) malTires++;
    for (const p of e.pieces) { comptes[p.rarete]++; if (p.centimes !== PRIX[p.rarete]) prixFaux++; }
    precedent = l;
  }
  verif(`${jours} jours : 4 pièces différentes, jamais celles de la veille, ni mythique ni départ`, malTires === 0, String(malTires));
  verif('prix de l\'étal = barème (0,70 / 1,10 / 1,60 / 2,40 €)', prixFaux === 0);
  verif('prix ≥ minimum Stripe 0,50 €', Object.values(PRIX).every(c => c >= 50));
  // 1600 tirages, 400 attendus par rareté ; écart-type ≈ 17 : à ±80 (≈ 4,6 écarts-types), un échec n'est pas le hasard
  verif('raretés à chances égales', Object.values(comptes).every(n => Math.abs(n - 400) < 80), JSON.stringify(comptes));
  console.log('  tirages par rareté sur 400 jours :', JSON.stringify(comptes));

  // ---- Achats
  const J = '2027-01-15', p0 = h1.pieces[0], p1 = h1.pieces[1];
  const absente = Object.keys(PIECE).find(id => !ids(h1).includes(id) && !Object.values(DEPART).includes(id) && PIECE[id].rarete !== 'mythique');
  verif('pièce absente de l\'étal refusée (vérifier)', (await verifier(A, absente, J)).etat === 'absente');
  verif('pièce absente de l\'étal refusée (noter)', await noter('cs_m0', A, absente, J) === 'absente');
  verif('pièce inventée refusée', await noter('cs_m00', A, 'piece-qui-n-existe-pas', J) === 'absente');
  { const v = await verifier(A, p0.piece, J); verif('vérifier : prix et rareté du serveur', v.etat === 'ok' && v.centimes === p0.centimes && v.rarete === p0.rarete && v.attente === null, JSON.stringify(v)); }
  verif('noter', await noter('cs_m1', A, p0.piece, J) === 'note');
  const l1 = (await db.query("select produit, centimes, jours, boites, piece, marche_jour::text j, accord_version from public.paiements where session='cs_m1'")).rows[0];
  verif('prix noté = prix de l\'étal (rien du jeu)', l1.centimes === p0.centimes && l1.produit === 'marche' && l1.jours === 0 && l1.boites === 0 && l1.j === J && l1.accord_version === ACC);
  verif('page en attente visible pour la remplacer', (await verifier(A, p0.piece, J)).attente === 'cs_m1');
  verif('2e page pour la même pièce le même jour : refusée (en_cours)', await noter('cs_m2', A, p0.piece, J) === 'en_cours');
  verif('mais B peut l\'acheter (un achat par joueur)', await noter('cs_mb', B, p0.piece, J) === 'note');
  verif('noter deux fois la même page : rien en double', await noter('cs_m1', A, p0.piece, J) === 'note' && (await db.query("select count(*)::int n from public.paiements where session='cs_m1'")).rows[0].n === 1);
  await serveur("select public.achat_abandonner('cs_m1')");
  verif('page abandonnée : la place se libère', await noter('cs_m3', A, p0.piece, J) === 'note');
  verif('tricheur : montant différent → rien livré', await livrer('cs_m3', 1) === 'montant' && (await total(A)).marche?.[p0.piece] === undefined);
  verif('page au montant faux : la place se libère (rien de livré)', await noter('cs_m4', A, p0.piece, J) === 'note');
  verif('livré (payé après minuit : la page garde son jour et son prix)', await livrer('cs_m4', p0.centimes) === 'livre');
  verif('livré une seule fois', await livrer('cs_m4', p0.centimes) === 'deja' && await livrer('cs_m4', p0.centimes) === 'deja');
  verif('total : 1 exemplaire de la pièce', (await total(A)).marche?.[p0.piece] === 1, JSON.stringify((await total(A)).marche));
  verif('relire le total : toujours 1', (await total(A)).marche?.[p0.piece] === 1);
  verif('achetée un autre jour : pas dans « achetées aujourd\'hui »', JSON.stringify((await total(A)).marche_jour) === '[]', JSON.stringify((await total(A)).marche_jour));
  await db.query("update public.paiements set marche_jour = (now() at time zone 'Europe/Paris')::date where session = 'cs_m4'");
  verif('achetée aujourd\'hui (heure de Paris) : listée', JSON.stringify((await total(A)).marche_jour) === JSON.stringify([p0.piece]) && JSON.stringify((await total(B)).marche_jour) === '[]');
  await db.query(`update public.paiements set marche_jour = '${J}' where session = 'cs_m4'`);
  verif('après livraison : déjà acheté aujourd\'hui', (await verifier(A, p0.piece, J)).etat === 'deja' && await noter('cs_m5', A, p0.piece, J) === 'deja');
  verif('boîtes du total inchangées par le marché', (await total(A)).boites === avant.boites);
  verif('historique achats noté', (await db.query("select produit from public.achats where reference_fournisseur='cs_m4'")).rows[0]?.produit === 'marche');
  // page fermée par le serveur mais payée juste avant (course avec l'expiration) : le joueur a payé, elle est livrée (2e exemplaire)
  verif('ancien abandon payé quand même : livré, jamais perdu', await livrer('cs_m1', p0.centimes).then(r => r, e => e.message) === 'livre' && (await total(A)).marche?.[p0.piece] === 2);
  verif('le même jour, autre pièce : possible', await noter('cs_m6', A, p1.piece, J) === 'note');
  verif('pièce de la veille (jour J−1) avec le jour J : absente si pas à l\'étal de J', await noter('cs_m7', A, ids(await etal('2027-01-14T12:00:00Z'))[0], J) === 'absente');

  // ---- Niveau 5 (d'après la sauvegarde en ligne)
  await db.query("insert into public.sauvegarde (joueur, donnees) values ($1, $2::jsonb) on conflict (joueur) do update set donnees = excluded.donnees",
    [B, JSON.stringify({ collection: { [p1.piece]: 5 }, equipe: {} })]);
  verif('niveau 5 : vérifier refuse', (await verifier(B, p1.piece, J)).etat === 'niveau_max');
  verif('niveau 5 : noter refuse', await noter('cs_n5', B, p1.piece, J) === 'niveau_max');
  verif('niveau 5 : reconstruction d\'un paiement déjà payé (sans contrôle) acceptée', await noter('cs_n5r', B, p1.piece, J, false) === 'note');
  await db.query("update public.sauvegarde set donnees = $2::jsonb where joueur = $1", [B, JSON.stringify({ collection: { [p1.piece]: 'x' }, equipe: {} })]);
  verif('sauvegarde illisible : pas d\'erreur (0 exemplaire)', await serveur('select public.marche_exemplaires($1::uuid,$2)', [B, p1.piece]) === 0);

  // ---- Remboursement / contestation : la pièce sort du total
  verif('remboursé', await serveur("select public.achat_rembourser('pi_cs_m4','rembourse')") === 'repris');
  verif('total après remboursement : 1 (seul cs_m4 repris)', (await total(A)).marche?.[p0.piece] === 1);

  // ---- Retrait sans perte
  await livrer('cs_m6', p1.centimes);
  const avantRetrait = await total(A), nbLignes = (await db.query('select count(*)::int n from public.paiements')).rows[0].n;
  await db.exec(lire('marche-noir-retrait.sql')); await db.exec(lire('marche-noir-retrait.sql'));
  verif('retrait : plus d\'étal pour le jeu', !!(await en('anon', null, 'select public.marche_du_jour() r')).erreur);
  verif('retrait : total livré gardé', JSON.stringify(await total(A)) === JSON.stringify(avantRetrait), JSON.stringify(await total(A)));
  verif('retrait : aucune ligne perdue', (await db.query('select count(*)::int n from public.paiements')).rows[0].n === nbLignes);
  verif('retrait : page ouverte avant, payée après → livrée', await livrer('cs_mb', p0.centimes) === 'livre');
  await db.exec(lire('marche-noir.sql'));
  verif('réinstallation après retrait : même étal du jour', JSON.stringify(await etal('2027-01-15T12:00:00Z')) === JSON.stringify(h1));
} catch (e) { ko++; console.log('  ERREUR :', e.message); }
console.log(`${ok} contrôles OK, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
