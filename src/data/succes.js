// Succès du début de jeu (25/12/2026, docs/SUCCES.md) : 16 succès. Récompense réglée ICI (champs ecrous et boites).
// 26/12 (Louis : « les récompenses, faut qu'elles soient jaugées par rapport à l'effort fourni ») : des écrous selon
// l'effort (10 à 100 🔩, 505 🔩 en tout ; 100 🔩 = 1 boîte) et plus de boîte. Avant (1 boîte chacun) : __RECOMPENSES_AVANT_26_12. Liste de référence de l'Équilibreur : SUCCES dans tests/equilibrage/succes.mjs.
//   evt : compteur alimenté par les mêmes événements que les missions (src/missions.js, tutoriel exclu)
//   etat : condition lue dans la sauvegarde ('equipe' : pièces gagnées équipées ; 'emplacements' : une pièce gagnée pour
//          chaque emplacement ; 'doublon' : une pièce en 2 exemplaires)
export const PALIERS = ['Premiers tours', 'Ma première toupie', 'Ça tourne rond', 'Vieux briscard'];
export const SUCCES_26_12 = [
  { id: 'partie1', palier: 1, nom: 'Premier tour de piste', icone: '🎮', texte: 'Termine 1 partie', evt: 'partie', obj: 1, boites: 0, ecrous: 10 },
  { id: 'duel1', palier: 1, nom: 'Bing !', icone: '⚔️', texte: 'Gagne 1 duel', evt: 'duel', obj: 1, boites: 0, ecrous: 10 },
  { id: 'parfait1', palier: 1, nom: 'Dans le mille', icone: '🎯', texte: 'Réussis 1 lancer PARFAIT', evt: 'parfait', obj: 1, boites: 0, ecrous: 10 },
  { id: 'achats10', palier: 1, nom: 'Panier percé', icone: '🛒', texte: 'Achète 10 améliorations en partie', evt: 'achats', obj: 10, boites: 0, ecrous: 10 },
  { id: 'cafards150', palier: 2, nom: 'Gobe-gobelins', icone: '🧌', texte: 'Écrase 150 gobelins', evt: 'cafards', obj: 150, boites: 0, ecrous: 15 },
  { id: 'partie3', palier: 2, nom: 'Jamais deux sans trois', icone: '🎮', texte: 'Termine 3 parties', evt: 'partie', obj: 3, boites: 0, ecrous: 20 },
  { id: 'equipe3', palier: 2, nom: 'Mains dans le cambouis', icone: '🔧', texte: 'Équipe 3 pièces qui ne sont pas de départ', etat: 'equipe', obj: 3, boites: 0, ecrous: 20 },
  { id: 'emplacements6', palier: 2, nom: 'Adieu, toupie de série', icone: '🧩', texte: 'Possède une pièce gagnée pour les 6 emplacements', etat: 'emplacements', obj: 6, boites: 0, ecrous: 40 },
  { id: 'partie5', palier: 3, nom: 'Cinq sur cinq', icone: '🎮', texte: 'Termine 5 parties', evt: 'partie', obj: 5, boites: 0, ecrous: 30 },
  { id: 'dores3', palier: 3, nom: 'Pépites sur pattes', icone: '🍀', texte: 'Écrase 3 gobelins dorés (achète de la Chance)', evt: 'dores', obj: 3, boites: 0, ecrous: 20 },
  { id: 'doublon', palier: 3, nom: 'Double emploi', icone: '♻️', texte: 'Possède une pièce en 2 exemplaires', etat: 'doublon', obj: 1, boites: 0, ecrous: 30 },
  { id: 'top4', palier: 3, nom: 'La cour des grands', icone: '🏅', texte: 'Finis 1 fois dans les 4 premiers', evt: 'top4', obj: 1, boites: 0, ecrous: 20 },
  { id: 'duel15', palier: 4, nom: 'Cogneur', icone: '⚔️', texte: 'Gagne 15 duels', evt: 'duel', obj: 15, boites: 0, ecrous: 60 },
  { id: 'partie15', palier: 4, nom: 'Pilier de bureau', icone: '🎮', texte: 'Termine 15 parties', evt: 'partie', obj: 15, boites: 0, ecrous: 80 },
  { id: 'cafards2000', palier: 4, nom: 'Fléau des gobelins', icone: '🧌', texte: 'Écrase 2 000 gobelins', evt: 'cafards', obj: 2000, boites: 0, ecrous: 100 },
  { id: 'victoire1', palier: 4, nom: 'Le roi du bureau', icone: '🏆', texte: 'Gagne 1 partie', evt: 'victoire', obj: 1, boites: 0, ecrous: 30 },
];
// Ancien dosage (25/12) : 1 boîte mystère par succès, pas d'écrous
export const SUCCES = globalThis.__RECOMPENSES_AVANT_26_12 ? SUCCES_26_12.map(d => ({ ...d, boites: 1, ecrous: 0 })) : SUCCES_26_12; // 26/12 récompenses selon l'effort ; ancien dosage (fin de partie 80…10, 1 boîte par succès, tuto 3 boîtes, missions 10/20/20 + 1 pièce) : globalThis.__RECOMPENSES_AVANT_26_12 = true
