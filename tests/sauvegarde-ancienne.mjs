// 25/12 (Louis : une mise à jour ne doit jamais redemander le tutoriel ni effacer la progression) : une sauvegarde faite par une
// version déjà en ligne doit rester valable dans celle-ci. Lancé par outils/publier.mjs avant chaque publication.
// Ne PAS adapter l'exemple ci-dessous pour faire passer le test : il représente les joueurs actuels.
import assert from 'node:assert/strict';
const memoire = new Map();
globalThis.localStorage = { getItem: k => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)), removeItem: k => memoire.delete(k) };
globalThis.location = { hostname: 'toupieroyale.fr' };
const { DEPART } = await import('../src/data/pieces.js');
const { charger, sauver } = await import('../src/save.js');
const CLE = 'toupie-cafard-2-v1';
const ancienne = { epoque: '2026-11-29a', tutoFait: true, tutoRecompense: true, parties: 7, victoires: 2, ecrous: 340, monnaieVerifiee: 1, xp: 120, niveau: 3,
  boites: 2, collection: Object.fromEntries(Object.values(DEPART).map(id => [id, 2])), equipe: { ...DEPART }, bureaux: ['bois'], bureau: 'bois' };
const garder = ['tutoFait', 'tutoRecompense', 'parties', 'victoires', 'ecrous', 'xp', 'niveau', 'boites', 'collection'];
const controler = (attendu, quoi) => { const s = charger(); for (const c of garder) assert.deepEqual(s[c], attendu[c], `${quoi} : « ${c} » perdu par la mise à jour`); return s; };

memoire.set(CLE, JSON.stringify(ancienne));
const s = controler(ancienne, 'joueur habituel');
sauver(s); controler(ancienne, 'après un nouvel enregistrement');
// Tutoriel fini, aucune vraie partie jouée : le cas le plus fragile
const debutant = { ...ancienne, parties: 0, victoires: 0, xp: 0, niveau: 1, ecrous: 0 };
memoire.set(CLE, JSON.stringify(debutant)); controler(debutant, 'tutoriel fait, 0 partie');
// Nouveau joueur : le tutoriel est bien proposé
memoire.clear(); assert.ok(!charger().tutoFait, 'un jeu neuf doit proposer le tutoriel');
console.log('sauvegarde ancienne : gardée');
