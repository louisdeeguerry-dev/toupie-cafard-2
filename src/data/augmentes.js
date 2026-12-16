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
  A('argent', 'insecticide', '🧴', 'Insecticide', ['cafards'], { cafards: 2.2 }, 'Tes toupies font +120 % de dégâts aux cafards. Rien de plus contre les toupies.'), // 16/12 réglage auto (à la main)
  A('argent', 'pecule', '💰', 'Petit pécule', ['argent'], { argent: 25 }, '+25 💰 tout de suite.'), // 16/12 réglage auto ×0.56
  A('argent', 'bas-de-laine', '🧦', 'Mission : bas de laine', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 60, argent: 50 } }, 'Finis une manche avec 60 💰 ou plus : +50 💰.'), // 16/12 réglage auto ×0.87
  A('argent', 'affutage', '🔪', 'Affûtage', ['combat'], { points: { lames: 0.5 } }, '+0,5 point de Lames.'), // 16/12 réglage auto ×0.73 // 16/12 réglage auto ×0.50
  A('argent', 'carapace', '🐢', 'Carapace', ['survie'], { points: { inertie: 1 } }, '+1 point d\'Inertie.'), // 16/12 réglage auto ×0.50 puis contrôle (1,5 : 4,14)
  A('argent', 'moteur', '⚙️', 'Petit moteur', ['combat'], { points: { puissance: 0.5 } }, '+0,5 point de Rotation.'), // 16/12 réglage auto ×0.52
  A('argent', 'pansement', '🩹', 'Pansement', ['survie'], { pv: 7 }, '+7 PV tout de suite (et PV max).'), // 16/12 réglage auto ×0.84
  A('argent', 'relance', '🎲', 'Dé pipé', ['argent'], { relances: 8 }, '8 relances gratuites à chaque boutique.'), // 16/12 réglage auto ×1.31 // 16/12 réglage auto ×2.00
  A('argent', 'soldes', '🏷️', 'Soldes', ['argent'], { prix: 0.85 }, '−15 % sur tous les prix de la boutique.'),
  A('argent', 'prime-victoire', '🥇', 'Prime de victoire', ['combat', 'argent'], { duelGagne: 20 }, '+20 💰 à chaque duel gagné.'), // 16/12 réglage auto ×1.23 // 16/12 réglage auto ×1.94
  A('argent', 'mauvais-perdant', '😤', 'Mauvais perdant', ['argent'], { duelPerdu: 21 }, '+21 💰 à chaque duel perdu.'), // 16/12 réglage auto ×1.73
  A('argent', 'nid-douillet', '🪺', 'Nid douillet', ['cafards'], { points: { nid: 1 } }, '+4 cafards sur ton bureau.'),
  A('argent', 'livret', '🐷', 'Livret d\'épargne', ['argent'], { points: { tirelire: 13 } }, '+13 points de Tirelire (intérêts).'), // 16/12 réglage auto ×1.34 // 16/12 réglage auto ×2.00
  A('argent', 'exterminateur', '🪳', 'Mission : exterminateur', ['cafards', 'mission'], { mission: { quoi: 'tues', seuil: 40, argent: 230 } }, 'Écrase 40 cafards (à partir de maintenant) : +230 💰.'), // 16/12 réglage auto ×1.66 // 16/12 réglage auto ×2.00
  // 15/12 (Louis) : Sursis devient une augmente commune : on esquive le prochain duel perdu, mais le suivant coûte double
  A('argent', 'sursis', '⏳', 'Sursis', ['survie'], { esquive: [0, 2] }, 'Ton prochain duel perdu ne te coûte aucun PV. Mais le duel perdu d\'après t\'en coûte 2 fois plus.'),
  A('argent', 'bouee', '🛟', 'Bouée', ['survie'], { bouclier: { charges: 1, mult: 0.9 } }, 'Ton prochain duel perdu te coûte 10 % de PV en moins.'), // 16/12 réglage auto ×0.83 // 16/12 réglage auto ×0.50
  // 15/12 (Louis : « encore plus variées ») — compromis, revenus qui grandissent, loterie, mise, revanche, régénération, plafond…
  A('argent', 'canon-de-verre', '🍷', 'Canon de verre', ['combat'], { points: { lames: 1.5, puissance: 1, inertie: -2.5 } }, '+1,5 points de Lames et +1 de Rotation, mais −2,5 d\'Inertie.'), // 16/12 réglage auto ×0.79
  A('argent', 'chasseur-primes', '🪙', 'Chasseur de primes', ['cafards','argent'], { parCafard: 1 }, '+1 💰 par cafard écrasé (à partir de maintenant).'),
  A('argent', 'regeneration', '💊', 'Régénération', ['survie'], { regen: 1 }, '+1 PV à chaque fin de manche (jusqu\'à tes PV max).'), // 16/12 réglage auto ×0.53
  A('argent', 'revanche', '😠', 'Revanche', ['combat'], { revanche: 2.25 }, 'Après un duel perdu, ton prochain duel gagné fait perdre 125 % de PV en plus.'), // 16/12 réglage auto ×1.11 // 16/12 réglage auto ×1.94
  A('argent', 'loterie', '🎟️', 'Ticket de loterie', ['argent'], { loterie: { chance: 0.15, argent: 25 } }, 'À chaque fin de manche : 15 % de chance de gagner 25 💰.'), // 16/12 réglage auto ×0.90 // 16/12 réglage auto ×0.58
  A('argent', 'client-fidele', '🛒', 'Mission : client fidèle', ['argent','mission'], { mission: { quoi: 'achats', seuil: 8, argent: 215 } }, 'Fais 8 achats en boutique (à partir de maintenant) : +215 💰.'), // 16/12 réglage auto ×1.64 // 16/12 réglage auto ×2.00
  A('argent', 'escargot', '🐌', 'Escargot blindé', ['survie'], { points: { inertie: 1, endurance: 0.5, elan: -2 } }, '+1 points d\'Inertie et +0,5 d\'Endurance, mais −2 d\'Élan.'), // 16/12 réglage auto ×0.50 // 16/12 réglage auto ×0.56
  A('argent', 'parieur', '🃏', 'Parieur', ['combat','argent'], { duelGagne: 50, pvRecus: 1.1 }, '+50 💰 à chaque duel gagné, mais tes duels perdus te coûtent 10 % de PV en plus.'), // 16/12 réglage auto ×1.20 // 16/12 réglage auto ×2.00
  // ---------------- 🥇 OR (rares)
  A('or', 'preteur', '🪙', 'Prêteur sur gages', ['argent'], { parManche: 5 }, '+5 💰 à chaque fin de manche.'), // 16/12 réglage auto ×0.88
  A('or', 'bourse', '👛', 'Bourse', ['argent'], { argent: 35 }, '+35 💰 tout de suite.'), // 16/12 réglage auto ×0.83 // 16/12 réglage auto ×0.68
  A('or', 'coffre-fort', '🔐', 'Mission : coffre-fort', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 100, argent: 165 } }, 'Finis une manche avec 100 💰 ou plus : +165 💰.'), // 16/12 réglage auto ×1.27 // 16/12 réglage auto ×1.43
  A('or', 'insecticide-industriel', '🛢️', 'Insecticide industriel', ['cafards'], { cafards: 3.6 }, 'Tes toupies font +260 % de dégâts aux cafards. Rien de plus contre les toupies.'), // 16/12 réglage auto (à la main)
  A('or', 'vampire', '🧛', 'Vampire', ['survie', 'combat'], { vampire: 0.35 }, 'Chaque duel gagné te rend 35 % des PV que tu as infligés.'), // 16/12 réglage auto (à la main)
  A('or', 'investisseur', '📈', 'Investisseur', ['argent'], { pv: -8, argent: 80 }, '−8 PV, +80 💰 tout de suite.'), // 16/12 réglage auto ×0.90 // 16/12 réglage auto ×0.83
  A('or', 'polissage', '🔨', 'Polissage', ['combat', 'survie'], { polissage: 0.1 }, 'Les malus de tes pièces sont réduits de 10 % pour la partie.'), // 16/12 réglage auto (à la main)
  A('or', 'gladiateur', '🏟️', 'Mission : gladiateur', ['combat', 'mission'], { mission: { quoi: 'victoires', seuil: 3, argent: 385 } }, 'Gagne 3 duels (à partir de maintenant) : +385 💰.'), // 16/12 réglage auto ×1.76 // 16/12 réglage auto ×2.00
  A('or', 'atelier', '🧰', 'Atelier de poche', ['combat'], { points: { lames: 0.5, inertie: 0.5, puissance: 0.5 } }, '+0,5 point de Lames, d\'Inertie et de Rotation.'), // 16/12 réglage auto ×0.50
  A('or', 'rentier', '🏦', 'Rentier', ['argent'], { points: { tirelire: 17 } }, '+17 points de Tirelire (intérêts).'), // 16/12 réglage auto ×1.71
  A('or', 'trefle', '🍀', 'Trèfle à quatre feuilles', ['argent', 'cafards'], { points: { chance: 2, veine: 1 } }, '+2 points de Trèfle doré et +1 de Veine (offres rares).'), // 16/12 réglage auto ×0.77 // 16/12 réglage auto ×0.56
  A('or', 'grandes-soldes', '🛍️', 'Grandes soldes', ['argent'], { prix: 0.8 }, '−20 % sur tous les prix de la boutique.'), // 16/12 réglage auto ×0.80
  A('or', 'placement', '🌱', 'Placement', ['argent'], { placement: { manches: 5, argent: 80 } }, 'Dans 5 manches : +80 💰.'), // 16/12 réglage auto ×0.85 // 16/12 réglage auto ×0.61
  A('or', 'coeur-robuste', '❤️', 'Cœur robuste', ['survie'], { pv: 11 }, '+11 PV tout de suite (et PV max).'), // 16/12 réglage auto ×0.90
  A('or', 'serie', '🔥', 'Mission : série', ['combat', 'mission'], { mission: { quoi: 'serie', seuil: 2, points: { puissance: 3 } } }, 'Gagne 2 duels d\'affilée : +3 points de Rotation.'),
  A('or', 'croissance', '🌱', 'Croissance', ['combat'], { croissance: { puissance: 0.5 } }, '+0,5 point de Rotation après chaque duel, gagné ou perdu.'), // 16/12 réglage auto ×0.77
  A('or', 'economie-en-hausse', '📊', 'Économie en hausse', ['argent'], { croissant: 1 }, 'Chaque fin de manche rapporte 1 💰 de plus que la précédente (+1, +4, +6…).'), // 16/12 réglage auto ×0.54
  A('or', 'sang-froid', '🧊', 'Sang-froid', ['survie'], { plafond: 65 }, 'Un duel perdu ne peut jamais te coûter plus de 65 PV.'), // 16/12 réglage auto ×0.88 // 16/12 réglage auto ×0.83
  A('or', 'outsider', '🆘', 'Outsider', ['argent','survie'], { retard: 13 }, '+13 💰 à chaque fin de manche tant que tu as moins de la moitié de tes PV max.'), // 16/12 réglage auto ×0.91
  A('or', 'mise', '💸', 'Mise', ['combat','argent'], { mise: { gain: 165, perte: 8 } }, 'Si tu gagnes ton prochain duel : +165 💰. Si tu le perds : 8 PV de plus.'), // 16/12 réglage auto ×1.10 // 16/12 réglage auto ×1.24
  A('or', 'eleveur', '🪲', 'Éleveur de cafards', ['cafards','argent'], { points: { nid: 4, prime: 3.5, lames: -1.5 } }, '+16 cafards sur ton bureau et +3,5 points de Prime, mais −1,5 de Lames.'), // 16/12 réglage auto ×1.87
  A('or', 'pot-de-miel', '🍯', 'Pot de miel', ['cafards','argent'], { parCafard: 2 }, '+2 💰 par cafard écrasé (à partir de maintenant).'), // 16/12 réglage auto ×0.86
  A('or', 'adrenaline', '💉', 'Adrénaline', ['combat'], { points: { puissance: 3.5, elan: 2.5, endurance: -3 } }, '+3,5 points de Rotation et +2,5 d\'Élan, mais −3 d\'Endurance.'), // 16/12 réglage auto ×1.77 // 16/12 réglage auto ×0.78
  // ---------------- 💎 PRISME (très rares)
  A('prisme', 'jumelle', '👯', 'Jumelle', ['combat', 'cafards'], { double: 1 }, 'Une toupie de plus à chaque lancer (avec 100 % des malus de l\'Engrenage double).'), // 16/12 réglage auto (à la main) : 0,95 → 0,92 (contrôle : 0,8 donnait 2,99)
  A('prisme', 'phenix', '🐦‍🔥', 'Phénix', ['survie'], { phenix: 5 /* 15/12 (Louis) : 10 → 5 */ }, 'Une fois : quand tu tombes à 0 PV, tu reviens avec 5 PV.', 0.2 /* 15/12 (Louis) : la plus rare possible : 5 fois moins proposée que les autres Prismes */),
  A('prisme', 'tresor', '💎', 'Trésor', ['argent'], { argent: 135 }, '+135 💰 tout de suite.'), // 16/12 réglage auto ×0.62
  A('prisme', 'legende', '🏆', 'Mission : légende', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 120, argent: 1000 } }, 'Finis une manche avec 120 💰 ou plus : +1000 💰.'), // 16/12 réglage auto ×2.00 // 16/12 réglage auto ×2.00
  A('prisme', 'midas', '👑', 'Midas', ['argent', 'cafards'], { points: { chance: 6.4, prime: 2 } }, '+6,4 points de Trèfle doré et +2 de Prime.'), // 16/12 réglage auto ×0.58 // 16/12 réglage auto ×0.80
  A('prisme', 'tout-ou-rien', '🎯', 'Tout ou rien', ['combat'], { pvInfliges: 9 }, 'Tes duels gagnés font perdre 9 fois plus de PV à l\'adversaire.'), // 16/12 réglage auto ×2.00 // 16/12 réglage auto ×2.00
  A('prisme', 'pieces-parfaites', '⚒️', 'Pièces parfaites', ['combat', 'survie'], { polissage: 0.25 }, 'Les malus de tes pièces sont réduits de 25 % pour la partie.'), // 16/12 réglage auto (à la main)
  A('prisme', 'exterminateur-total', '☢️', 'Exterminateur total', ['cafards'], { cafards: 3.4, points: { nid: 2.5, prime: 4 } }, 'Tes toupies font +240 % de dégâts aux cafards, +10 cafards sur ton bureau et +4 points de Prime.'), // 16/12 réglage auto (à la main)
  A('prisme', 'pluie-or', '🌧️', 'Pluie d\'or', ['argent'], { parManche: 17 }, '+17 💰 à chaque fin de manche.'), // 16/12 réglage auto ×1.15 // 16/12 réglage auto ×0.66
  A('prisme', 'immortel', '🗿', 'Presque immortel', ['survie'], { bouclier: { charges: 2, mult: 0.7 } }, 'Tes 2 prochains duels perdus te coûtent 30 % de PV en moins.'), // 16/12 réglage auto ×0.87 // 16/12 réglage auto (à la main)
  A('prisme', 'surpuissance', '💥', 'Surpuissance', ['combat'], { points: { puissance: 1, lames: 1 } }, '+1 points de Rotation et +1 de Lames.'), // 16/12 réglage auto ×0.50
  A('prisme', 'tout-gratuit', '🎟️', 'Tout gratuit', ['argent'], { gratuits: 3 }, 'Tes 3 prochains achats en boutique sont gratuits.'), // 16/12 réglage auto ×0.50
  A('prisme', 'mutation', '🧬', 'Mutation', ['combat'], { hasard: 3 }, '+3 points dans une stat de toupie tirée au hasard.'), // 16/12 réglage auto ×0.75 // 16/12 réglage auto ×0.50
  A('prisme', 'banque-centrale', '🏛️', 'Banque centrale', ['argent'], { points: { tirelire: 30 } }, '+30 points de Tirelire (intérêts).'), // 16/12 réglage auto ×1.25
  A('prisme', 'marche-noir', '🕶️', 'Marché noir', ['argent'], { relances: 5, prix: 0.5 }, '5 relances gratuites à chaque boutique et −50 % sur tous les prix.'), // 16/12 réglage auto ×1.19 // 16/12 réglage auto ×0.85
  A('prisme', 'roi-des-cafards', '🤴', 'Roi des cafards', ['cafards','argent'], { parCafard: 7 }, '+7 💰 par cafard écrasé (à partir de maintenant).'), // 16/12 réglage auto ×1.09 // 16/12 réglage auto ×0.71
  A('prisme', 'croissance-folle', '🌳', 'Croissance folle', ['combat'], { croissance: { puissance: 0.8, lames: 0.8 } }, '+0,8 point de Rotation et de Lames après chaque duel, gagné ou perdu.'), // 16/12 réglage auto ×0.50
  A('prisme', 'rempart', '🏰', 'Rempart', ['survie'], { plafond: 40 }, 'Un duel perdu ne peut jamais te coûter plus de 40 PV.'), // 16/12 réglage auto ×1.06 // 16/12 réglage auto ×0.86
  A('prisme', 'boom', '🚀', 'Boom économique', ['argent'], { croissant: 3 }, 'Chaque fin de manche rapporte 3 💰 de plus que la précédente (+3, +14, +21…).'), // 16/12 réglage auto ×0.72 // 16/12 réglage auto ×0.50
  A('prisme', 'regeneration-divine', '✨', 'Régénération divine', ['survie'], { regen: 4 }, '+4 PV à chaque fin de manche (jusqu\'à tes PV max).'),
  A('prisme', 'jackpot', '🎰', 'Jackpot', ['argent'], { loterie: { chance: 0.25, argent: 85 } }, 'À chaque fin de manche : 25 % de chance de gagner 85 💰.'), // 16/12 réglage auto ×1.15 // 16/12 réglage auto ×0.50
  A('prisme', 'kamikaze', '💣', 'Kamikaze', ['combat'], { points: { lames: 3, puissance: 3, inertie: -2.5, endurance: -2.5 } }, '+3 points de Lames et +3 de Rotation, mais −2,5 d\'Inertie et −2,5 d\'Endurance.'), // 16/12 réglage auto ×0.82 // 16/12 contrôle : malus −4 → −2,5 (4,97)
  A('prisme', 'vengeance', '⚡', 'Vengeance', ['combat'], { revanche: 13 }, 'Après un duel perdu, ton prochain duel gagné fait perdre 13 fois plus de PV.'), // 16/12 réglage auto ×2.00 // 16/12 réglage auto ×2.00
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
