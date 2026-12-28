// Relevé anonyme des parties (28/12) : la ligne envoyée (contenu exact, aucun identifiant ni pseudo), l'interrupteur
// __SANS_RELEVE_PARTIES, le tutoriel ignoré, et aucun envoi hors de toupieroyale.fr (fetch remplacé : rien ne part).
//   node tests/releve-parties.mjs
import { noterArgent, noterAchat, ligneReleve, envoyerReleve, tailleServeur, TAILLE_MAX } from '../src/releve.js';
const res = []; const ok = (c, nom, d) => { res.push(!!c); console.log(`${c ? 'ok   ' : 'ÉCHEC'} ${nom}${c ? '' : '\n      ' + JSON.stringify(d)}`); };
const envois = []; globalThis.fetch = (url, o) => { envois.push({ url, o }); return Promise.resolve({ ok: true }); };
const partie = () => ({ active: true, manche: 0, pseudo: 'Toto', id: 'u-123', moi: { nom: 'Toto', id: 'u-123', place: 2, equipe: { base: 'base-standard', pointe: 'pointe-clou' }, nivPieces: { 'pointe-clou': 3 } },
  joueurs: [{ bot: false, nom: 'Toto' }, ...Array.from({ length: 7 }, (_, i) => ({ bot: true, nom: 'Bot' + i }))], bannies: ['feu', 'laser'] });

const p = partie();
noterArgent(p, 'cafards', 10); noterArgent(p, 'cafards', 4.4); noterArgent(p, 'revenu', 5); noterAchat(p, 'prime', 1.234, 12.6);
p.manche = 3; noterArgent(p, 'duel', 3); noterArgent(p, 'vol', 99); noterArgent(p, 'cafards', -5); noterArgent(p, 'cafards', NaN); noterAchat(p, 'veine>poids', 3.5, 20);
const l = ligneReleve(p, { place: 2, mode: 'normale', version: 'a1b2c3d4' });
ok(JSON.stringify(Object.keys(l)) === JSON.stringify(['version', 'mode', 'joueurs', 'vrais_joueurs', 'contre_bots', 'place', 'manche_fin', 'argent', 'achats', 'bannies', 'pieces']), 'clés exactes de la ligne', Object.keys(l));
ok(!/Toto|u-123|Bot0/.test(JSON.stringify(l)), 'ni pseudo ni identifiant dans la ligne', l);
ok(JSON.stringify(l.argent) === JSON.stringify([{ manche: 1, cafards: 14, revenu: 5 }, { manche: 4, duel: 3 }]), 'argent par manche et par source (entiers, sources inconnues et négatifs ignorés)', l.argent);
ok(JSON.stringify(l.achats) === JSON.stringify([{ stat: 'prime', points: 1.23, prix: 13, manche: 1 }, { stat: 'veine>poids', points: 3.5, prix: 20, manche: 4 }]), 'achats (stat, points, prix, manche)', l.achats);
ok(l.joueurs === 8 && l.vrais_joueurs === 1 && l.contre_bots === true && l.place === 2 && l.manche_fin === 4, 'joueurs, contre bots, place, manche de fin', l);
ok(JSON.stringify(l.pieces) === JSON.stringify([{ emplacement: 'base', id: 'base-standard', niveau: 1 }, { emplacement: 'pointe', id: 'pointe-clou', niveau: 3 }]) && l.bannies.join() === 'feu,laser', 'pièces, niveaux, stats bannies', l);
ok(ligneReleve({ ...partie(), manche: 150 }, { place: 1 }).manche_fin === 100 && ligneReleve(partie(), { place: 1 }).version === 'inconnue', 'manche plafonnée à 100, version inconnue en local');
// envoi : jamais hors de toupieroyale.fr
ok(envoyerReleve(p, { place: 2 }) === false && envois.length === 0, 'aucun envoi sans site (node)', envois);
for (const h of ['localhost', 'louisdeeguerry-dev.github.io', 'toupieroyale.fr.exemple.com', 'toupie-royale.pages.dev']) { globalThis.location = { hostname: h }; envoyerReleve(p, { place: 2 }); }
ok(envois.length === 0, 'aucun envoi en local, sur GitHub Pages, sur Cloudflare Pages ni sur une fausse adresse', envois.map(e => e.url));
globalThis.location = { hostname: 'toupieroyale.fr' };
ok(envoyerReleve(p, { place: 2, mode: 'normale', version: 'a1b2c3d4' }) === true && envois.length === 1, 'un envoi sur toupieroyale.fr');
const e = envois[0], corps = JSON.parse(e?.o.body || '{}');
ok(/\/rest\/v1\/rpc\/releve_ajouter$/.test(e.url) && e.o.method === 'POST' && e.o.keepalive === true && Object.keys(corps).join() === 'p_ligne' && JSON.stringify(corps.p_ligne) === JSON.stringify(ligneReleve(p, { place: 2, mode: 'normale', version: 'a1b2c3d4' })), 'adresse, keepalive, corps = la ligne seule', e);
ok(Object.keys(e.o.headers).sort().join() === 'Content-Type,apikey', 'en-têtes : seulement la clé publique (aucun jeton de compte)', Object.keys(e.o.headers));
// un envoi raté ne bloque rien
globalThis.fetch = () => Promise.reject(new Error('réseau coupé')); let jette = false; try { envoyerReleve(p, { place: 2 }); } catch { jette = true; }
globalThis.fetch = () => { throw new Error('fetch absent'); }; try { envoyerReleve(p, { place: 2 }); } catch { jette = true; }
await new Promise(r => setTimeout(r, 20)); ok(!jette, 'envoi raté : aucune erreur');
globalThis.fetch = (url, o) => { envois.push({ url, o }); return Promise.resolve({ ok: true }); };
// tutoriel et interrupteur
const t = { ...partie(), tuto: true }; noterArgent(t, 'cafards', 10); noterAchat(t, 'prime', 1, 1);
ok(!t.releve && envoyerReleve(t, { place: 1 }) === false && envois.length === 1, 'tutoriel : rien noté, rien envoyé');
const inactive = { ...partie(), active: false }; noterArgent(inactive, 'cafards', 10); ok(!inactive.releve, 'partie finie : plus rien noté');
globalThis.__SANS_RELEVE_PARTIES = true; const c = partie(); noterArgent(c, 'cafards', 10); noterAchat(c, 'prime', 1, 1);
ok(!c.releve && envoyerReleve(c, { place: 1 }) === false && envois.length === 1, '__SANS_RELEVE_PARTIES : rien noté, rien envoyé');
delete globalThis.__SANS_RELEVE_PARTIES;
// taille : au-delà de 16 Ko (mesure du serveur), la fiche est abandonnée sans erreur
ok(TAILLE_MAX === 16384 && tailleServeur({ a: 1, b: [1, 2] }) === '{"a": 1, "b": [1, 2]}'.length, 'taille mesurée comme le serveur (une espace après , et :)');
const g = partie(); for (let m = 0; m < 100; m++) { g.manche = m; for (const s of ['cafards', 'duel', 'revenu', 'interets', 'augmentes']) noterArgent(g, s, 12345678); }
for (let i = 0; i < 200; i++) noterAchat(g, 'veine>endurance', -123.45, 12345678);
const n0 = envois.length; let jette2 = false; try { ok(tailleServeur(ligneReleve(g, { place: 1 })) > TAILLE_MAX && envoyerReleve(g, { place: 1 }) === false && envois.length === n0, 'fiche de plus de 16 Ko : abandonnée, rien envoyé'); } catch { jette2 = true; }
ok(!jette2, 'fiche trop grosse : aucune erreur');
// interrupteurs séparés : __SANS_COMPTEUR_26_12 ne coupe plus le relevé (main.js)
const fsm = await import('node:fs'); const main = fsm.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const lf = main.split('\n').find(x => x.includes('envoyerReleve(partie'));
ok(lf && /if \(!globalThis\.__SANS_COMPTEUR_26_12\) compterPartie\(\); envoyerReleve\(/.test(lf) && !/__SANS_COMPTEUR_26_12 &&/.test(lf), 'le relevé a son interrupteur à lui seul', lf);
if (process.env.RELEVE_LIGNE) { const fs = await import('node:fs'); fs.writeFileSync(process.env.RELEVE_LIGNE, JSON.stringify(l)); }
console.log(res.every(Boolean) ? `tout est bon (${res.length})` : `${res.filter(x => !x).length} ÉCHEC(S) sur ${res.length}`); process.exit(res.every(Boolean) ? 0 : 1);
