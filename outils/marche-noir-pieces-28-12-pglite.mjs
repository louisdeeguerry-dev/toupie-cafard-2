// Contrôle de docs/supabase/marche-noir-pieces-28-12.sql et de son retrait sans toucher à Supabase : Postgres embarqué PGlite (installé HORS du dépôt).
// Lancement : node outils/marche-noir-pieces-28-12-pglite.mjs D:/Outils/pglite   (ou variable PGLITE_DIR)
// Installe schema.sql, achats.sql, achats-accord.sql et le marché noir tel qu'il est en ligne (marche-noir.sql SANS les 24 pièces), tire l'étal
// du jour et note un achat, puis : ajout (deux fois), contrôles (liste = jeu, prix, étal du jour et achats inchangés, nouvelles pièces tirées
// les jours suivants, vendues au bon prix), retrait (deux fois, sans perte), remise. Une seule connexion (pas de vraie concurrence).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { piecesDuJeu } from './marche-noir-pieces.mjs';

const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase');
const dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const { IDS_28_12 } = await import(pathToFileURL(join(ici, '..', '..', 'src', 'data', 'pieces.js')).href);
const db = new PGlite(), lire = n => readFileSync(join(ici, n), 'utf8').replace(/\r\n/g, '\n');
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';
const PRIX = { commune: 70, rare: 110, epique: 160, legendaire: 240 }, NEUVES = new Set(IDS_28_12);
let ok = 0, ko = 0;
const verif = (nom, cond, detail = '') => { if (cond) ok++; else { ko++; console.log('  ÉCHEC :', nom, detail); } };
const serveur = async (sql, p = []) => { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false); set role service_role;");
  try { return Object.values((await db.query(sql, p)).rows[0])[0]; } finally { await db.exec('reset role;'); } };
const total = async j => { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${j}', false); set role authenticated;`);
  try { return (await db.query('select public.mes_achats() r')).rows[0].r; } finally { await db.exec('reset role;'); } };
const ACC = '2026-12-26', LE = '2027-01-10T11:00:00Z';
const etal = t => serveur('select public.marche_etal_a($1::timestamptz)', [t]), ids = e => e.pieces.map(p => p.piece);
const noter = (s, j, piece, jour) => serveur('select public.marche_noter($1,$2::uuid,$3,$4::date,$5,$6::timestamptz,$7)', [s, j, piece, jour, ACC, LE, true]);
const livrer = (s, c) => serveur('select public.achat_livrer($1,$2,$3,$4)', [s, 'pi_' + s, c, 'eur']);
const paiements = async () => JSON.stringify((await db.query('select session, joueur, produit, centimes, piece, marche_jour, etat from public.paiements order by session')).rows);
const etals = async () => JSON.stringify((await db.query('select jour, pieces from public.marche_etal order by jour')).rows);
const actives = async () => (await db.query('select id, nom, nom_en, rarete, niveau_max from public.marche_pieces where actif order by id')).rows;
const jour = d => new Date(Date.UTC(2027, 0, d, 11)).toISOString(); // le d-ième jour à midi, heure de Paris (d au-delà de 31 : les mois suivants)

try {
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, aud text, role text, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated, service_role;
insert into auth.users (id) values ('${A}'), ('${B}');`);
  for (const f of ['schema.sql', 'achats.sql', 'achats-accord.sql']) await db.exec(lire(f));
  // ---- le marché tel qu'il est en ligne : la liste d'avant (sans les 24)
  const complet = lire('marche-noir.sql'), en = complet.split('\n'), sans = en.filter(l => !IDS_28_12.some(id => l.startsWith(`  ('${id}', `)));
  verif('marche-noir.sql contient les 24 (une ligne chacune)', en.length - sans.length === 24);
  await db.exec(sans.join('\n').replace(/,\n;\n-- PIECES FIN/, '\n;\n-- PIECES FIN'));
  const avantListe = await actives(); verif('liste d\'avant : 111 pièces, aucune neuve', avantListe.length === 111 && !avantListe.some(p => NEUVES.has(p.id)), avantListe.length);
  const t0 = await etal(jour(1)), achete = t0.pieces[0];
  verif('achat du jour noté', await noter('cs_j1', A, achete.piece, t0.jour) === 'note'); await livrer('cs_j1', achete.centimes);
  const p0 = await paiements(), e0 = await etals(), m0 = JSON.stringify(await total(A)), prix0 = await serveur("select array[public.marche_prix('commune'), public.marche_prix('rare'), public.marche_prix('epique'), public.marche_prix('legendaire')]");

  // ---- ajout, deux fois (rejouable)
  await db.exec(lire('marche-noir-pieces-28-12.sql')); await db.exec(lire('marche-noir-pieces-28-12.sql'));
  console.log('OK marché d\'avant + achat du jour + marche-noir-pieces-28-12.sql (rejoué)');
  const jeu = piecesDuJeu(), liste = await actives();
  verif('liste du serveur = jeu (135 pièces)', liste.length === 135 && JSON.stringify(liste.map(p => [p.id, p.nom, p.nom_en, p.rarete, p.niveau_max])) === JSON.stringify(jeu.map(p => [p.id, p.nom, p.nomEn, p.rarete, p.niveauMax])));
  verif('les 24 sont actives', IDS_28_12.every(id => liste.some(p => p.id === id)));
  verif('prix par rareté inchangés (70/110/160/240)', JSON.stringify(await serveur("select array[public.marche_prix('commune'), public.marche_prix('rare'), public.marche_prix('epique'), public.marche_prix('legendaire')]")) === JSON.stringify(prix0) && JSON.stringify(prix0) === '[70,110,160,240]');
  verif('étal du jour déjà tiré : inchangé', JSON.stringify(await etal(jour(1))) === JSON.stringify(t0) && await etals() === e0);
  verif('achats passés : lignes inchangées', await paiements() === p0);
  verif('achats passés : mes_achats inchangé', JSON.stringify(await total(A)) === m0);
  // ---- les jours suivants : les nouvelles pièces sortent, au prix de leur rareté, et se vendent
  let vues = 0, vendu = null;
  for (let d = 2; d <= 40; d++) { const e = await etal(jour(d)); for (const x of e.pieces) { verif('prix de l\'étal = rareté', x.centimes === PRIX[x.rarete], JSON.stringify(x));
    if (NEUVES.has(x.piece)) { vues++; if (!vendu) vendu = { ...x, jour: e.jour }; } } }
  verif('nouvelles pièces tirées les jours suivants', vues > 0, vues);
  const v = await serveur('select public.marche_verifier($1::uuid,$2,$3::date)', [B, vendu.piece, vendu.jour]);
  verif('nouvelle pièce : vérifiée avec son nom et son nom anglais', v.etat === 'ok' && v.nom === jeu.find(p => p.id === vendu.piece).nom && v.nom_en === jeu.find(p => p.id === vendu.piece).nomEn, JSON.stringify(v));
  verif('nouvelle pièce : achat noté', await noter('cs_n1', B, vendu.piece, vendu.jour) === 'note'); await livrer('cs_n1', vendu.centimes);
  verif('nouvelle pièce : livrée une fois', (await total(B)).marche?.[vendu.piece] === 1, JSON.stringify(await total(B)));
  console.log(`  ${vues} nouvelles pièces dans 39 étals ; achetée : ${vendu.piece} (${vendu.rarete}, ${vendu.centimes} c)`);

  // ---- retrait, deux fois : plus tirées ensuite, rien de perdu
  const p1 = await paiements(), e1 = await etals(), mB = JSON.stringify(await total(B));
  await db.exec(lire('marche-noir-pieces-28-12-retrait.sql')); await db.exec(lire('marche-noir-pieces-28-12-retrait.sql'));
  verif('retrait : 24 inactives, 111 restent', (await actives()).length === 111 && !(await actives()).some(p => NEUVES.has(p.id)));
  verif('retrait : lignes de la table gardées', (await db.query('select count(*)::int n from public.marche_pieces where id = any($1)', [IDS_28_12])).rows[0].n === 24);
  verif('retrait : achats et étals déjà tirés inchangés', await paiements() === p1 && await etals() === e1 && JSON.stringify(await total(B)) === mB);
  let apres = 0; for (let d = 41; d <= 80; d++) apres += ids(await etal(jour(d))).filter(id => NEUVES.has(id)).length;
  verif('retrait : plus aucune nouvelle pièce aux tirages suivants', apres === 0, apres);
  // ---- remise
  await db.exec(lire('marche-noir-pieces-28-12.sql'));
  verif('remise : les 24 de nouveau actives', (await actives()).length === 135);
} catch (e) { ko++; console.log('  ÉCHEC (erreur) :', e.message); }
console.log(ko ? `${ko} ÉCHEC(S), ${ok} contrôles réussis` : `OK : ${ok} contrôles réussis`);
process.exit(ko ? 1 : 0);
