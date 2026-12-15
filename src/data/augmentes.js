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
  A('argent', 'insecticide', '🧴', 'Insecticide', ['cafards'], { cafards: 1.6 }, 'Tes toupies font +60 % de dégâts aux cafards. Rien de plus contre les toupies.'),
  A('argent', 'pecule', '💰', 'Petit pécule', ['argent'], { argent: 45 }, '+45 💰 tout de suite.'),
  A('argent', 'bas-de-laine', '🧦', 'Mission : bas de laine', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 60, argent: 55 } }, 'Finis une manche avec 60 💰 ou plus : +55 💰.'),
  A('argent', 'affutage', '🔪', 'Affûtage', ['combat'], { points: { lames: 1.8 } }, '+1,8 point de Lames.'),
  A('argent', 'carapace', '🐢', 'Carapace', ['survie'], { points: { inertie: 2.5 } }, '+2,5 points d\'Inertie.'),
  A('argent', 'moteur', '⚙️', 'Petit moteur', ['combat'], { points: { puissance: 1.2 } }, '+1,2 point de Rotation.'),
  A('argent', 'pansement', '🩹', 'Pansement', ['survie'], { pv: 8 }, '+8 PV tout de suite (et PV max).'),
  A('argent', 'relance', '🎲', 'Dé pipé', ['argent'], { relances: 3 }, '3 relances gratuites à chaque boutique.'),
  A('argent', 'soldes', '🏷️', 'Soldes', ['argent'], { prix: 0.85 }, '−15 % sur tous les prix de la boutique.'),
  A('argent', 'prime-victoire', '🥇', 'Prime de victoire', ['combat', 'argent'], { duelGagne: 8 }, '+8 💰 à chaque duel gagné.'),
  A('argent', 'mauvais-perdant', '😤', 'Mauvais perdant', ['argent'], { duelPerdu: 12 }, '+12 💰 à chaque duel perdu.'),
  A('argent', 'nid-douillet', '🪺', 'Nid douillet', ['cafards'], { points: { nid: 4 } }, '+4 cafards sur ton bureau.'),
  A('argent', 'livret', '🐷', 'Livret d\'épargne', ['argent'], { points: { tirelire: 5 } }, '+5 points de Tirelire (intérêts).'),
  A('argent', 'exterminateur', '🪳', 'Mission : exterminateur', ['cafards', 'mission'], { mission: { quoi: 'tues', seuil: 40, argent: 70 } }, 'Écrase 40 cafards (à partir de maintenant) : +70 💰.'),
  // 15/12 (Louis) : Sursis devient une augmente commune : on esquive le prochain duel perdu, mais le suivant coûte double
  A('argent', 'sursis', '⏳', 'Sursis', ['survie'], { esquive: [0, 2] }, 'Ton prochain duel perdu ne te coûte aucun PV. Mais le duel perdu d\'après t\'en coûte 2 fois plus.'),
  A('argent', 'bouee', '🛟', 'Bouée', ['survie'], { bouclier: { charges: 1, mult: 0.7 } }, 'Ton prochain duel perdu te coûte 30 % de PV en moins.'),
  // 15/12 (Louis : « encore plus variées ») — compromis, revenus qui grandissent, loterie, mise, revanche, régénération, plafond…
  A('argent', 'canon-de-verre', '🍷', 'Canon de verre', ['combat'], { points: { lames: 2, puissance: 1.5, inertie: -2.5 } }, '+2 points de Lames et +1,5 de Rotation, mais −2,5 d\'Inertie.'),
  A('argent', 'chasseur-primes', '🪙', 'Chasseur de primes', ['cafards','argent'], { parCafard: 1 }, '+1 💰 par cafard écrasé (à partir de maintenant).'),
  A('argent', 'regeneration', '💊', 'Régénération', ['survie'], { regen: 2 }, '+2 PV à chaque fin de manche (jusqu\'à tes PV max).'),
  A('argent', 'revanche', '😠', 'Revanche', ['combat'], { revanche: 1.6 }, 'Après un duel perdu, ton prochain duel gagné fait perdre 60 % de PV en plus.'),
  A('argent', 'loterie', '🎟️', 'Ticket de loterie', ['argent'], { loterie: { chance: 0.15, argent: 50 } }, 'À chaque fin de manche : 15 % de chance de gagner 50 💰.'),
  A('argent', 'client-fidele', '🛒', 'Mission : client fidèle', ['argent','mission'], { mission: { quoi: 'achats', seuil: 8, argent: 65 } }, 'Fais 8 achats en boutique (à partir de maintenant) : +65 💰.'),
  A('argent', 'escargot', '🐌', 'Escargot blindé', ['survie'], { points: { inertie: 3, endurance: 2, elan: -2 } }, '+3 points d\'Inertie et +2 d\'Endurance, mais −2 d\'Élan.'),
  A('argent', 'parieur', '🃏', 'Parieur', ['combat','argent'], { duelGagne: 20, pvRecus: 1.1 }, '+20 💰 à chaque duel gagné, mais tes duels perdus te coûtent 10 % de PV en plus.'),
  // ---------------- 🥇 OR (rares)
  A('or', 'preteur', '🪙', 'Prêteur sur gages', ['argent'], { parManche: 6 }, '+6 💰 à chaque fin de manche.'),
  A('or', 'bourse', '👛', 'Bourse', ['argent'], { argent: 70 }, '+70 💰 tout de suite.'),
  A('or', 'coffre-fort', '🔐', 'Mission : coffre-fort', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 100, argent: 90 } }, 'Finis une manche avec 100 💰 ou plus : +90 💰.'),
  A('or', 'insecticide-industriel', '🛢️', 'Insecticide industriel', ['cafards'], { cafards: 2.3 }, 'Tes toupies font +130 % de dégâts aux cafards. Rien de plus contre les toupies.'),
  A('or', 'vampire', '🧛', 'Vampire', ['survie', 'combat'], { vampire: 0.35 }, 'Chaque duel gagné te rend 35 % des PV que tu as infligés.'),
  A('or', 'investisseur', '📈', 'Investisseur', ['argent'], { pv: -8, argent: 110 }, '−8 PV, +110 💰 tout de suite.'),
  A('or', 'polissage', '🔨', 'Polissage', ['combat', 'survie'], { polissage: 0.25 }, 'Les malus de tes pièces sont réduits d\'un quart pour la partie.'),
  A('or', 'gladiateur', '🏟️', 'Mission : gladiateur', ['combat', 'mission'], { mission: { quoi: 'victoires', seuil: 3, argent: 110 } }, 'Gagne 3 duels (à partir de maintenant) : +110 💰.'),
  A('or', 'atelier', '🧰', 'Atelier de poche', ['combat'], { points: { lames: 0.8, inertie: 0.8, puissance: 0.8 } }, '+0,8 point de Lames, d\'Inertie et de Rotation.'),
  A('or', 'rentier', '🏦', 'Rentier', ['argent'], { points: { tirelire: 10 } }, '+10 points de Tirelire (intérêts).'),
  A('or', 'trefle', '🍀', 'Trèfle à quatre feuilles', ['argent', 'cafards'], { points: { chance: 5, veine: 5 } }, '+5 points de Trèfle doré et +5 de Veine (offres rares).'),
  A('or', 'grandes-soldes', '🛍️', 'Grandes soldes', ['argent'], { prix: 0.75 }, '−25 % sur tous les prix de la boutique.'),
  A('or', 'placement', '🌱', 'Placement', ['argent'], { placement: { manches: 5, argent: 160 } }, 'Dans 5 manches : +160 💰.'),
  A('or', 'coeur-robuste', '❤️', 'Cœur robuste', ['survie'], { pv: 12 }, '+12 PV tout de suite (et PV max).'),
  A('or', 'serie', '🔥', 'Mission : série', ['combat', 'mission'], { mission: { quoi: 'serie', seuil: 2, points: { puissance: 3 } } }, 'Gagne 2 duels d\'affilée : +3 points de Rotation.'),
  A('or', 'croissance', '🌱', 'Croissance', ['combat'], { croissance: { puissance: 0.7 } }, '+0,7 point de Rotation après chaque duel, gagné ou perdu.'),
  A('or', 'economie-en-hausse', '📊', 'Économie en hausse', ['argent'], { croissant: 2 }, 'Chaque fin de manche rapporte 2 💰 de plus que la précédente (+2, +4, +6…).'),
  A('or', 'sang-froid', '🧊', 'Sang-froid', ['survie'], { plafond: 45 }, 'Un duel perdu ne peut jamais te coûter plus de 45 PV.'),
  A('or', 'outsider', '🆘', 'Outsider', ['argent','survie'], { retard: 14 }, '+14 💰 à chaque fin de manche tant que tu as moins de la moitié de tes PV max.'),
  A('or', 'mise', '💸', 'Mise', ['combat','argent'], { mise: { gain: 120, perte: 8 } }, 'Si tu gagnes ton prochain duel : +120 💰. Si tu le perds : 8 PV de plus.'),
  A('or', 'eleveur', '🪲', 'Éleveur de cafards', ['cafards','argent'], { points: { nid: 6, prime: 4, lames: -1.5 } }, '+6 cafards sur ton bureau et +4 points de Prime, mais −1,5 de Lames.'),
  A('or', 'pot-de-miel', '🍯', 'Pot de miel', ['cafards','argent'], { parCafard: 2.5 }, '+2,5 💰 par cafard écrasé (à partir de maintenant).'),
  A('or', 'adrenaline', '💉', 'Adrénaline', ['combat'], { points: { puissance: 3, elan: 2, endurance: -3 } }, '+3 points de Rotation et +2 d\'Élan, mais −3 d\'Endurance.'),
  // ---------------- 💎 PRISME (très rares)
  A('prisme', 'jumelle', '👯', 'Jumelle', ['combat', 'cafards'], { double: 0.95 }, 'Une toupie de plus à chaque lancer (avec 95 % des malus de l\'Engrenage double).'),
  A('prisme', 'phenix', '🐦‍🔥', 'Phénix', ['survie'], { phenix: 5 /* 15/12 (Louis) : 10 → 5 */ }, 'Une fois : quand tu tombes à 0 PV, tu reviens avec 5 PV.', 0.2 /* 15/12 (Louis) : la plus rare possible : 5 fois moins proposée que les autres Prismes */),
  A('prisme', 'tresor', '💎', 'Trésor', ['argent'], { argent: 220 }, '+220 💰 tout de suite.'),
  A('prisme', 'legende', '🏆', 'Mission : légende', ['argent', 'mission'], { mission: { quoi: 'argent', seuil: 120, argent: 250 } }, 'Finis une manche avec 120 💰 ou plus : +250 💰.'),
  A('prisme', 'midas', '👑', 'Midas', ['argent', 'cafards'], { points: { chance: 16, prime: 12 } }, '+16 points de Trèfle doré et +12 de Prime.'),
  A('prisme', 'tout-ou-rien', '🎯', 'Tout ou rien', ['combat'], { pvInfliges: 3 }, 'Tes duels gagnés font perdre 3 fois plus de PV à l\'adversaire.'),
  A('prisme', 'pieces-parfaites', '⚒️', 'Pièces parfaites', ['combat', 'survie'], { polissage: 0.7 }, 'Les malus de tes pièces sont réduits de 70 % pour la partie.'),
  A('prisme', 'exterminateur-total', '☢️', 'Exterminateur total', ['cafards'], { cafards: 3, points: { nid: 5, prime: 6 } }, 'Tes toupies font +200 % de dégâts aux cafards, +5 cafards sur ton bureau et +6 points de Prime.'),
  A('prisme', 'pluie-or', '🌧️', 'Pluie d\'or', ['argent'], { parManche: 26 }, '+26 💰 à chaque fin de manche.'),
  A('prisme', 'immortel', '🗿', 'Presque immortel', ['survie'], { bouclier: { charges: 2, mult: 0.5 } }, 'Tes 2 prochains duels perdus te coûtent 2 fois moins de PV.'),
  A('prisme', 'surpuissance', '💥', 'Surpuissance', ['combat'], { points: { puissance: 2, lames: 2 } }, '+2 points de Rotation et +2 de Lames.'),
  A('prisme', 'tout-gratuit', '🎟️', 'Tout gratuit', ['argent'], { gratuits: 6 }, 'Tes 6 prochains achats en boutique sont gratuits.'),
  A('prisme', 'mutation', '🧬', 'Mutation', ['combat'], { hasard: 11 }, '+11 points dans une stat de toupie tirée au hasard.'),
  A('prisme', 'banque-centrale', '🏛️', 'Banque centrale', ['argent'], { points: { tirelire: 26 } }, '+26 points de Tirelire (intérêts).'),
  A('prisme', 'marche-noir', '🕶️', 'Marché noir', ['argent'], { relances: 5, prix: 0.55 }, '5 relances gratuites à chaque boutique et −45 % sur tous les prix.'),
  A('prisme', 'roi-des-cafards', '🤴', 'Roi des cafards', ['cafards','argent'], { parCafard: 8 }, '+8 💰 par cafard écrasé (à partir de maintenant).'),
  A('prisme', 'croissance-folle', '🌳', 'Croissance folle', ['combat'], { croissance: { puissance: 1.2, lames: 1.2 } }, '+1,2 point de Rotation et de Lames après chaque duel, gagné ou perdu.'),
  A('prisme', 'rempart', '🏰', 'Rempart', ['survie'], { plafond: 38 }, 'Un duel perdu ne peut jamais te coûter plus de 38 PV.'),
  A('prisme', 'boom', '🚀', 'Boom économique', ['argent'], { croissant: 7 }, 'Chaque fin de manche rapporte 7 💰 de plus que la précédente (+7, +14, +21…).'),
  A('prisme', 'regeneration-divine', '✨', 'Régénération divine', ['survie'], { regen: 4 }, '+4 PV à chaque fin de manche (jusqu\'à tes PV max).'),
  A('prisme', 'jackpot', '🎰', 'Jackpot', ['argent'], { loterie: { chance: 0.25, argent: 150 } }, 'À chaque fin de manche : 25 % de chance de gagner 150 💰.'),
  A('prisme', 'kamikaze', '💣', 'Kamikaze', ['combat'], { points: { lames: 4, puissance: 4, inertie: -4, endurance: -4 } }, '+4 points de Lames et +4 de Rotation, mais −4 d\'Inertie et −4 d\'Endurance.'),
  A('prisme', 'vengeance', '⚡', 'Vengeance', ['combat'], { revanche: 4 }, 'Après un duel perdu, ton prochain duel gagné fait perdre 4 fois plus de PV.'),
];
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
