// Contrôle de docs/supabase/compteur-debuts.sql (28/12/2026) et de son retrait sans toucher à Supabase : Postgres embarqué PGlite.
// Lancement : node outils/compteur-debuts-pglite.mjs D:/Outils/pglite
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { join, dirname } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const ici = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'supabase'), dossier = process.argv[2] || process.env.PGLITE_DIR;
if (!dossier) { console.error('Donne le dossier où @electric-sql/pglite est installé.'); process.exit(2); }
const { PGlite } = await import(pathToFileURL(createRequire(join(dossier, 'package.json')).resolve('@electric-sql/pglite')).href);
const db = new PGlite(), passer = n => db.exec(readFileSync(join(ici, n), 'utf8'));
const ligne = async () => { const r = (await db.query('select * from public.compteur_jour')).rows; assert.equal(r.length, 1); return Object.values(r[0]).slice(1).join(' '); };
const appeler = async (role, quoi, compte) => { await db.exec(`set role ${role}`); try { await db.query('select public.compter($1, $2)', [quoi, compte]); } finally { await db.exec('reset role'); } };
const refuse = (f, motif, nom) => assert.rejects(f, e => motif.test(e.message), nom);
const NOUVEAUX = ['nouveau', 'tutoriel', 'premiere'];
const droits = async () => { // appel permis à anon et authenticated seulement ; table fermée
  await refuse(() => appeler('autre', 'joueur', false), /permission denied/, 'autre rôle');
  for (const r of ['anon', 'authenticated']) for (const q of ['select * from public.compteur_jour', 'update public.compteur_jour set joueurs_avec_compte = 9', 'delete from public.compteur_jour'])
    { await db.exec(`set role ${r}`); await refuse(() => db.exec(q), /permission denied/, q); await db.exec('reset role'); }
};
await db.exec('create role anon; create role authenticated; create role autre; grant usage on schema public to anon, authenticated, autre;');
await passer('compteur.sql');
await appeler('anon', 'joueur', false); await appeler('authenticated', 'partie', true);
for (const q of NOUVEAUX) await refuse(() => appeler('anon', q, false), /quoi_inconnu/, q); console.log('OK avant le SQL : les nouveaux appels sont refusés, rien de compté');
assert.equal(await ligne(), '0 1 1 0');
await passer('compteur-debuts.sql'); assert.equal(await ligne(), '0 1 1 0 0 0 0 0 0 0'); console.log('OK installation : totaux et ordre gardés, 6 colonnes à 0');
await passer('compteur-debuts.sql'); assert.equal(await ligne(), '0 1 1 0 0 0 0 0 0 0'); console.log('OK rejouable');
await appeler('anon', 'joueur', false); await appeler('anon', 'joueur', true); await appeler('anon', 'partie', false); await appeler('anon', 'partie', null);
assert.equal(await ligne(), '1 2 1 2 0 0 0 0 0 0'); console.log('OK anciens appels');
for (const [i, q] of NOUVEAUX.entries()) { for (let k = 0; k <= i; k++) await appeler('anon', q, false); await appeler('authenticated', q, true); }
assert.equal(await ligne(), '1 2 1 2 1 1 1 2 1 3'); console.log('OK nouveaux appels, avec et sans compte');
for (const q of ['autre', '', null, 'NOUVEAU']) await refuse(() => appeler('anon', q, false), /quoi_inconnu/, String(q));
await droits(); assert.equal(await ligne(), '1 2 1 2 1 1 1 2 1 3'); console.log('OK quoi inconnu refusé, droits inchangés');
await db.exec('truncate public.compteur_jour'); await appeler('anon', 'premiere', false); assert.equal(await ligne(), '0 0 0 0 0 0 0 0 0 1'); console.log('OK premier appel du jour');
await passer('compteur-debuts-retrait.sql'); await appeler('anon', 'joueur', false); for (const q of NOUVEAUX) await refuse(() => appeler('anon', q, false), /quoi_inconnu/, q);
await droits(); assert.equal(await ligne(), '0 1 0 0 0 0 0 0 0 1'); console.log('OK retrait : données gardées, anciens appels bons');
await passer('compteur-debuts.sql'); await appeler('anon', 'nouveau', true); assert.equal(await ligne(), '0 1 0 0 1 0 0 0 0 1'); console.log('OK réinstallation'); console.log('✔ tout est bon'); await db.close();
