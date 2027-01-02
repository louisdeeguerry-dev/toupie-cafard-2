// 27/12 : notes de mise à jour (bouton « 📜 Nouveautés » de l'accueil, src/notes-maj.js).
// La plus récente en PREMIER. date : AAAA-MM-JJ. Groupes : renforce 🟢, affaibli 🔴, modifie 🔵, nouveau ✨.
// Une ligne par changement, « avant → après » dans les unités que le joueur voit en jeu (valeur d'UN point, sauf mention).
// Valeurs de la note du 27/12 vérifiées avec effet() / calculer() (src/stats.js) et AMELIO.souffle.prix (src/data/boutique.js),
// sur a7e9dc3 (avant) et 5613bfc (après), et toujours vraies sur 1063e6c. Test : tests/notes-maj.mjs.
export const GROUPES_NOTES = [
  { id: 'renforce', icone: '🟢', fr: 'Renforcé', en: 'Buffed' },
  { id: 'affaibli', icone: '🔴', fr: 'Affaibli', en: 'Nerfed' },
  { id: 'modifie', icone: '🔵', fr: 'Modifié', en: 'Changed' },
  { id: 'nouveau', icone: '✨', fr: 'Nouveau', en: 'New' },
];

// 29/12 : la note du nouveau réglage n'apparaît que s'il est actif (index.html : partie d'essai seulement, en attendant les retours de Louis)
import { ECARTS, POUVOIRS_UNIQUES, TOILE_UNIQUE, TOILE_SANS_ROTATION, BLOCAGE_GOBELINS, NID_29_12, ECARTS_30_12 } from '../config.js';
import { PRIX_PROPRE, PIECES_31_12, TIRELIRE_31_12, CORRECTIONS_31_12, TOURBILLON_31_12, NID_CHANCE_31_12, LAMES_PRIX_31_12, CHANCE_01_01 } from './pieces.js';
import { DEMI_ACHATS } from './boutique.js';
// 31/12 : la note des groupes n'apparaît que là où le serveur les a ouverts (src/groupes.js le note à la connexion)
const GROUPES_OUVERTS = (() => { try { return !globalThis.__SANS_GROUPES_31_12 && localStorage.getItem('tc2-groupes') === '1'; } catch { return false; } })();
export const NOTES = [
  ...(!globalThis.__MES_CARTONS_AVANT_02_01 ? [{ // src/mesCartons.js
    id: '2027-01-02-mes-cartons', date: '2027-01-02',
    titre: { fr: 'Mes cartons', en: 'My boxes' },
    lignes: [
      { groupe: 'nouveau', fr: 'Accueil : un bouton 📦 Mes cartons dit combien tu en as, et un appui les ouvre', en: 'Home: a 📦 My boxes button shows how many you have, and one tap opens them' },
      { groupe: 'modifie', fr: 'Boutique : tes cartons à ouvrir sont tout en haut ; ceux en écrous et ceux en euros sont séparés', en: 'Shop: your boxes to open are at the very top; boxes for nuts and boxes for euros are now separate' },
    ],
  }] : []),
  ...(CHANCE_01_01 ? [{
    id: '2027-01-01-chance', date: '2027-01-01', // avant : globalThis.__CHANCE_AVANT_01_01
    titre: { fr: 'Chance', en: 'Luck' },
    lignes: [
      { groupe: 'affaibli', stat: 'veine', fr: 'Un point de Chance vaut moitié moins : un achat commun donne 3,5 % au lieu de 7 %, au même prix', en: 'A point of Luck is worth half as much: a common purchase gives 3.5% instead of 7%, for the same price' },
      { groupe: 'affaibli', stat: 'veine', fr: 'La Couronne à amulettes, le Fer à cheval et l\'Âme boussole donnent moitié moins de Chance. Leurs autres bonus et leurs malus ne changent pas', en: 'The three parts that give Luck (amulet crown, horseshoe core and compass core) give half as much. Their other bonuses and their penalties do not change' },
    ],
  }] : []),
  ...(LAMES_PRIX_31_12 && DEMI_ACHATS ? [{
    id: '2026-12-31-lames', date: '2026-12-31', // docs/LAMES-31-12.md ; avant : globalThis.__LAMES_PRIX_AVANT_31_12 et globalThis.__ACHATS_ENTIERS_AVANT_31_12
    titre: { fr: 'Demi-achats et prix des Lames', en: 'Half purchases and Blades price' },
    lignes: [
      { groupe: 'nouveau', fr: "Les six stats les plus chères s'achètent par moitié : Lames, Inertie, Traînée de feu, Blocage, Laser et Amplification. Chaque achat commun donne 1,5 point au lieu de 3, pour la moitié du prix", en: 'The six most expensive stats are bought by halves: Blades, Inertia, Fire trail, Block, Laser and Amplification. Each common purchase gives 1.5 points instead of 3, for half the price' },
      { groupe: 'modifie', fr: 'Deux moitiés de suite coûtent et donnent autant qu\'un achat entier', en: 'Two halves in a row cost and give as much as a whole purchase' },
      { groupe: 'affaibli', stat: 'lames', fr: "Les Lames coûtent plus cher : 3 points passent de 48 à 75 💰, donc 37 💰 le premier demi-achat. Un point fait toujours autant de dégâts", en: 'Blades cost more: 3 points go from 48 to 75 💰, so 37 💰 for the first half purchase. A point still deals as much damage' },
      { groupe: 'modifie', stat: 'lames', fr: "Les pièces suivent ce prix : celles qui donnent des Lames en donnent moins, et celles qui en retirent en retirent moins", en: 'Parts follow this price: those that give Blades give less, and those that take some away take less' },
    ],
  }] : []),
  ...(GROUPES_OUVERTS ? [{
    id: '2026-12-31-groupes', date: '2026-12-31',
    titre: { fr: 'Groupes entre amis', en: 'Friend groups' },
    lignes: [
      { groupe: 'nouveau', fr: 'Crée un groupe dans le chat : touche ＋, puis « Nouveau groupe », et parlez-vous à plusieurs, 8 au plus', en: 'Create a group in the chat: tap ＋, then “New group”, and talk together, up to 8 people' },
      { groupe: 'nouveau', fr: 'Chacun peut ajouter un de ses amis, couper le son du groupe ou le quitter avec le bouton 👥', en: 'Everyone can add one of their friends, mute the group or leave it with the 👥 button' },
    ],
  }] : []),
  ...(NID_CHANCE_31_12 ? [{
    id: '2026-12-31-nid-chance', date: '2026-12-31', // avant : globalThis.__NID_CHANCE_AVANT_31_12
    titre: { fr: 'Nid et Chance', en: 'Nest and Luck' },
    lignes: [
      { groupe: 'affaibli', stat: 'nid', fr: 'Le Nid coûte 2 fois plus cher : premier achat rare 4 → 8 💰. Il ajoute toujours autant de gobelins', en: 'Nest costs twice as much: first rare purchase 4 → 8 💰. It still adds as many goblins' },
      { groupe: 'affaibli', stat: 'veine', fr: 'La Chance monte moins vite : un achat commun donne 7 % au lieu de 10 %, au même prix', en: 'Luck rises slower: a common purchase gives 7% instead of 10%, for the same price' },
      { groupe: 'modifie', stat: 'nid', fr: 'Les pièces suivent le prix du Nid : celles qui en donnent en donnent moins, et celles qui en retirent en retirent moins', en: 'Parts follow the price of Nest: those that give some give less, and those that take some away take less' },
    ],
  }] : []),
  ...(CORRECTIONS_31_12 && TOURBILLON_31_12 ? [{
    id: '2026-12-31-stats', date: '2026-12-31', // docs/STATS-31-12.md ; avant : globalThis.__CORRECTIONS_AVANT_31_12 et globalThis.__TOURBILLON_AVANT_31_12
    titre: { fr: 'Inertie, Lames déployables et Tourbillon', en: 'Inertia, Deployable blades and Whirlwind' },
    lignes: [
      { groupe: 'affaibli', stat: 'inertie', fr: "L'Inertie coûte plus cher : premier achat commun 37 → 64 💰. Un point fait toujours le même effet", en: 'Inertia costs more: first common purchase 37 → 64 💰. A point still has the same effect' },
      { groupe: 'affaibli', stat: 'deploie', fr: 'Les Lames déployables coûtent plus cher : premier achat commun 19 → 30 💰. Un point fait toujours le même effet', en: 'Deployable blades cost more: first common purchase 19 → 30 💰. A point still has the same effect' },
      { groupe: 'modifie', stat: 'inertie', fr: "Les pièces suivent ces prix : celles qui donnent de l'Inertie ou des Lames déployables en donnent moins, et celles qui en retirent en retirent moins", en: 'Parts follow these prices: those that give Inertia or Deployable blades give less, and those that take some away take less' },
      { groupe: 'renforce', stat: 'tornade', fr: 'Le Tourbillon attire les gobelins 1,5 fois plus fort. Il ne les attire pas de plus loin', en: 'Whirlwind pulls goblins 1.5 times harder. It does not reach any further' },
    ],
  }] : []),
  ...(globalThis.__DUEL_FLUIDE_AVANT_31_12 ? [] : [{
    id: '2026-12-31-duel-fluide', date: '2026-12-31',
    titre: { fr: 'Duels en ligne plus fluides', en: 'Smoother online duels' },
    lignes: [
      { groupe: 'modifie', fr: "Duels entre joueurs : les toupies ne sautent plus quand la connexion perd des messages ou ralentit un instant", en: "Duels between players: tops no longer jump when the connection drops messages or slows down for a moment" },
      { groupe: 'modifie', fr: "Le duel garde sa vitesse normale même si le téléphone d'un des deux joueurs affiche peu d'images par seconde", en: "The duel keeps its normal speed even if one player's phone shows few frames per second" },
    ],
  }]),
  ...(globalThis.__SANS_CHOIX_BUILD_31_12 ? [] : [{
    id: '2026-12-31-choix-build', date: '2026-12-31',
    titre: { fr: 'Choisis ton build avant la partie', en: 'Choose your build before the game' },
    lignes: [
      { groupe: 'nouveau', fr: "Partie trouvée (normale et classée) : une fois tous les joueurs arrivés, chacun a 20 secondes pour choisir son build, en voyant sa toupie et ses stats", en: "Game found (normal and ranked): once every player is in, everyone has 20 seconds to choose a build, with the top and its stats on screen" },
      { groupe: 'nouveau', fr: "La partie part dès que tout le monde a validé. À la fin du temps, le build équipé est gardé", en: "The game starts as soon as everyone has confirmed. When time runs out, your equipped build is kept" },
    ],
  }]),
  ...(globalThis.__SANS_FOND_31_12 ? [] : [{
    id: '2026-12-31-alt-tab', date: '2026-12-31',
    titre: { fr: 'Change de fenêtre sans casser la partie', en: 'Switch windows without breaking the game' },
    lignes: [
      { groupe: 'modifie', fr: "Partie en ligne sur PC : si tu passes à une autre fenêtre, la partie continue normalement pour toi et pour les autres. Seul, elle t'attend comme avant", en: "Online game on PC: if you switch to another window, the game keeps going normally for you and everyone else. On your own, it still waits for you" },
      { groupe: 'modifie', fr: "Sur téléphone, le jeu se reconnecte tout de suite quand tu y reviens", en: "On a phone, the game reconnects as soon as you come back" },
      { groupe: 'modifie', fr: "Au retour : plus de lancer coincé, plus de sons joués tous à la fois, et la qualité de l'image ne baisse plus à cause de ton absence", en: "When you return: no more stuck launches, no more sounds playing all at once, and image quality no longer drops because you were away" },
    ],
  }]),
  ...(globalThis.__UN_SEUL_RELAIS_30_12 ? [] : [{
    id: '2026-12-31-ensemble', date: '2026-12-31', // avant : globalThis.__UN_SEUL_RELAIS_30_12
    titre: { fr: 'Jouer ensemble, sans rester bloqué', en: 'Play together without getting stuck' },
    lignes: [
      { groupe: 'modifie', fr: "Après « Partie trouvée », tous les joueurs qui ont accepté se retrouvent dans la même partie. Avant, l'un d'eux pouvait rester bloqué sur « En attente des autres joueurs »", en: 'After "Match found", every player who accepted joins the same game. Before, one of them could get stuck on "Waiting for the other players"' },
      { groupe: 'modifie', fr: 'Une courte coupure de connexion ne bloque plus la partie', en: 'A short connection drop no longer blocks the game' },
    ],
  }]),
  ...(globalThis.__ARENE_110_30_12 ? [] : [{
    id: '2026-12-31-arene', date: '2026-12-31', // avant : globalThis.__ARENE_110_30_12
    titre: { fr: "L'arène passe à 1 mètre", en: 'The arena is now 1 metre wide' },
    lignes: [
      { groupe: 'modifie', fr: "L'arène mesure 1 m au lieu de 1,10 m, contre les gobelins comme en duel : plus de rebonds et plus de contacts. Les toupies de base gardent leur taille", en: 'The arena is 1 m wide instead of 1.10 m, against goblins and in duels: more bounces and more contacts. Base tops keep their size' },
      { groupe: 'modifie', stat: 'diametre', fr: "Diamètre et Lames déployables : un point ajoute 9 % de moins, comme l'arène, dans la boutique et sur les pièces", en: 'Diameter and Deployable blades: a point adds 9% less, just like the arena, in the shop and on parts' },
    ],
  }]),
  ...(TIRELIRE_31_12 ? [{
    id: '2026-12-31-tirelire', date: '2026-12-31', // docs/TIRELIRE-31-12.md ; avant : globalThis.__TIRELIRE_AVANT_31_12
    titre: { fr: 'La Tirelire rapporte moins', en: 'Piggy Bank pays less' },
    lignes: [
      { groupe: 'affaibli', stat: 'tirelire', fr: "Un point de Tirelire ajoute 0,25 % d'intérêts au lieu de 0,96 %, dans la boutique, sur les pièces et dans les augmentes. Les 5 % de base et les prix ne changent pas", en: 'A Piggy Bank point adds 0.25% interest instead of 0.96%, in the shop, on parts and in augments. The base 5% and the prices stay the same' },
      { groupe: 'affaibli', stat: 'tirelire', piece: 'couronne-tirelire', fr: "Les meilleures pièces à Tirelire réunies, au niveau 5, montent à 20 % (avant : 63 %)", en: 'The best Piggy Bank parts together, at level 5, reach 20% (before: 63%)' },
    ],
  }] : []),
  ...(globalThis.__EFFETS_UN_PAR_UN_AVANT ? [] : [{
    id: '2026-12-31-fluidite', date: '2026-12-31',
    titre: { fr: 'Un jeu plus fluide', en: 'A smoother game' },
    lignes: [
      { groupe: 'modifie', fr: "Les combats pleins d'effets (Feu, Éclair, Toile) et les parties à 8 demandent moins de travail à ton appareil", en: "Fights full of effects (Fire, Lightning, Web) and 8-player games are lighter on your device" },
      { groupe: 'modifie', fr: "Le blocage au début d'une partie est nettement plus court", en: "The freeze at the start of a game is much shorter" },
      { groupe: 'nouveau', fr: "Si ton navigateur n'utilise pas ta carte graphique, le jeu te le dit et t'explique comment l'activer", en: "If your browser is not using your graphics card, the game tells you and explains how to turn it on" },
    ],
  }]),
  ...(PIECES_31_12 ? [{
    id: '2026-12-31-pieces', date: '2026-12-30', // docs/PIECES-X25-31-12.md ; avant : globalThis.__PIECES_AVANT_31_12
    titre: { fr: 'Des pièces bien plus marquées', en: 'Much bolder parts' },
    lignes: [
      { groupe: 'renforce', fr: "Aucune pièce ne perd de son bonus principal. La plupart le voient monter de 1,3 à 2,5 fois, et jusqu'à 4 ou 5 fois pour le Feu et le Tourbillon. Les malus grandissent aussi", en: "No part loses any of its main bonus. For most it grows 1.3 to 2.5 times, and up to 4 or 5 times for Fire and Whirlwind. Penalties grow too" },
      { groupe: 'renforce', stat: 'poids', piece: 'ame-enclume', fr: "Âme enclume au niveau 5 : + 20 g (avant : + 8,1 g)", en: "Anvil soul at level 5: + 20 g (before: + 8.1 g)" },
      { groupe: 'renforce', stat: 'blocage', piece: 'couronne-rempart', fr: "Couronne rempart au niveau 5 : 21,5 % de blocage (avant : 8,7 %)", en: "Rampart crown at level 5: 21.5% block (before: 8.7%)" },
      { groupe: 'renforce', stat: 'prime', piece: 'base-tirelire', fr: "Base tirelire au niveau 5 : 2,5 fois plus de Prime", en: "Piggy bank base at level 5: 2.5 times more Bounty" },
      { groupe: 'modifie', fr: "Élan, Rotation et Lames : leurs pièces restent proches d'avant, sinon trop de toupies ne feraient plus aucun dégât", en: "Momentum, Spin and Blades: their parts stay close to before, otherwise too many tops would deal no damage at all" },
    ],
  }] : []),
  ...(globalThis.__SANS_DOUBLE_POUCE ? [] : [{
    id: '2026-12-30-reacteurs', date: '2026-12-30',
    titre: { fr: 'Couronne à deux réacteurs', en: 'Twin-thruster crown' },
    lignes: [
      { groupe: 'nouveau', stat: 'pouces', fr: "Nouvelle pièce mythique, à trouver dans les boîtes mystère : la Couronne à deux réacteurs donne 2 Coups de pouce par lancer. En échange, la toupie devient minuscule et sa rotation s'use très vite", en: "New mythic part, found in mystery boxes: the Twin-thruster crown gives 2 Flicks per launch. In return, the top becomes tiny and its spin wears down very fast" },
      ...(globalThis.__CARRE_AVANT_30_12 ? [] : [{ groupe: 'modifie', fr: "Bords rebondissants : l'arène carrée est plus petite, elle a maintenant la même surface que le terrain de base", en: "Bouncy edges: the square arena is smaller, it now has the same area as the basic board" }]),
    ],
  }]),
  ...(ECARTS_30_12 ? [{
    id: '2026-12-30-equilibrage', date: '2026-12-30', // docs/GRAND-TABLEAU-30-12.md ; avant : globalThis.__ECARTS_AVANT_30_12
    titre: { fr: 'Grand équilibrage', en: 'Big balance update' },
    lignes: [
      { groupe: 'modifie', fr: "Au contact, l'écart avec la toupie de base (Lames, Poids, Élan, Rotation) compte × 7 (avant : × 2), et l'Inertie × 8 (avant : × 5)", en: "On contact, the gap with the base top (Blades, Weight, Momentum, Spin) counts × 7 (before: × 2), and Inertia × 8 (before: × 5)" },
      { groupe: 'renforce', stat: 'lames', fr: "Lames : un achat commun ajoute 2 dégâts par coup (avant : 0,4), et coûte 62 % plus cher", en: "Blades: a common purchase adds 2 damage per hit (before: 0.4), and costs 62% more" },
      { groupe: 'modifie', stat: 'elan', fr: "Élan : chaque achat donne 44 % de vitesse en moins et coûte 56 % plus cher, mais il compte plus au contact", en: "Momentum: each purchase gives 44% less speed and costs 56% more, but counts more on contact" },
      { groupe: 'affaibli', stat: 'pouce', fr: "Coup de pouce : 24 % de moins par achat, au même prix", en: "Flick: 24% less per purchase, at the same price" },
      { groupe: 'modifie', stat: 'puissance', fr: "Rotation : coûte 15 % plus cher, et compte plus au contact", en: "Spin: costs 15% more, and counts more on contact" },
      { groupe: 'modifie', stat: 'inertie', fr: "Inertie : coûte 11 % plus cher, et protège plus dans les chocs", en: "Inertia: costs 11% more, and protects more in collisions" },
      { groupe: 'renforce', stat: 'endurance', fr: "Perte de vitesse : chaque achat en retire 74 % de plus, et coûte moitié moins cher", en: "Spin loss: each purchase removes 74% more, and costs half as much" },
      { groupe: 'renforce', stat: 'laser', fr: "Laser : 58 % plus fort, au même prix", en: "Laser: 58% stronger, at the same price" },
      { groupe: 'renforce', stat: 'feu', fr: "Traînée de feu : 44 % de feu en plus par achat, au même prix", en: "Fire Trail: 44% more per purchase, at the same price" },
      { groupe: 'renforce', stat: 'arc', fr: "Arc électrique : 15 % plus fort, au même prix", en: "Electric Arc: 15% stronger, at the same price" },
      { groupe: 'renforce', stat: 'toile', fr: "Lance-toile : 53 % plus fort, au même prix", en: "Web Shooter: 53% stronger, at the same price" },
      { groupe: 'renforce', stat: 'souffle', fr: "Second souffle : 26 % plus fort, au même prix", en: "Second Wind: 26% stronger, at the same price" },
      { groupe: 'affaibli', stat: 'deploie', fr: "Lames déployables : 30 % de portée en moins par achat, au même prix", en: "Folding Blades: 30% less reach per purchase, at the same price" },
      { groupe: 'renforce', stat: 'prime', fr: "Prime : 60 % de plus par achat, au même prix", en: "Bounty: 60% more per purchase, at the same price" },
      { groupe: 'renforce', stat: 'chance', fr: "Trèfle doré : 68 % de plus par achat, au même prix", en: "Golden Clover: 68% more per purchase, at the same price" },
      { groupe: 'renforce', stat: 'combo', fr: "Combo : 80 % de plus par achat, au même prix", en: "Combo: 80% more per purchase, at the same price" },
      { groupe: 'renforce', stat: 'tirelire', fr: "Tirelire : 2,2 fois plus par achat, au même prix", en: "Piggy Bank: 2.2 times as much per purchase, at the same price" },
      { groupe: 'renforce', stat: 'precision', fr: "Précision : coûte 16 % moins cher", en: "Precision: costs 16% less" },
      { groupe: 'renforce', stat: 'nid', fr: "Nid : coûte moitié moins cher en boutique (rien ne change dans les pièces)", en: "Nest: costs half as much in the shop (nothing changes in parts)" },
      { groupe: 'modifie', fr: "Pièces : les bonus et les malus de Lames, Poids, Élan et Rotation sont plus petits, car chaque point compte plus au contact ; ceux de Blocage et de Perte de vitesse sont plus grands ; les autres suivent les nouveaux prix", en: "Parts: Blades, Weight, Momentum and Spin bonuses and penalties are smaller, since each point counts more on contact; Block and Spin loss ones are bigger; the others follow the new prices" },
    ],
  }] : []),
  ...(globalThis.__CHAT_AVANT_30_12 || globalThis.__COMMUNAUTE_AVANT_30_12 ? [] : [{
    id: '2026-12-30-chat', date: '2026-12-30', // 30/12 au soir (Louis) : src/chatOnglets.js
    titre: { fr: 'Le chat partout', en: 'Chat everywhere' },
    lignes: [{ groupe: 'nouveau', fr: "Le chat s'ouvre avec 💬 dans une petite fenêtre transparente, sur l'accueil et même en pleine partie", en: "Chat opens with 💬 in a small see-through window, on the home screen and even mid-game" },
      { groupe: 'nouveau', fr: "Un onglet par ami : ferme-le avec ✕, il revient au prochain message", en: "One tab per friend: close it with ✕, it comes back with the next message" },
      ...(globalThis.__CHAT_FIXE_30_12 ? [] : [{ groupe: 'nouveau', fr: "Déplace le chat par sa barre du haut, étire-le par le coin, et règle sa transparence et la taille du texte avec ⚙️", en: "Drag the chat by its top bar, stretch it from the corner, and set its transparency and text size with ⚙️" }])],
  }]),
  {
    id: '2026-12-30-communaute', date: '2026-12-30', // 30/12 (Louis) : src/communaute.js
    titre: { fr: 'Communauté', en: 'Community' },
    lignes: [{ groupe: 'nouveau', fr: "Nouvel onglet « Communauté » sur l'accueil : écris à tes amis et discute dans le chat général (il faut un compte)", en: "New “Community” tab on the home screen: message your friends and talk in the general chat (account required)" },
      ...(globalThis.__SANS_ACCEPTER_30_12 ? [] : [{ groupe: 'nouveau', fr: "Parties normales et classées : la recherche continue pendant que tu vas dans les menus. Quand la partie est trouvée, tu as 10 secondes pour l'accepter ou la refuser. Compare le numéro de partie avec tes amis pour savoir si vous êtes ensemble", en: "Normal and ranked games: the search keeps going while you browse the menus. When a game is found, you have 10 seconds to accept or decline. Compare the game number with your friends to see if you're in the same one" }]),
      ...(globalThis.__SANS_PRESENCE_30_12 ? [] : [{ groupe: 'nouveau', fr: "Tu vois quels amis sont en ligne. Pour ne pas le montrer, décoche la case dans l'onglet Amis", en: "See which friends are online. To hide yourself, untick the box in the Friends tab" }]),
      ...(TOILE_SANS_ROTATION ? [{ groupe: 'modifie', stat: 'toile', fr: "Toile : elle freine seulement le déplacement d'une toupie, elle ne lui fait plus perdre de rotation", en: 'Web: it only slows how fast a top moves, it no longer makes it lose spin' }] : []),
      ...(globalThis.__SANS_RETARD_30_12 ? [] : [{ groupe: 'modifie', fr: "Partie trouvée : un joueur dont la connexion est lente entre quand même dans la partie, au lieu de rester bloqué sur l'attente", en: 'Match found: a player with a slow connection now joins the game instead of being stuck on the waiting screen' }]),
      ...(globalThis.__SANS_CHAT_DEFI_30_12 ? [] : [{ groupe: 'modifie', fr: "Le chat est aussi là sur l'écran « Défier un ami », en attendant tes amis", en: 'The chat is now also available on the "Challenge a friend" screen while you wait for your friends' }]),
      ...(globalThis.__SANS_MESSAGE_RECU_30_12 ? [] : [{ groupe: 'nouveau', fr: "Un ami t'écrit ? Un petit son et un éclat sur le chat te préviennent, et le début du message s'affiche dans les menus", en: "A friend writes to you? A soft sound and a glow on the chat let you know, and the start of the message shows up in the menus" }]),
      { groupe: 'nouveau', fr: "Un message te gêne ? Tu peux le signaler 🚩 ou bloquer le joueur 🚫", en: "Is a message upsetting? You can report it 🚩 or block the player 🚫" }],
  },
  ...(globalThis.__SANS_DEGATS_GOBELINS ? [] : [{
    id: '2026-12-30-degats', date: '2026-12-30',
    titre: { fr: 'Dégâts affichés', en: 'Damage shown' },
    lignes: [{ groupe: 'nouveau', fr: "Contre les gobelins, chaque coup, éclair, laser ou brûlure affiche les dégâts infligés", en: "Against goblins, every hit, lightning bolt, laser or burn shows the damage dealt" }],
  }]),
  ...(globalThis.__MULTI_AVANT_29_12 ? [] : [{
    id: '2026-12-29-multi', date: '2026-12-29',
    titre: { fr: 'Multi-lancer', en: 'Multi-launch' },
    lignes: [{ groupe: 'modifie', stat: 'multi', fr: "Multi-lancer : toujours en vente entre les manches, à côté des 4 offres. La première toupie en plus coûte 600 💰 (avant : 400 💰, dans une offre très rare). Les réductions de boutique ne s'y appliquent pas", en: "Multi-launch: always for sale between rounds, next to the 4 offers. The first extra top costs 600 💰 (before: 400 💰, in a very rare offer). Shop discounts do not apply to it" }],
  }]),
  ...(globalThis.__COUPS_AVANT_29_12 ? [] : [{
    id: '2026-12-29-reglage', date: '2026-12-29', // 29/12 : docs/REGLAGE-29-12.md ; interrupteurs __COUPS_AVANT_29_12, __DEGATS_ACHAT_AVANT_29_12, __PIECES_FORCE_AVANT_29_12
    titre: { fr: 'Équilibrage', en: 'Balance' },
    lignes: [
      { groupe: 'modifie', fr: "Tous les coups font 15 % de dégâts en plus, contre les gobelins comme contre les toupies", en: "All hits deal 15% more damage, against goblins and tops alike" },
      ...(BLOCAGE_GOBELINS ? [{ groupe: 'renforce', stat: 'blocage', fr: "Blocage : marche aussi contre les gobelins, un contact bloqué ne fait plus perdre de vitesse de rotation", en: "Block: also works against goblins, a blocked contact no longer costs any spin" }] : []),
        ...(PRIX_PROPRE.blocage === 2.5 ? [{ groupe: 'affaibli', stat: 'blocage', fr: "Blocage : coûte 2,5 fois plus cher, et ses pièces en donnent moins ; chaque point donne autant qu'avant", en: "Block: costs 2.5 times as much, and its parts give less of it; each point gives as much as before" }] : []),
        ...(PRIX_PROPRE.inertie >= 1.8 ? [{ groupe: 'affaibli', stat: 'inertie', fr: "Inertie : coûte 1,8 fois plus cher, et ses pièces en donnent moins ; chaque point donne autant qu'avant", en: "Inertia: costs 1.8 times as much, and its parts give less of it; each point gives as much as before" }] : []),
      ...(NID_29_12 ? [{ groupe: 'modifie', stat: 'nid', fr: "Nid : un gobelin compte deux fois plus. Il coûte deux fois plus cher en boutique, et les pièces qui en retirent en retirent deux fois moins pour les mêmes bonus ; celles qui en ajoutent en donnent deux fois moins. Il reste toujours au moins 5 gobelins", en: "Nest: each goblin counts twice as much. It costs twice as much in the shop, and parts that remove goblins remove half as many for the same bonuses; parts that add goblins add half as many. At least 5 goblins always remain" }] : []),
      ...(ECARTS.attaque === 1 ? [] : [{ groupe: 'modifie', fr: "Au contact, les différences de stats se voient plus : Lames, Poids, Élan et Rotation comptent deux fois plus qu'avant au-dessus ou au-dessous de la toupie de base, l'Inertie cinq fois plus dans les chocs, contre un gobelin comme contre une toupie", en: "On contact, stat differences show more: Blades, Weight, Momentum and Spin count twice as much as before above or below the base top, Inertia five times as much in collisions, against a goblin just as against a top" }]),
      ...(POUVOIRS_UNIQUES ? [{ groupe: 'modifie', fr: "Arc électrique, Laser et Traînée de feu font les mêmes dégâts à une toupie qu'à un gobelin : en duel, environ 50 % de plus pour l'Arc et le Feu, 20 % de plus pour le Laser", en: "Electric Arc, Laser and Fire Trail deal the same damage to a top as to a goblin: in duels, about 50% more for Arc and Fire, 20% more for Laser" }] : []),
      ...(TOILE_UNIQUE ? [{ groupe: 'modifie', stat: 'toile', fr: "Toile : ralentit un gobelin et une toupie de la même façon, plus la toile est forte, plus elle ralentit ; un premier achat ralentit un gobelin autant qu'avant", en: "Web: slows a goblin and a top in the same way, the stronger the web, the more it slows; a first purchase slows a goblin as much as before" }] : []),
      { groupe: 'modifie', stat: 'elan', fr: "Élan : chaque achat donne environ moitié moins, et coûte environ moitié moins cher", en: "Momentum: each purchase gives about half as much, and costs about half as much" },
      { groupe: 'modifie', stat: 'puissance', fr: "Rotation : chaque achat donne 61 % de moins, et coûte 57 % moins cher", en: "Spin: each purchase gives 61% less, and costs 57% less" },
      { groupe: 'modifie', stat: 'lames', fr: "Lames : chaque achat donne 21 % de plus, et coûte 60 % plus cher", en: "Blades: each purchase gives 21% more, and costs 60% more" },
      { groupe: 'affaibli', stat: 'poids', fr: "Poids : il coûte 50 % plus cher ; ce que donne chaque achat ne change pas", en: "Weight: costs 50% more; what each purchase gives is unchanged" },
      { groupe: 'modifie', fr: "Pièces : 25 % de bonus et de malus en plus", en: "Parts: 25% more bonus and more malus" },
    ],
  }]),
  {
    id: '2026-12-29-notifications', date: '2026-12-29', // 29/12 (Louis) : src/notifications.js ; globalThis.__NOTIFS_INSTALLE_SEULEMENT = ancien bandeau
    titre: { fr: 'Rappel des missions', en: 'Mission reminder' },
    lignes: [
      { groupe: 'nouveau', fr: 'Le jeu te demande une fois si tu veux un rappel pour tes missions du jour : au plus un par jour, vers 18 h, seulement si tu n\'as pas joué. Tu peux changer d\'avis dans les Réglages', en: 'The game asks you once if you want a reminder for your daily missions: at most one a day, around 6 pm, only if you haven\'t played. You can change your mind in Settings' },
    ],
  },
  {
    id: '2026-12-29-argent-etape-6', date: '2026-12-29', // 29/12 (Louis) : HAUSSE_APRES_PALIERS (src/config.js) ; globalThis.__ARGENT_FIXE_ETAPE_6 = ancien jeu
    titre: { fr: 'Argent des gobelins', en: 'Goblin money' },
    lignes: [
      { groupe: 'renforce', fr: 'Après l\'étape 6, l\'argent des gobelins monte encore de 1 % par étape (avant : plus de hausse)', en: 'After stage 6, goblin money still goes up by 1% per stage (before: no further rise)' },
    ],
  },
  {
    id: '2026-12-29-chocs-pieces', date: '2026-12-29', // 29/12 (Louis) : __CHOCS_AVANT_29_12 (src/physics.js) et __PIECES_PLANCHER_AVANT_29_12 (src/data/pieces.js) = ancien jeu
    titre: { fr: 'Chocs et pièces', en: 'Clashes and parts' },
    lignes: [
      { groupe: 'modifie', stat: 'poids', fr: 'Chocs entre toupies adverses : elles se renvoient comme deux boules de billard. De face, la plus légère repart plus vite, la plus lourde moins vite', en: 'Clashes between opposing tops: they bounce off like two billiard balls. Head-on, the lighter one leaves faster, the heavier one slower' },
      { groupe: 'modifie', fr: 'Pièces : le total d\'une stat peut descendre sous 0. Tes achats remboursent d\'abord ce manque', en: 'Parts: a stat\'s total can drop below 0. Your purchases make up that shortfall first' },
    ],
  },
  {
    id: '2026-12-29-jauge', date: '2026-12-29', // 29/12 (Louis) : src/physics.js, partJauge ; src/launcher.js, trait ; globalThis.__ROTATION_JAUGE_AVANT_29_12 = ancienne rotation
    titre: { fr: 'Jauge de lancer', en: 'Launch gauge' },
    lignes: [
      { groupe: 'affaibli', stat: 'puissance', fr: 'Lancer loin du parfait : la toupie perd maintenant autant de rotation que de vitesse. Au plus loin : 74 % → 58 % de sa rotation', en: 'Launching far from perfect: the top now loses as much spin as speed. At the furthest: 74% → 58% of its spin' },
      { groupe: 'nouveau', stat: 'precision', fr: 'Sans zone parfaite (Précision trop basse), un trait bleu montre où viser : lâche dessus pour un lancer à 100 %, sans le bonus', en: 'With no perfect zone (Precision too low), a blue line shows where to aim: release on it for a 100% launch, without the bonus' },
    ],
  },
  {
    id: '2026-12-29-parfait', date: '2026-12-28', // 29/12 (Louis) : COMBAT.FACTEUR_PARFAIT 1,25 → 1,1 ; globalThis.__PARFAIT_25_AVANT_29_12 = ancien jeu
    titre: { fr: 'Lancer parfait', en: 'Perfect launch' },
    lignes: [
      { groupe: 'affaibli', stat: 'precision', fr: 'Lancer parfait : bonus de vitesse et de rotation +25 % → +10 %', en: 'Perfect launch: speed and spin bonus +25% → +10%' },
    ],
  },
  {
    id: '2026-12-29-amis', date: '2026-12-28', // 28/12 (Louis) : src/amis.js et src/tutoPouce.js
    titre: { fr: 'Amis par pseudo', en: 'Friends by username' },
    lignes: [
      { groupe: 'nouveau', fr: 'Entre amis : avec un compte, ajoute un ami en tapant son pseudo, puis invite-le dans ton salon (il rejoint sans taper de code)', en: 'With friends: with an account, add a friend by typing their username, then invite them to your lobby (they join without typing a code)' },
      { groupe: 'nouveau', fr: 'Tutoriel : au premier lancer, le jeu fait une pause et montre le geste du Coup de pouce', en: 'Tutorial: on the first launch, the game pauses and shows the Flick gesture' },
    ],
  },
  {
    id: '2026-12-29-feu-prix', date: '2026-12-28', // 28/12 : PRIX_PROPRE.feu 2 → 2,6 (docs/FEU-PRIX.md), valeur du point inchangée ; globalThis.__FEU_PRIX_AVANT_28_12 = ancien prix
    titre: { fr: 'Traînée de feu', en: 'Fire trail' },
    lignes: [
      { groupe: 'affaibli', stat: 'feu', fr: 'Traînée de feu : elle coûte 30 % plus cher en boutique ; ce que donne chaque achat ne change pas', en: 'Fire trail: costs 30% more in the shop; what each purchase gives is unchanged' },
    ],
  },
  {
    id: '2026-12-29-lames-zero', date: '2026-12-28', // 28/12 (Louis) : src/physics.js, ouvertureLames ; globalThis.__LAMES_ZERO_AVANT_28_12 = ancien jeu
    titre: { fr: 'Lames déployables', en: 'Folding blades' },
    lignes: [
      { groupe: 'modifie', stat: 'deploie', fr: 'Lames déployables : elles se referment complètement au moment où la toupie tombe (avant, elles restaient ouvertes d\'un quart). Même portée au lancer normal à fond, un peu plus au lancer parfait, moins quand la toupie ralentit. Plus d\'Équilibre les garde ouvertes plus longtemps', en: 'Folding blades: they now close completely at the moment the top falls (before, they stayed a quarter open). Same reach on a normal full launch, a little more on a perfect launch, less as the top slows down. More Balance keeps them open longer' },
    ],
  },
  {
    id: '2026-12-29-critique-partout', date: '2026-12-28', // 28/12 (Louis) : src/physics.js, globalThis.__CRIT_CONTACT_SEUL_28_12 = ancien jeu ; prix propre × 1,5, valeur du point inchangée
    titre: { fr: 'Coup critique', en: 'Critical hit' },
    lignes: [
      { groupe: 'renforce', stat: 'critique', fr: 'Coup critique : les éclairs, le laser, la traînée de feu et, en duel, la toile peuvent aussi faire des critiques, avec la même chance que tes coups (une toile critique freine plus fort)', en: 'Critical hit: lightning, laser, the fire trail and, in duels, webs can now land critical hits too, with the same chance as your hits (a critical web slows harder)' },
      { groupe: 'renforce', stat: 'amplification', fr: 'Amplification : un coup critique double aussi les dégâts en plus (à 100 % de critique, coup et bonus sont doublés)', en: 'Amplification: a critical hit now doubles the extra damage too (at 100% critical, the hit and the bonus are doubled)' },
      { groupe: 'affaibli', stat: 'critique', fr: 'Coup critique : il coûte 1,5 fois plus cher en boutique ; ce que donne chaque achat ne change pas', en: 'Critical hit: costs 1.5 times more in the shop; what each purchase gives is unchanged' },
    ],
  },
  {
    id: '2026-12-29-installer-pc', date: '2026-12-28', // 28/12 soir : src/installer.js (accueil) et src/missions.js (pastille)
    titre: { fr: 'Le jeu sur ton PC', en: 'The game on your PC' },
    lignes: [
      { groupe: 'modifie', stat: 'amplification', fr: 'Amplification : nouvelle animation, les éclairs partent de la toupie et tout se décharge au moment du coup', en: 'Amplification: new animation, lightning comes out of the top and everything discharges on the hit' },
      { groupe: 'nouveau', fr: 'Sur PC, un bouton « Installer le jeu » à l\'accueil : le jeu a son icône et sa propre fenêtre', en: 'On PC, an “Install the game” button on the home screen: the game gets its own icon and window' },
      { groupe: 'modifie', fr: 'Missions du mois : une mission réussie ne laisse plus un « 1 » impossible à enlever', en: 'Monthly missions: a completed mission no longer leaves a “1” you can\'t clear' },
    ],
  },
  {
    id: '2026-12-29-pouce-elan', date: '2026-12-28', // 28/12 soir : POINT.pouce 3,8 → 1,5 et prix propre × 0,39 (POUCE_AVANT_ELAN, src/data/pieces.js) ; les pièces gardent leur effet
    titre: { fr: 'Coup de pouce', en: 'Flick' },
    lignes: [
      { groupe: 'modifie', stat: 'pouce', fr: 'Coup de pouce : un achat donne +12,2 cm/s au lieu de +30,9 (+43 % au lieu de +108 %, comme l\'Élan), et coûte moins cher : 19 → 8 💰, 54 → 21 💰, 105 → 41 💰, 172 → 67 💰', en: 'Flick: one purchase gives +12.2 cm/s instead of +30.9 (+43% instead of +108%, like Momentum), and costs less: 19 → 8 💰, 54 → 21 💰, 105 → 41 💰, 172 → 67 💰' },
    ],
  },
  {
    id: '2026-12-29-pieces-24', date: '2026-12-28', // 28/12 : docs/NOUVELLES-PIECES-28-12.md (PIECES_28_12, src/data/pieces.js)
    titre: { fr: '24 nouvelles pièces', en: '24 new parts' },
    lignes: [
      { groupe: 'modifie', fr: 'Pièces plus marquées : jusqu\'à 53 % de bonus en plus, et autant de malus en plus', en: 'Stronger-flavoured parts: up to 53% more bonuses, and just as many more drawbacks' }, // BUDGET_POINTS 1,6 → 2,452272 (src/data/pieces.js) ; aucune pièce ne baisse
      { groupe: 'nouveau', fr: '24 nouvelles pièces dans les boîtes mystère : 5 bases, 5 couronnes, 4 pointes, 5 âmes, 3 engrenages et 2 ressorts', en: '24 new parts in mystery boxes: 5 bases, 5 crowns, 4 tips, 5 souls, 3 gears and 2 springs' },
      { groupe: 'nouveau', fr: 'Les premières pièces avec de l\'Amplification (6 pièces). Comme toutes les pièces, chacune a autant de malus que de bonus : elle change ta façon de jouer', en: 'The first parts with Amplification (6 parts). Like every part, each one has as many drawbacks as bonuses: it changes how you play' },
    ],
  },
  {
    id: '2026-12-29-recompenses-rang', date: '2026-12-28', // src/recompensesRang.js (montants : RECOMPENSES)
    titre: { fr: 'Récompenses de fin de mois', en: 'End-of-month rewards' },
    lignes: [
      { groupe: 'nouveau', fr: 'Classée : à la fin de décembre et de janvier, ton rang final te rapporte une récompense : Carton 30 🔩, Bois 50 🔩, Bronze 70 🔩, Argent 1 boîte, Or 2 boîtes, Platine 3 boîtes, Diamant 450 🔩, Maître de la Toupie 600 🔩', en: 'Ranked: at the end of December and January, your final rank earns a reward: Cardboard 30 🔩, Wood 50 🔩, Bronze 70 🔩, Silver 1 box, Gold 2 boxes, Platinum 3 boxes, Diamond 450 🔩, Top Master 600 🔩' },
      { groupe: 'nouveau', fr: 'Bouton « Récompenses » dans l\'écran Classée : la liste des récompenses par rang et la date de fin du mois. La récompense arrive à ta prochaine visite, une fois par compte', en: '"Rewards" button on the Ranked screen: the rewards for each rank and the end-of-month date. The reward arrives on your next visit, once per account' },
    ],
  },
  {
    // Valeurs vérifiées avec effet() et AMELIO[...].prix : tests/notes-maj.mjs. Mesures : docs/EQUILIBRAGE-28-12.md
    id: '2026-12-28-equilibrage-3', /* « -2 » : Laser ; « -3 » : même force de coup ; la note redevient non lue à chaque ajout */ date: '2026-12-28',
    titre: { fr: 'Équilibrage du 28 décembre', en: 'December 28 balance update' },
    lignes: [
      { groupe: 'renforce', stat: 'souffle', fr: "Second souffle : prix ÷ 3 (1er achat 12 → 4 💰, 2e 21 → 7 💰, 3e 33 → 11 💰) ; effet par point +0,15 % → +0,091 % de rotation au 1er gobelin. À argent égal, il rend plus qu'avant", en: "Second wind: price ÷ 3 (1st purchase 12 → 4 💰, 2nd 21 → 7 💰, 3rd 33 → 11 💰); effect per point +0.15% → +0.091% spin on the 1st goblin. For the same money, it gives more than before" },
      { groupe: 'affaibli', stat: 'puissance', fr: "Rotation : prix × 3 (1er achat 4 → 12 💰, 2e 7 → 21 💰, 3e 11 → 33 💰), effet inchangé", en: "Spin: price × 3 (1st purchase 4 → 12 💰, 2nd 7 → 21 💰, 3rd 11 → 33 💰), same effect" },
      { groupe: 'affaibli', stat: 'laser', fr: "Laser : prix × 3 (1er achat 4 → 12 💰, 2e 7 → 21 💰, 3e 11 → 33 💰), effet inchangé", en: "Laser: price × 3 (1st purchase 4 → 12 💰, 2nd 7 → 21 💰, 3rd 11 → 33 💰), same effect" },
      { groupe: 'affaibli', stat: 'feu', fr: "Traînée de feu : prix × 2 (1er achat 4 → 8 💰, 2e 7 → 14 💰, 3e 11 → 22 💰), effet inchangé", en: "Fire trail: price × 2 (1st purchase 4 → 8 💰, 2nd 7 → 14 💰, 3rd 11 → 22 💰), same effect" },
      { groupe: 'affaibli', stat: 'amplification', fr: "Amplification : prix × 1,5 (1er achat 8 → 12 💰, 2e 14 → 21 💰, 3e 22 → 33 💰), effet inchangé", en: "Amplification: price × 1.5 (1st purchase 8 → 12 💰, 2nd 14 → 21 💰, 3rd 22 → 33 💰), same effect" },
      { groupe: 'affaibli', stat: 'precision', fr: "Précision : prix × 1,25 (1er achat 8 → 10 💰, 2e 14 → 18 💰, 3e 22 → 28 💰), effet inchangé", en: "Precision: price × 1.25 (1st purchase 8 → 10 💰, 2nd 14 → 18 💰, 3rd 22 → 28 💰), same effect" },
      { groupe: 'affaibli', stat: 'poids', fr: "Poids : +4,4 → +2,9 g par point", en: "Weight: +4.4 → +2.9 g per point" },
      { groupe: 'affaibli', stat: 'lames', fr: "Lames : +0,09 → +0,052 dégât par coup en duel, par point", en: "Blades: +0.09 → +0.052 damage per hit in duels, per point" },
      { groupe: 'affaibli', stat: 'critique', fr: "Coup critique : +2,2 % → +1,4 % de chance par point", en: "Critical hit: +2.2% → +1.4% chance per point" },
      { groupe: 'affaibli', stat: 'arc', fr: "Arc électrique : −10 % de dégâts par point", en: "Electric arc: −10% damage per point" },
      { groupe: 'affaibli', stat: 'blocage', fr: "Blocage : +1,5 % → +1,4 % de coups bloqués par point", en: "Block: +1.5% → +1.4% of hits blocked per point" },
      { groupe: 'modifie', fr: "Même force de coup en duel et contre les gobelins : les dégâts contre les gobelins montent de 18 %, et leur vie d'autant (3 → 3,5 PV à la 1re manche). Ils sont aussi longs à battre qu'avant", en: "Same hit strength in duels and against goblins: damage against goblins goes up by 18%, and so does their health (3 → 3.5 HP in round 1). They take just as long to beat as before" },
      { groupe: 'modifie', fr: "Âme de flamme, Base à braises et Pointe en silex : leur seul malus est maintenant le Poids, elles rendent la toupie plus légère", en: "Flame soul, Ember base and Flint tip: their only penalty is now Weight, they make the top lighter" },
      { groupe: 'modifie', fr: "Pièces : 45 autres pièces ajustées aux nouveaux prix, pour que leurs bonus et leurs malus se valent toujours", en: "Parts: 45 other parts adjusted to the new prices, so their bonuses and penalties are still worth the same" },
    ],
  },
  {
    id: '2026-12-28', date: '2026-12-28',
    titre: { fr: 'Classement par mois et concours', en: 'Monthly leaderboard and contest' },
    lignes: [
      { groupe: 'nouveau', fr: 'Classée : à la fin de chaque mois, chacun garde la moitié de ses points. Première fois le 31 janvier', en: 'Ranked: at the end of each month, everyone keeps half of their points. First time on January 31' },
      { groupe: 'nouveau', fr: 'Concours : le premier du classement le 28 février gagne 100 € (règlement dans l\'écran Classée)', en: 'Contest: whoever is first in the leaderboard on February 28 wins €100 (rules on the Ranked screen)' },
    ],
  },
  {
    id: '2026-12-27', date: '2026-12-27',
    titre: { fr: 'Équilibrage du 27 décembre', en: 'December 27 balance update' },
    lignes: [
      { groupe: 'renforce', stat: 'elan', fr: 'Élan : +10,5 → +13,5 cm/s au lancer par point', en: 'Momentum: +10.5 → +13.5 cm/s at launch per point' },
      { groupe: 'renforce', stat: 'laser', fr: 'Laser en duel : les Lames le renforcent maintenant, comme contre les gobelins', en: 'Laser in duels: Blades now boost it, as against goblins' },
      { groupe: 'affaibli', stat: 'pouce', fr: 'Coup de pouce : +12,8 % → +10,8 % de l\'élan de base par point', en: 'Flick: +12.8% → +10.8% of base momentum per point' },
      { groupe: 'affaibli', stat: 'souffle', fr: 'Second souffle : prix × 3 (1er achat 4 → 12 💰, 2e 7 → 21 💰, 3e 11 → 33 💰), effet inchangé', en: 'Second wind: price × 3 (1st purchase 4 → 12 💰, 2nd 7 → 21 💰, 3rd 11 → 33 💰), same effect' },
      { groupe: 'modifie', stat: 'prime', fr: 'Prime : +3,4 % d\'argent → +0,051 💰 par gobelin et par point', en: 'Bounty: +3.4% money → +0.051 💰 per goblin per point' },
      { groupe: 'modifie', stat: 'combo', fr: 'Combo : +4,4 % → +0,066 💰 par gobelin enchaîné et par point', en: 'Combo: +4.4% → +0.066 💰 per chained goblin per point' },
      { groupe: 'modifie', stat: 'chance', fr: 'Gobelin doré : +80 % d\'argent → +1,2 💰', en: 'Golden goblin: +80% money → +1.2 💰' },
      { groupe: 'modifie', stat: 'lames', fr: 'Lames : +5,4 % de dégâts → +0,077 dégât par coup sur un gobelin, par point', en: 'Blades: +5.4% damage → +0.077 damage per hit on a goblin, per point' },
      { groupe: 'modifie', stat: 'arc', fr: 'Arc électrique : 8,9 % des dégâts d\'un coup → 0,13 dégât par éclair, par point', en: 'Electric arc: 8.9% of a hit\'s damage → 0.13 damage per bolt, per point' },
      { groupe: 'modifie', stat: 'laser', fr: 'Laser : 3,8 % des dégâts d\'un coup → 0,1 dégât par ligne traversée, par point', en: 'Laser: 3.8% of a hit\'s damage → 0.1 damage per line crossed, per point' },
      { groupe: 'modifie', stat: 'glisse', fr: 'Glisse : même gain à chaque point ; à 30 points, 0 % → 6 % de vitesse de déplacement perdue par seconde', en: 'Glide: same gain for every point; at 30 points, 0% → 6% movement speed lost per second' },
      { groupe: 'modifie', fr: 'Pièces : 32 pièces corrigées pour que leurs bonus et leurs malus se valent au prix de la boutique ; malus d\'Élan plus petits ; 4 pièces qui glissent revues', en: 'Parts: 32 parts adjusted so their bonuses and penalties are worth the same at shop prices; smaller launch speed penalties; 4 slippery parts reworked' },
      { groupe: 'nouveau', stat: 'amplification', fr: 'Amplification 🔆 : chaque bord touché charge la toupie, +0,23 dégât par charge au coup suivant (par point)', en: 'Amplification 🔆: each wall hit charges the top, +0.23 damage per charge on the next hit (per point)' },
    ],
  },
];
