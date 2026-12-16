// AUGMENTES (15/12, Louis : « comme dans TFT », avant les combats contre les joueurs, choix entre 3 augmentes).
// · 3 augmentes par partie, avant les duels 1, 2 et 3 (mesure : 8 joueurs encore en vie aux duels 1-2, 7,3 au 3e, 4,9 au 5e :
//   plus tard, la moitié des joueurs n'en profiterait pas). Voir docs/AUGMENTES.md.
// · RARETÉ commune à tous les joueurs pour chaque choix (comme TFT) : la partie suit un SCÉNARIO (27 possibles, A à Z puis Ω),
//   chaque joueur tire ensuite SES 3 propositions dans cette rareté (1 relance gratuite).
// · Valeur visée par rareté (équilibrage au tournoi des bots : tests/equilibrage/tournoi-strategies.mjs AUG=1) :
//   Argent ≈ 35 💰 ≈ 3 points · Or ≈ 70 💰 ≈ 6 points · Prisme ≈ 150 💰 ≈ 12 points.
// Effets (fx), tous pris en charge par src/augmentes.js, pour le joueur ET pour les bots :
//   points {stat: n} · argent n (tout de suite) · pv n (tout de suite, PV max aussi) · cafards ×n (dégâts sur les cafards SEULEMENT)
//   prix ×n (boutique) · relances n (gratuites à chaque boutique) · parManche n 💰 · duelGagne / duelPerdu n 💰
//   vampire f (soigne f × PV infligés) · pvInfliges ×n · pvRecus ×n · bouclier {charges, mult} (prochains duels perdus)
//   sursis (ancien, 1 fois : un duel qui ferait tomber à 0 PV ne fait rien) · esquive [×, ×…] (multiplicateurs des prochains duels perdus, dans l'ordre)
//   phenix n (1 fois : revient à n PV) · poids (chance d'être proposée par rapport aux autres de sa rareté, 1 par défaut)
//   mission {quoi: argent|tues|victoires|serie, seuil, argent, points, pv} · placement {manches, argent}
//   polissage f (malus des pièces × (1 − f), 15/12 : remplace « forge », inutile avec les points fixes : elle montait aussi les malus) · gratuits n (achats) · double (une toupie de plus, comme l'Engrenage double) · hasard n (points au hasard)
export const TIERS = [
  { id: 'argent', nom: 'Argent', rarete: 'commune', couleur: '#c9d2dc', icone: '🥈', poids: 0.5 },
  { id: 'or', nom: 'Or', rarete: 'rare', couleur: '#ffc531', icone: '🥇', poids: 0.35 },
  { id: 'prisme', nom: 'Prisme', rarete: 'très rare', couleur: '#d98cff', icone: '💎', poids: 0.15 },
];
export const TIER = Object.fromEntries(TIERS.map(t => [t.id, t]));
export const NB_AUGMENTES = 3; // avant les duels 1, 2 et 3
export const TEMPS_AUGMENTE = 20; // s pour choisir (en plus du temps de boutique) ; au-delà, la 1re proposition est prise

const A = (tier, id, icone, nom, tags, fx, desc, poids = 1) => ({ tier, id, icone, nom, tags, fx, desc, poids });
export const AUGMENTES = [
  // ---------------- 🥈 ARGENT (communes)
  A('argent', 'insecticide', '🧴', 'Insecticide', ['cafards'], { cafards: 1.5 }, 'Tes toupies font +50 % de dégâts aux cafards. Rien de plus contre les toupies.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { cafards: 2.2 }
  A('argent', 'pecule', '💰', 'Petit pécule', ['argent'], { argent: 10 }, '+10 💰 tout de suite.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { argent: 25 }
  A('argent', 'bas-de-laine', '🧦', 'Mission : bas de laine', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 60, argent: 20 } }, 'Finis une manche avec 60 💰 ou plus : +20 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { mission: { quoi: 'argent', seuil: 60, argent: 50 } }
  A('argent', 'affutage', '🔪', 'Affûtage', ['combat'], { points: { lames: 0.5 } }, '+0,5 point de Lames.'), // 16/12 réglage auto ×0.73 // 16/12 réglage auto ×0.50
  A('argent', 'carapace', '🐢', 'Carapace', ['survie'], { points: { inertie: 0.7 } }, '+0,7 point d\'Inertie.'), // 16/12 réglage auto ×0.50 puis contrôle (1,5 : 4,14) // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop forte (−0,22) ; avant : { points: { inertie: 1 } }
  A('argent', 'moteur', '⚙️', 'Petit moteur', ['combat'], { points: { puissance: 0.5 } }, '+0,5 point de Rotation.'), // 16/12 réglage auto ×0.52
  A('argent', 'pansement', '🩹', 'Pansement', ['survie'], { pv: 4 }, '+4 PV tout de suite (et PV max).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { pv: 7 }
  A('argent', 'relance', '🎲', 'Dé pipé', ['argent'], { relances: 3 }, '3 relances gratuites à chaque boutique.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { relances: 8 }
  A('argent', 'soldes', '🏷️', 'Soldes', ['argent'], { prix: 0.94 }, '−6 % sur tous les prix de la boutique.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { prix: 0.85 }
  A('argent', 'prime-victoire', '🥇', 'Prime de victoire', ['combat', 'argent'], { duelGagne: 8 }, '+8 💰 à chaque duel gagné.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { duelGagne: 20 }
  A('argent', 'mauvais-perdant', '😤', 'Mauvais perdant', ['argent'], { duelPerdu: 8 }, '+8 💰 à chaque duel perdu.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { duelPerdu: 21 }
  A('argent', 'nid-douillet', '🪺', 'Nid douillet', ['cafards'], { points: { nid: 1 } }, '+1 cafard sur ton bureau.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { nid: 1 } }
  A('argent', 'livret', '🐷', 'Livret d\'épargne', ['argent'], { points: { tirelire: 5 } }, '+5 points de Tirelire (intérêts).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { tirelire: 13 } }
  A('argent', 'exterminateur', '🪳', 'Mission : exterminateur', ['cafards', 'mission'], { mission: { quoi: 'tues', seuil: 40, argent: 90 } }, 'Écrase 40 cafards (à partir de maintenant) : +90 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { mission: { quoi: 'tues', seuil: 40, argent: 230 } }
  // 15/12 (Louis) : Sursis devient une augmente commune : on esquive le prochain duel perdu, mais le suivant coûte double
  A('argent', 'sursis', '⏳', 'Sursis', ['survie'], { esquive: [0, 2.5] }, 'Ton prochain duel perdu ne te coûte aucun PV. Mais le duel perdu d\'après t\'en coûte 2,5 fois plus.'), // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop forte (−0,22) ; avant : { esquive: [0, 2] }
  A('argent', 'bouee', '🛟', 'Bouée', ['survie'], { bouclier: { charges: 1, mult: 0.9 } }, 'Ton prochain duel perdu te coûte 10 % de PV en moins.'), // 16/12 réglage auto ×0.83 // 16/12 réglage auto ×0.50
  // 15/12 (Louis : « encore plus variées ») — compromis, revenus qui grandissent, loterie, mise, revanche, régénération, plafond…
  A('argent', 'canon-de-verre', '🍷', 'Canon de verre', ['combat'], { points: { lames: 1.5, puissance: 1, inertie: -2.5 } }, '+1,5 points de Lames et +1 de Rotation, mais −2,5 d\'Inertie.'), // 16/12 réglage auto ×0.79
  A('argent', 'chasseur-primes', '🪙', 'Chasseur de primes', ['cafards','argent'], { parCafard: 0.7 }, '+0,7 💰 par cafard écrasé (à partir de maintenant).'), // 16/12 nuit, 4e étude (−0,22 place) ; avant : { parCafard: 1 }
  A('argent', 'regeneration', '💊', 'Régénération', ['survie'], { regen: 1 }, '+1 PV à chaque fin de manche (jusqu\'à tes PV max).'), // 16/12 réglage auto ×0.53
  A('argent', 'revanche', '😠', 'Revanche', ['combat'], { revanche: 1.25 }, 'Après un duel perdu, ton prochain duel gagné fait perdre 25 % de PV en plus.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { revanche: 2.25 }
  A('argent', 'loterie', '🎟️', 'Ticket de loterie', ['argent'], { loterie: { chance: 0.15, argent: 10 } }, 'À chaque fin de manche : 15 % de chance de gagner 10 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { loterie: { chance: 0.15, argent: 25 } }
  A('argent', 'client-fidele', '🛒', 'Mission : client fidèle', ['argent','mission'], { mission: { quoi: 'achats', seuil: 8, argent: 85 } }, 'Fais 8 achats en boutique (à partir de maintenant) : +85 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { mission: { quoi: 'achats', seuil: 8, argent: 215 } }
  A('argent', 'escargot', '🐌', 'Escargot blindé', ['survie'], { points: { inertie: 1, endurance: 0.5, elan: -1 } }, '+1 points d\'Inertie et +0,5 d\'Endurance, mais −1 d\'Élan.'), // 16/12 réglage auto ×0.50 // 16/12 réglage auto ×0.56 // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop faible (+0,19) ; avant : { points: { inertie: 1, endurance: 0.5, elan: -2 } }
  A('argent', 'parieur', '🃏', 'Parieur', ['combat','argent'], { duelGagne: 20, pvRecus: 1.1 }, '+20 💰 à chaque duel gagné, mais tes duels perdus te coûtent 10 % de PV en plus.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { duelGagne: 50, pvRecus: 1.1 }
  // ---------------- 🥇 OR (rares)
  A('or', 'preteur', '🪙', 'Prêteur sur gages', ['argent'], { parManche: 2 }, '+2 💰 à chaque fin de manche.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { parManche: 5 }
  A('or', 'bourse', '👛', 'Bourse', ['argent'], { argent: 15 }, '+15 💰 tout de suite.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { argent: 35 }
  A('or', 'coffre-fort', '🔐', 'Mission : coffre-fort', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 100, argent: 90 } }, 'Finis une manche avec 100 💰 ou plus : +90 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { mission: { quoi: 'argent', seuil: 100, argent: 165 } } // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop faible (+0,07) ; avant : { mission: { quoi: 'argent', seuil: 100, argent: 65 } }
  A('or', 'insecticide-industriel', '🛢️', 'Insecticide industriel', ['cafards'], { cafards: 2 }, 'Tes toupies font +100 % de dégâts aux cafards. Rien de plus contre les toupies.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { cafards: 3.6 }
  A('or', 'vampire', '🧛', 'Vampire', ['survie', 'combat'], { vampire: 0.15 }, 'Chaque duel gagné te rend 15 % des PV que tu as infligés.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { vampire: 0.35 }
  A('or', 'investisseur', '📈', 'Investisseur', ['argent'], { pv: -4, argent: 30 }, '−4 PV, +30 💰 tout de suite.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { pv: -8, argent: 80 }
  A('or', 'polissage', '🔨', 'Polissage', ['combat', 'survie'], { polissage: 0.05 }, 'Les malus de tes pièces sont réduits de 5 % pour la partie.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { polissage: 0.1 }
  A('or', 'gladiateur', '🏟️', 'Mission : gladiateur', ['combat', 'mission'], { mission: { quoi: 'victoires', seuil: 3, argent: 150 } }, 'Gagne 3 duels (à partir de maintenant) : +150 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { mission: { quoi: 'victoires', seuil: 3, argent: 385 } }
  A('or', 'atelier', '🧰', 'Atelier de poche', ['combat'], { points: { lames: 0.35, inertie: 0.35, puissance: 0.35 } }, '+0,35 point de Lames, d\'Inertie et de Rotation.'), // 16/12 réglage auto ×0.50 // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop forte (−0,26) ; avant : { points: { lames: 0.5, inertie: 0.5, puissance: 0.5 } }
  A('or', 'rentier', '🏦', 'Rentier', ['argent'], { points: { tirelire: 7 } }, '+7 points de Tirelire (intérêts).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { tirelire: 17 } }
  A('or', 'trefle', '🍀', 'Trèfle à quatre feuilles', ['argent', 'cafards'], { points: { chance: 1, veine: 0.5 } }, '+1 point de Trèfle doré et +0,5 de Veine (offres rares).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { chance: 2, veine: 1 } }
  A('or', 'grandes-soldes', '🛍️', 'Grandes soldes', ['argent'], { prix: 0.92 }, '−8 % sur tous les prix de la boutique.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { prix: 0.8 }
  A('or', 'placement', '🌱', 'Placement', ['argent'], { placement: { manches: 5, argent: 30 } }, 'Dans 5 manches : +30 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { placement: { manches: 5, argent: 80 } }
  A('or', 'coeur-robuste', '❤️', 'Cœur robuste', ['survie'], { pv: 6 }, '+6 PV tout de suite (et PV max).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { pv: 11 }
  A('or', 'serie', '🔥', 'Mission : série', ['combat', 'mission'], { mission: { quoi: 'serie', seuil: 2, points: { puissance: 1.5 } } }, 'Gagne 2 duels d\'affilée : +1,5 point de Rotation.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { mission: { quoi: 'serie', seuil: 2, points: { puissance: 3 } } }
  A('or', 'croissance', '🌱', 'Croissance', ['combat'], { croissance: { puissance: 0.2 } }, '+0,2 point de Rotation après chaque duel, gagné ou perdu.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { croissance: { puissance: 0.5 } }
  A('or', 'economie-en-hausse', '📊', 'Économie en hausse', ['argent'], { croissant: 0.5 }, 'Chaque fin de manche rapporte 0,5 💰 de plus que la précédente (0,5, puis 1, puis 1,5…) ; les centimes s\'accumulent.'), // 16/12 nuit, 4e étude (0,7 : encore −0,20) : 0,7 → 0,5 ; 3e étude (−0,26 place, Louis : « rien ne t'empêche d'aller chercher dans les virgules ») ; avant : { croissant: 1 }, desc « (+1, +4, +6…) » // 16/12 réglage auto ×0.54
  A('or', 'sang-froid', '🧊', 'Sang-froid', ['survie'], { plafond: 80 }, 'Un duel perdu ne peut jamais te coûter plus de 80 PV.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { plafond: 65 }
  A('or', 'outsider', '🆘', 'Outsider', ['argent','survie'], { retard: 5 }, '+5 💰 à chaque fin de manche tant que tu as moins de la moitié de tes PV max.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { retard: 13 }
  A('or', 'mise', '💸', 'Mise', ['combat','argent'], { mise: { gain: 65, perte: 8 } }, 'Si tu gagnes ton prochain duel : +65 💰. Si tu le perds : 8 PV de plus.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { mise: { gain: 165, perte: 8 } }
  A('or', 'eleveur', '🪲', 'Éleveur de cafards', ['cafards','argent'], { points: { nid: 2, prime: 1.5, lames: -1 } }, '+2 cafards sur ton bureau et +1,5 points de Prime, mais −1 de Lames.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { nid: 4, prime: 3.5, lames: -1.5 } }
  A('or', 'pot-de-miel', '🍯', 'Pot de miel', ['cafards','argent'], { parCafard: 1 }, '+1 💰 par cafard écrasé (à partir de maintenant).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { parCafard: 2 }
  A('or', 'adrenaline', '💉', 'Adrénaline', ['combat'], { points: { puissance: 1.5, elan: 1, endurance: -1.5 } }, '+1,5 points de Rotation et +1 d\'Élan, mais −1,5 d\'Endurance.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { puissance: 3.5, elan: 2.5, endurance: -3 } }
  // ---------------- 💎 PRISME (très rares)
  A('prisme', 'jumelle', '👯', 'Jumelle', ['combat', 'cafards'], { double: 1 }, 'Une toupie de plus à chaque lancer (avec 100 % des malus de l\'Engrenage double).'), // 16/12 réglage auto (à la main) : 0,95 → 0,92 (contrôle : 0,8 donnait 2,99)
  A('prisme', 'phenix', '🐦‍🔥', 'Phénix', ['survie'], { phenix: 3 /* 15/12 (Louis) : 10 → 5 ; 16/12 nuit : 5 → 3 */ }, 'Une fois : quand tu tombes à 0 PV, tu reviens avec 3 PV.', 0.2 /* 15/12 (Louis) : la plus rare possible : 5 fois moins proposée que les autres Prismes */), // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : la plus forte (−0,79) ; avant : { phenix: 5 /* 15/12 (Louis) : 10 → 5 */ }
  A('prisme', 'tresor', '💎', 'Trésor', ['argent'], { argent: 55 }, '+55 💰 tout de suite.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { argent: 135 }
  A('prisme', 'legende', '🏆', 'Mission : légende', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 120, argent: 220 } }, 'Finis une manche avec 120 💰 ou plus : +220 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { mission: { quoi: 'argent', seuil: 120, argent: 1000 } } // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop forte (−0,41 place) ; avant : { mission: { quoi: 'argent', seuil: 120, argent: 400 } }
  A('prisme', 'midas', '👑', 'Midas', ['argent', 'cafards'], { points: { chance: 2.5, prime: 1 } }, '+2,5 points de Trèfle doré et +1 de Prime.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { chance: 6.4, prime: 2 } }
  A('prisme', 'tout-ou-rien', '🎯', 'Tout ou rien', ['combat'], { pvInfliges: 1.5, pvRecus: 1.15 }, 'Tes duels gagnés font perdre 50 % de PV en plus à l\'adversaire, mais tes duels perdus te coûtent 15 % de PV en plus.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { pvInfliges: 9 } // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : la plus faible (+0,67) ; avant : { pvInfliges: 1.5, pvRecus: 1.3 }
  A('prisme', 'pieces-parfaites', '⚒️', 'Pièces parfaites', ['combat', 'survie'], { polissage: 0.2 }, 'Les malus de tes pièces sont réduits de 20 % pour la partie.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { polissage: 0.25 } // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop faible (+0,28) ; avant : { polissage: 0.1 }
  A('prisme', 'exterminateur-total', '☢️', 'Exterminateur total', ['cafards'], { cafards: 1.6, points: { nid: 1, prime: 1 } }, 'Tes toupies font +60 % de dégâts aux cafards, +1 cafard sur ton bureau et +1 point de Prime.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { cafards: 3.4, points: { nid: 2.5, prime: 4 } } // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop forte (−0,23) ; avant : { cafards: 2, points: { nid: 1, prime: 1.5 } }
  A('prisme', 'pluie-or', '🌧️', 'Pluie d\'or', ['argent'], { parManche: 7 }, '+7 💰 à chaque fin de manche.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { parManche: 17 }
  A('prisme', 'immortel', '🗿', 'Presque immortel', ['survie'], { bouclier: { charges: 2, mult: 0.85 } }, 'Tes 2 prochains duels perdus te coûtent 15 % de PV en moins.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { bouclier: { charges: 2, mult: 0.7 } }
  A('prisme', 'surpuissance', '💥', 'Surpuissance', ['combat'], { points: { puissance: 1, lames: 1 } }, '+1 points de Rotation et +1 de Lames.'), // 16/12 réglage auto ×0.50
  A('prisme', 'tout-gratuit', '🎟️', 'Tout gratuit', ['argent'], { gratuits: 1 }, 'Ton prochain achat en boutique est gratuit.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { gratuits: 3 }
  A('prisme', 'mutation', '🧬', 'Mutation', ['combat'], { hasard: 1.5 }, '+1,5 points dans une stat de toupie tirée au hasard.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { hasard: 3 }
  A('prisme', 'banque-centrale', '🏛️', 'Banque centrale', ['argent'], { points: { tirelire: 12 } }, '+12 points de Tirelire (intérêts).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { tirelire: 30 } }
  A('prisme', 'marche-noir', '🕶️', 'Marché noir', ['argent'], { relances: 2, prix: 0.8 }, '2 relances gratuites à chaque boutique et −20 % sur tous les prix.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { relances: 5, prix: 0.5 }
  A('prisme', 'roi-des-cafards', '🤴', 'Roi des cafards', ['cafards','argent'], { parCafard: 2 }, '+2 💰 par cafard écrasé (à partir de maintenant).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { parCafard: 7 } // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop forte (−0,29) ; avant : { parCafard: 3 }
  A('prisme', 'croissance-folle', '🌳', 'Croissance folle', ['combat'], { croissance: { puissance: 0.3, lames: 0.3 } }, '+0,3 point de Rotation et de Lames après chaque duel, gagné ou perdu.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { croissance: { puissance: 0.8, lames: 0.8 } }
  A('prisme', 'rempart', '🏰', 'Rempart', ['survie'], { plafond: 60 }, 'Un duel perdu ne peut jamais te coûter plus de 60 PV.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { plafond: 40 }
  A('prisme', 'boom', '🚀', 'Boom économique', ['argent'], { croissant: 1 }, 'Chaque fin de manche rapporte 1 💰 de plus que la précédente (+1, +4, +6…).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { croissant: 3 }
  A('prisme', 'regeneration-divine', '✨', 'Régénération divine', ['survie'], { regen: 2 }, '+2 PV à chaque fin de manche (jusqu\'à tes PV max).'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { regen: 4 }
  A('prisme', 'jackpot', '🎰', 'Jackpot', ['argent'], { loterie: { chance: 0.25, argent: 35 } }, 'À chaque fin de manche : 25 % de chance de gagner 35 💰.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { loterie: { chance: 0.25, argent: 85 } }
  A('prisme', 'kamikaze', '💣', 'Kamikaze', ['combat'], { points: { lames: 1.5, puissance: 1.5, inertie: -1, endurance: -1 } }, '+1,5 points de Lames et +1,5 de Rotation, mais −1 d\'Inertie et −1 d\'Endurance.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { points: { lames: 3, puissance: 3, inertie: -2.5, endurance: -2.5 } } // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop faible (+0,28) ; avant : { points: { lames: 1.5, puissance: 1.5, inertie: -1.5, endurance: -1.5 } }
  A('prisme', 'vengeance', '⚡', 'Vengeance', ['combat'], { revanche: 1.8 }, 'Après un duel perdu, ton prochain duel gagné fait perdre 80 % de PV en plus.'), // 16/12 nuit, NERF (Louis : « nerf énormément les augmentes ») ; avant : { revanche: 13 } // 16/12 nuit, 2e étude (110 000 parties, bots qui jouent leurs missions) : trop faible (+0,23) ; avant : { revanche: 1.6 }
];
if (globalThis.__AUG_FX) for (const a of AUGMENTES) if (globalThis.__AUG_FX[a.id]) a.fx = globalThis.__AUG_FX[a.id]; // tests seulement (réglage automatique), comme __POINT
export const AUGMENTE = Object.fromEntries(AUGMENTES.map(a => [a.id, a]));
// Stats tirées par « Mutation » (stats de toupie, pas d'argent)
export const STATS_MUTATION = ['endurance', 'diametre', 'poids', 'lames', 'inertie', 'equilibre', 'rebond', 'puissance', 'elan', 'critique', 'blocage'];

// SCÉNARIOS : toutes les suites de 3 raretés (3 × 3 × 3 = 27), chacune avec sa probabilité (raretés tirées une à une :
// Argent 50 %, Or 35 %, Prisme 15 %). Lettres de la plus fréquente (A = Argent · Argent · Argent, 12,5 %) à la plus rare
// (Ω = Prisme · Prisme · Prisme, 0,34 %).
export const SCENARIOS = (() => {
  const l = [];
  for (const a of TIERS) for (const b of TIERS) for (const c of TIERS) l.push({ suite: [a.id, b.id, c.id], proba: a.poids * b.poids * c.poids });
  l.sort((x, y) => y.proba - x.proba || x.suite.join().localeCompare(y.suite.join()));
  l.forEach((s, i) => { s.lettre = i < 26 ? String.fromCharCode(65 + i) : 'Ω'; });
  return l;
})();
export function tirerScenario(r = Math.random()) {
  for (const s of SCENARIOS) { if (r < s.proba) return s; r -= s.proba; }
  return SCENARIOS[0];
}
export const SCENARIO = l => SCENARIOS.find(s => s.lettre === l) || SCENARIOS[0];
