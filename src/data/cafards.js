// Les cafards et leur ÉVOLUTION. Après chaque duel contre un joueur (= à chaque nouvelle étape), les cafards mutent :
// ils deviennent plus résistants ET de nouvelles espèces arrivent, chacune contrée par des stats différentes.
// But : empêcher la stratégie « je farme l'argent au début, je sacrifie mes vies, puis j'améliore tout d'un coup » —
// une toupie restée faible ne tue plus rien (donc ne gagne plus rien) quand les cafards ont évolué.

// 27/12 (Louis : « c'est bien de baisser l'argent des gros gobelins. Attention, faut quand même qu'ils donnent plus que les gobelins normaux ») : le supplément des
// espèces est divisé par deux : gros, blindé, coureur ×2 → ×1,5 ; piégeur ×3 → ×2 (docs/ARGENT-GOBELINS.md). Ancien : globalThis.__GROS_GOBELINS_AVANT_27_12 = true
export const GROS_AVANT = !!globalThis.__GROS_GOBELINS_AVANT_27_12;
const PRIME_GROS = GROS_AVANT ? 2 : 1.5, PRIME_PIEGEUR = GROS_AVANT ? 3 : 2;

export const TYPES = {
  // Mannequin d'entraînement : immobile, vie infinie (mode Entraînement uniquement)
  mannequin: { nom: 'Mannequin', icone: '🎯', vie: 1e12, taille: 2.4, vitesse: 0, prime: 0, couleur: 0xc8a165, fixe: true, masse: 1e6,
    desc: 'Cible immobile pour tester sa toupie.' },
  cafard: { nom: 'Gobelin', icone: '🧌', vie: 1, taille: 1, vitesse: 1, prime: 1, couleur: 0x5a3214,
    desc: 'Le gobelin de base.' },
  gros: { nom: 'Gros gobelin', icone: '🧌', /* 24/12 : ex-🐛 */ vie: 2.2, taille: 1.35, vitesse: 0.65, prime: PRIME_GROS, masse: 3, couleur: 0x3e2210,
    desc: 'Énorme et lourd : il repousse les toupies légères.', contre: ['poids', 'lames'] },
  blinde: { nom: 'Gobelin blindé', icone: '🛡️', vie: 1.6, taille: 1.1, vitesse: 0.8, prime: PRIME_GROS, armure: 0.25, couleur: 0x56616d, metal: true,
    desc: 'Armure : chaque coup perd une partie de ses dégâts. Il faut frapper fort.', contre: ['lames', 'critique'] },
  coureur: { nom: 'Gobelin coureur', icone: '💨', vie: 0.8, taille: 0.9, vitesse: 3.2, prime: PRIME_GROS, fuite: true, couleur: 0xa5713a,
    desc: 'Très rapide, il fuit la toupie.', contre: ['diametre', 'tornade'] },
  araignee: { nom: 'Gobelin piégeur', icone: '🧌', /* 24/12 : ex-Araignée (nom, icône, texte ; mêmes chiffres, même toile au sol) */ vie: 2, taille: 1.2, vitesse: 1.2, prime: PRIME_PIEGEUR, toile: true, couleur: 0x1d1d22,
    desc: globalThis.__PIEGES_AVANT_26_12 ? 'Pose des pièges qui engluent la toupie et la font ralentir.' : 'Pose des pièges : la toupie ralentit et perd un peu de rotation chaque fois qu\'elle entre dedans (moins si elle est lourde).', contre: ['poids', 'elan', 'feu'] },
};

// 💰 entiers payés pour un gobelin qui vaut « brut » (centimes gardés dans « reste » : une Prime ×1,2 finit vraiment par rapporter plus).
// 27/12 (Louis : « faut quand même qu'ils donnent plus que les gobelins normaux ») : à ×1,5, l'arrondi pouvait payer un gros gobelin comme un normal (étapes 3 et 4 :
// +3 ou +4 tous les deux). Un gros gobelin paie donc toujours au moins 1 💰 de plus que le maximum d'un gobelin normal (même Prime, doré et Combo) ; ce 💰 avancé
// est repris sur les centimes des gobelins suivants : le total de la partie ne change pas.
export function payer(reste, brut, prime = 1) {
  const du = reste + brut, gain = GROS_AVANT || prime <= 1 ? Math.max(0, Math.floor(du)) : Math.max(Math.floor(du), Math.ceil(brut / prime - 1e-9) + 1);
  return [gain, du - gain];
}

// (ancien, jusqu'au 25/12) Proportions de chaque espèce, décalées de 2 étapes par compositionAvant
export const COMPOSITION = [
  { cafard: 1 },
  { cafard: 0.7, gros: 0.3 },
  { cafard: 0.45, gros: 0.2, blinde: 0.2, coureur: 0.15 },
  { cafard: 0.3, gros: 0.15, blinde: 0.2, coureur: 0.15, araignee: 0.2 },
  { cafard: 0.3, gros: 0.15, blinde: 0.2, coureur: 0.15, araignee: 0.2 },
];
// 17/12 soir (Louis) : étapes 1 à 3 = cafards de base seulement, les espèces plus grosses (qui rapportent plus) arrivent ensuite : le mélange est décalé de 2 étapes. Ancien : globalThis.__COMPOSITION_V1 = true
const compositionAvant = etape => COMPOSITION[Math.min(COMPOSITION.length, Math.max(1, globalThis.__ANCIEN_17_12 || globalThis.__COMPOSITION_V1 ? etape : etape - 2)) - 1];

// 25/12 (Louis, oui au réglage B : « ça peut éviter que les joueurs s'ennuient au début de voir tout le temps la même chose ») : les espèces arrivent
// une étape plus tôt, plus un piégeur dès l'étape 4 (docs/MELANGE-GOBELINS.md). Étapes 1 et 2 (tutoriel) : gobelin de base seulement ; 5 et + : dernier mélange.
// Parts multiples de 0,1 ou mélange final : 10 gobelins → 3 gros à l'étape 3 ; 2 gros, 2 blindés, 1 coureur, 1 piégeur à la 4. Ancien : globalThis.__COMPOSITION_17_12 = true
export const COMPOSITION_25_12 = [
  { cafard: 1 },
  { cafard: 1 },
  { cafard: 0.7, gros: 0.3 },
  { cafard: 0.4, gros: 0.2, blinde: 0.2, coureur: 0.1, araignee: 0.1 },
  { cafard: 0.3, gros: 0.15, blinde: 0.2, coureur: 0.15, araignee: 0.2 },
];
const melangeAvant = () => globalThis.__ANCIEN_17_12 || globalThis.__COMPOSITION_V1 || globalThis.__COMPOSITION_17_12;
export const compositionEtape = etape => (melangeAvant() ? compositionAvant(etape) : COMPOSITION_25_12[Math.min(COMPOSITION_25_12.length, Math.max(1, etape)) - 1]);
// Le modèle des bots (bots.js, jouerLancerBot) est calé sur l'ancien mélange : [gobelins écrasés, argent] du mélange d'aujourd'hui ÷ ceux de l'ancien.
// FACILITE = poids de chaque espèce dans le total écrasé, mesuré en vraie physique (48 mesures, écart type 2,3 %).
const FACILITE = { cafard: 1, gros: 0.35, blinde: 0.66, coureur: 0.33, araignee: 0.19 };
// 27/12 : le modèle des bots est calé avec les anciennes primes ; le supplément des espèces a changé, donc un gobelin écrasé y paie 1 + (ancien − 1) × PART_SUPPLEMENT.
export const PRIME_CALEE = { cafard: 1, gros: 2, blinde: 2, coureur: 2, araignee: 3 }, PART_SUPPLEMENT = PRIME_GROS - 1;
export function rapportMelange(etape) {
  const somme = (c, prime) => Object.entries(c).reduce((a, [t, p]) => a + p * FACILITE[t] * (prime ? PRIME_CALEE[t] : 1), 0), a = compositionEtape(etape), b = compositionAvant(etape);
  return [somme(a, false) / somme(b, false), somme(a, true) / somme(b, true)];
}
export { compositionAvant };

// Espèces qui apparaissent pour la première fois à cette étape
export function nouveauxTypes(etape) {
  if (etape <= 1) return [];
  const avant = Object.keys(compositionEtape(etape - 1)), maintenant = Object.keys(compositionEtape(etape));
  return maintenant.filter(t => !avant.includes(t));
}

// Tirage d'une liste d'espèces pour une vague (répartition exacte, puis mélange)
export function especesVague(nombre, etape, rand = Math.random) {
  nombre = Math.max(0, Math.round(nombre)); // (sécurité : toujours un nombre entier de cafards)
  const comp = Object.entries(compositionEtape(etape)), liste = [];
  for (const [t, part] of comp) for (let i = 0; i < Math.round(part * nombre); i++) liste.push(t);
  while (liste.length < nombre) liste.push('cafard');
  liste.length = nombre;
  for (let i = liste.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [liste[i], liste[j]] = [liste[j], liste[i]]; }
  return liste;
}
