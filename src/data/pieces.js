import { TERRAINS } from './terrains.js';
// Le catalogue des pièces. Toupie = 4 emplacements (base, couronne, pointe, âme) ; lanceur = 2 (engrenage, ressort).
// Chaque pièce donne des NIVEAUX dans les stats du jeu 1 (voir src/stats.js).
//
// RÈGLE D'ÉQUILIBRAGE : chaque pièce a autant de bonus que de malus (somme pondérée des niveaux = 0, vérifiée par
// tests/equilibre.mjs ; un niveau de Multi-lancer vaut 14, car une toupie de plus double presque tout).
// Une pièce rare n'est donc pas « meilleure » : elle est plus spécialisée. Les doublons débloquent des NIVEAUX de pièce
// qui amplifient TOUT (bonus ET malus) : une pièce niveau 2 est plus extrême, pas plus forte.
//
// On choisit ses pièces AVANT la partie : une fois la partie lancée, tout est verrouillé jusqu'à la fin.

export const SLOTS = [
  { id: 'base', groupe: 'toupie', nom: 'Base', icone: '⚙️', desc: 'Le cœur de la toupie : son poids et sa tenue.' },
  { id: 'couronne', groupe: 'toupie', nom: 'Couronne', icone: '👑', desc: 'Le tour de la toupie : c\'est elle qui frappe les cafards et les autres toupies.' },
  { id: 'pointe', groupe: 'toupie', nom: 'Pointe', icone: '🔻', desc: 'Ce qui touche le plateau : vitesse et équilibre.' },
  { id: 'ame', groupe: 'toupie', nom: 'Âme', icone: '✴️', desc: 'Le signe sur le dessus de la toupie : un pouvoir, contre un sacrifice.' },
  { id: 'engrenage', groupe: 'lanceur', nom: 'Engrenage', icone: '⚙️', desc: 'Donne la vitesse de rotation. Un gros engrenage prend la place du ressort : moins d\'élan.' },
  { id: 'ressort', groupe: 'lanceur', nom: 'Ressort', icone: '🌀', desc: 'Donne l\'élan. Un gros ressort prend la place de l\'engrenage : moins de rotation.' },
];

export const RARETES = {
  commune: { nom: 'Commune', couleur: '#b9c2cc', chance: 55 },
  rare: { nom: 'Rare', couleur: '#4aa3ff', chance: 30 },
  epique: { nom: 'Épique', couleur: '#b56cff', chance: 12 },
  legendaire: { nom: 'Légendaire', couleur: '#ffb020', chance: 3 },
  mythique: { nom: 'Mythique', couleur: '#ff4fd8', chance: 0 }, // tirés à part : skins et bureaux (ouverture3d.js), pièces mythiques (tirerBoite)
};
export const CHANCE_SKIN = 0.006; // (obsolète depuis le 29/11 : un skin = doublon d'une pièce déjà au niveau 5, voir ouverture3d.js)
export const CHANCE_BUREAU = 0.01; // par boîte : un bureau mythique pas encore gagné (très rare)

// Niveaux de pièce : avec N exemplaires, on peut jouer la pièce jusqu'au niveau N (max 5).
// Niveau k : tous les bonus ET tous les malus ×(1 + 0,5 × (k − 1)) → ×1,5 au niveau 2, ×2 au niveau 3…
export const NIVEAU_PIECE_MAX = 5;
// Certaines pièces n'ont qu'un niveau (pièces mythiques, ex. l'engrenage double : Louis, 29/11)
export const nivMaxPiece = p => p?.niveauMax || NIVEAU_PIECE_MAX;
export const CHANCE_PIECE_MYTHIQUE = 0.01; // par boîte : une pièce mythique (très rare)
export const POIDS_EQUILIBRAGE = { multi: 60 }; // 2/12 : 9 → 60 : le lanceur double perd beaucoup d'Élan et de Rotation (vitesse ×0,38), les toupies restent entières (480 duels : double 37 % / simple 33 %) // 14 → 11 (28/11) : engrenage double trop puni
export const multiplicateurNiveau = k => 1 + 0.5 * (Math.max(1, k) - 1);
// Les pièces agissent en douceur : leurs niveaux sont ×0,6 (sans arrondi : bonus et malus restent exactement équilibrés)
// 5/12 (Louis : combats épiques, pas de one-shot) : PENTE GLOBALE = valeur d'UN niveau, pour toutes les stats linéaires (pièces ET
// achats). Réglée pour que le pire 1er coup (toupie la plus offensive contre la plus fragile, pièces niveau 5) reste vers 60 %
// de la vie (tests/equilibrage/premier-coup.mjs). La formule des dégâts ne change pas.
export const PENTE_GLOBALE = globalThis.__PENTE_GLOBALE ?? 0.19;
export const FORCE_PIECES = 0.45; // 5/12 (Louis : stats linéaires, spécialisations moins fortes) : 0,6 → 0,45
export function niveauxPiece(p, k = 1) {
  k = Math.min(k, nivMaxPiece(p));
  const m = multiplicateurNiveau(k) * FORCE_PIECES, r = {};
  // Multi-lancer : une pièce lance au plus UNE toupie de plus. Son effet est donc plafonné (bonus et malus ensemble,
  // pour rester équilibrée) : l'engrenage double ne monte plus au-delà du niveau où il atteint exactement 1 toupie.
  const mm = p.niveaux.multi ? 1 / p.niveaux.multi : m;
  if (p.niveaux.multi) { for (const [s, v] of Object.entries(p.niveaux)) r[s] = s === 'multi' ? 1 : v / PENTE_GLOBALE; return r; } // effet FIXE quelle que soit la pente globale // 5/12 : une pièce Multi donne EXACTEMENT 1 toupie (sans FORCE_PIECES ni niveau), malus fixés dans sa définition
  for (const [s, v] of Object.entries(p.niveaux)) r[s] = v * mm; // sans arrondi : l'affichage arrondit, le budget reste exact
  return r;
}

// niveaux : ajoutés aux stats (ids de src/stats.js) ; forme : utilisée par topMesh.js pour dessiner la pièce
export const PIECES = [
  // ---------- BASES ----------
  { id: 'base-standard', slot: 'base', nom: 'Base standard', rarete: 'commune', forme: 'standard', couleur: 0x8f99a5,
    niveaux: {}, desc: 'Équilibrée, sans surprise.' },
  { id: 'base-plomb', slot: 'base', nom: 'Base en plomb', rarete: 'rare', forme: 'lourde', couleur: 0x4f5864,
    niveaux: { poids: 6, inertie: 4, elan: -3, precision: -2 }, desc: 'Très lourde : dure à bousculer et parfaite pour pousser l\'adversaire dans les bords ; mais elle sort lentement du lanceur (Élan −) et son poids fait dévier le lancer (Précision −).' }, // 5/12 : ancien malus Rotation/Rebond (5,7e : lourde ET lente à tourner, elle frappait mou)
  { id: 'base-alu', slot: 'base', nom: 'Base alu ajourée', rarete: 'rare', forme: 'legere', couleur: 0xd7dde3,
    niveaux: { elan: 4, glisse: 3, poids: -4, inertie: -3 }, desc: 'Légère et rapide, mais facile à repousser.' },
  { id: 'base-gyro', slot: 'base', nom: 'Base gyroscope', rarete: 'epique', forme: 'gyro', couleur: 0x2e8b7a,
    niveaux: { equilibre: 6, inertie: 2, lames: -4, puissance: -3 }, desc: 'Un anneau intérieur qui la garde droite ; il absorbe une partie du lancer (Rotation −) et ôte du mordant (Lames −).' },
  { id: 'base-noyau', slot: 'base', nom: 'Noyau de météorite', rarete: 'legendaire', forme: 'noyau', couleur: 0x6b2f9e,
    niveaux: { poids: 5, lames: 4, puissance: 3, equilibre: -4, endurance: -3, precision: -2 }, desc: 'Une pierre tombée du ciel : un bélier lourd et dur, mais irrégulier : elle tangue (Équilibre −), s\'use vite (Perte de vitesse +) et rend le lancer imprévisible (Précision −).' },

  // ---------- COURONNES ----------
  { id: 'couronne-standard', slot: 'couronne', nom: 'Couronne ronde', rarete: 'commune', forme: 'standard', couleur: 0xc0392b,
    niveaux: {}, desc: 'Un anneau tout simple.' },
  { id: 'couronne-large', slot: 'couronne', nom: 'Couronne large', rarete: 'commune', forme: 'large', couleur: 0x16a085,
    niveaux: { diametre: 5, poids: 1, puissance: -3, equilibre: -2 }, desc: 'Plus grande : touche plus de cafards ; plus dure à mettre en rotation (Rotation −) et plus haute en bord (Équilibre −).' },
  { id: 'couronne-dents', slot: 'couronne', nom: 'Couronne dentée', rarete: 'rare', forme: 'dents', couleur: 0xe67e22,
    niveaux: { lames: 5, critique: 3, endurance: -5, equilibre: -3 }, desc: 'Des dents qui mordent, mais qui freinent et secouent.' },
  { id: 'couronne-bouclier', slot: 'couronne', nom: 'Couronne bouclier', rarete: 'rare', forme: 'bouclier', couleur: 0x2c6fbb,
    niveaux: { inertie: 6, diametre: 2, blocage: 2, lames: -5, precision: -2 }, desc: 'Lisse et épaisse : encaisse les chocs (et en bloque quelques-uns), mais frappe peu (Lames −) et cache la jauge du lanceur (Précision −).' },
  // 1/12 (Louis) : pièces à MALUS D'ÉCONOMIE (prime, intérêts, cafards) contre des stats de combat plus fortes, et une pièce
  // « tout pour les intérêts » (moins de cafards, beaucoup plus d'intérêts). La forme explique l'effet (règle 5).
  { id: 'couronne-broyeuse', slot: 'couronne', nom: 'Couronne broyeuse', rarete: 'epique', forme: 'dents', couleur: 0x8e2b2b,
    niveaux: { lames: 5, poids: 2, prime: -4 }, desc: 'Ses dents broient les cafards : il n\'en reste rien à revendre (prime réduite), mais elle frappe très fort.' },
  { id: 'base-lestee', slot: 'base', nom: 'Base lestée', rarete: 'rare', forme: 'lourde', couleur: 0x3b3f46,
    niveaux: { poids: 4, inertie: 3, equilibre: 2, tirelire: -4 }, desc: 'Son compartiment à pièces est coulé dans le plomb : très stable, mais plus d\'épargne (intérêts réduits).' },
  { id: 'pointe-friction', slot: 'pointe', nom: 'Pointe à friction', rarete: 'rare', forme: 'ventouse', couleur: 0x6b4b2b,
    niveaux: { endurance: 4, glisse: 2, prime: -3 }, desc: 'Accroche le plateau et tourne longtemps, mais écrase mal les cafards (prime réduite).' },
  { id: 'ame-epouvantail', slot: 'ame', nom: 'Âme épouvantail', rarete: 'rare', forme: 'oeil', couleur: 0xc0392b,
    niveaux: { critique: 3, endurance: 3, nid: -5 }, desc: 'Un œil menaçant : les cafards fuient le bureau (5 de moins), mais la toupie, sans distraction, frappe juste et tient longtemps.' },
  { id: 'ame-dragon', slot: 'ame', nom: 'Âme dragon', rarete: 'epique', forme: 'dragon', couleur: 0x1f4a35,
    niveaux: { tirelire: 4, nid: -4 }, desc: 'Un dragon couché sur son trésor : il chasse les cafards du bureau, mais fait fructifier l\'or (beaucoup plus d\'intérêts).' },
  // 1/12 (Louis) : l'ANCIENNE Couronne bouclier (avant l'ajout du Blocage), gardée comme pièce à part entière
  { id: 'couronne-galet', slot: 'couronne', nom: 'Couronne galet', rarete: 'rare', forme: 'bouclier', couleur: 0x7d8a96,
    niveaux: { inertie: 6, diametre: 2, lames: -5, rebond: -2 }, desc: 'Lisse et épaisse comme un galet : encaisse les chocs, mais frappe peu (Lames −) et rebondit mal, comme une pierre (Rebond −).' },
  // 3/12 (idée de Louis) : couronne montée sur roulement à billes — la toupie tourne DEDANS, l'anneau reste presque immobile.
  // Un coup frappe un anneau qui n'est pas solidaire de la toupie : la rotation est protégée (la plus forte Inertie des couronnes).
  // En échange, l'anneau immobile ne coupe plus rien (Lames −) et les billes freinent la rotation (Perte de vitesse +).
  { id: 'couronne-roulement', slot: 'couronne', nom: 'Couronne à roulement', rarete: 'epique', forme: 'roulement', couleur: 0xb8c2cc,
    niveaux: { inertie: 12, endurance: -4, lames: -5 }, desc: 'Un anneau monté sur roulement à billes : la toupie tourne dedans, l\'anneau reste presque immobile. Les coups glissent dessus sans toucher la rotation (Inertie énorme), mais il ne coupe plus rien (Lames −) et ses billes freinent la toupie (Perte de vitesse +).' },
  { id: 'base-ecailles', slot: 'base', nom: 'Base à écailles', rarete: 'epique', forme: 'lourde', couleur: 0x4f7a68,
    niveaux: { blocage: 4, poids: 2, puissance: -2, rebond: -2 }, desc: 'Lourde et couverte d\'écailles d\'acier : bloque une partie des coups ; plus dure à lancer en rotation (Rotation −), les écailles amortissent les rebonds (Rebond −).' },
  { id: 'couronne-lames', slot: 'couronne', nom: 'Couronne à lames', rarete: 'epique', forme: 'lames', couleur: 0xd8dde4,
    niveaux: { lames: 8, critique: 4, equilibre: -6, endurance: -4, inertie: -2 }, desc: 'Des lames de faucille : 2 au niveau 1, une de plus à chaque niveau. Dangereuse… pour tout le monde.' },
  { id: 'couronne-inertie', slot: 'couronne', nom: 'Anneau d\'inertie', rarete: 'legendaire', forme: 'inertie', couleur: 0xffc531,
    niveaux: { inertie: 5, endurance: 3, poids: 3, lames: -3, precision: -3, rebond: -2 }, desc: 'Un anneau massif, toute sa masse au bord : grosse Inertie (encaisse les chocs et perd moins de vitesse) ; lisse (Lames −), il déséquilibre le lancer (Précision −) et rebondit mal (Rebond −).' },

  // ---------- POINTES ----------
  { id: 'pointe-standard', slot: 'pointe', nom: 'Pointe standard', rarete: 'commune', forme: 'standard', couleur: 0x7f8c8d,
    niveaux: {}, desc: 'Ni trop fine, ni trop large.' },
  { id: 'pointe-ventouse', slot: 'pointe', nom: 'Pointe ventouse', rarete: 'commune', forme: 'ventouse', couleur: 0x27ae60,
    niveaux: { equilibre: 4, inertie: 1, glisse: -5 }, desc: 'Colle un peu au bureau : stable, mais glisse mal.' },
  { id: 'pointe-clou', slot: 'pointe', nom: 'Pointe clou', rarete: 'rare', forme: 'clou', couleur: 0xaab4bd,
    niveaux: { elan: 6, glisse: 5, equilibre: -8, endurance: -3 }, desc: 'Très fine : énormément de vitesse, mais énormément moins d\'équilibre.' },
  { id: 'pointe-foreuse', slot: 'pointe', nom: 'Pointe foreuse', rarete: 'rare', forme: 'foreuse', couleur: 0xb8860b,
    niveaux: { equilibre: 7, inertie: 2, elan: -5, endurance: -4 }, desc: 'Plantée dans le bureau : énormément de stabilité, mais lente et vite fatiguée.' },
  { id: 'pointe-diamant', slot: 'pointe', nom: 'Pointe diamant', rarete: 'legendaire', forme: 'diamant', couleur: 0xbfefff,
    niveaux: { endurance: 6, glisse: 4, poids: -5, lames: -5 }, desc: 'Ne s\'use presque pas et glisse à merveille, mais la toupie devient légère et inoffensive.' },
  { id: 'pointe-bille', slot: 'pointe', nom: 'Pointe bille', rarete: 'epique', forme: 'bille', couleur: 0xecf0f1,
    niveaux: { endurance: 5, glisse: 3, lames: -4, equilibre: -4 }, desc: 'Roule sans frotter : tourne très longtemps, mais tient mal et frappe mollement.' },

  // ---------- ÂMES (les pouvoirs du jeu 1, contre un sacrifice) ----------
  { id: 'ame-vide', slot: 'ame', nom: 'Sans âme', rarete: 'commune', forme: 'vide', couleur: 0x95a5a6,
    niveaux: {}, desc: 'Pas de pouvoir.' },
  { id: 'ame-oeil', slot: 'ame', nom: 'Œil de lynx', rarete: 'rare', forme: 'oeil', couleur: 0x1abc9c,
    niveaux: { precision: 5, critique: 3, poids: -4, lames: -4 }, desc: 'Vise juste et frappe là où ça fait mal, mais tape moins fort.' },
  { id: 'ame-aimant', slot: 'ame', nom: 'Âme aimant', rarete: 'rare', forme: 'aimant', couleur: 0xe74c3c,
    niveaux: { poids: 4, inertie: 2, precision: -3, combo: -2 }, desc: 'Un gros aimant en fer au cœur de la toupie : lourde et stable, mais il dévie le lanceur (Précision −) et repousse les cafards en file (Combo −).' }, // (29/11 : l'Agressivité est retirée du jeu)
  { id: 'ame-ressort', slot: 'ame', nom: 'Âme ressort', rarete: 'rare', forme: 'ressort', couleur: 0x3498db,
    niveaux: { rebond: 8, precision: -4, lames: -2 }, desc: 'Un ressort dans l\'axe : il renvoie la toupie sur les bords en gardant sa vitesse ; mais il oscille au lancer (Précision −) et amortit un peu ses propres coups (Lames −).' }, // 5/12 : ancien malus Inertie/Poids (6,2e de moyenne : une toupie légère ET molle était broyée)
  { id: 'ame-flamme', slot: 'ame', nom: 'Âme de flamme', rarete: 'epique', forme: 'flamme', couleur: 0xff6b1a,
    niveaux: { feu: 6, endurance: -3, equilibre: -3 }, desc: 'Laisse une traînée de feu qui brûle les cafards… et se consume.' },
  { id: 'ame-sangsue', slot: 'ame', nom: 'Âme sangsue', rarete: 'epique', forme: 'sangsue', couleur: 0x2ecc71,
    niveaux: { souffle: 6, lames: -3, rebond: -2 }, desc: 'Chaque cafard écrasé lui rend de la rotation ; molle, elle ne coupe pas (Lames −) et s\'écrase sur les bords (Rebond −).' },
  { id: 'ame-cyclone', slot: 'ame', nom: 'Âme cyclone', rarete: 'epique', forme: 'cyclone', couleur: 0xb2bec3,
    niveaux: { tornade: 6, endurance: -1.6, equilibre: -2, poids: -2 }, desc: 'Aspire les cafards proches ; brasser l\'air lui coûte un peu de rotation (Perte de vitesse +), son tourbillon allège la toupie (Poids −) et la fait tanguer (Équilibre −).' },
  { id: 'ame-fer', slot: 'ame', nom: 'Fer à cheval', rarete: 'rare', forme: 'fer', couleur: 0xc0c7cf,
    niveaux: { veine: 5, endurance: -3, lames: -2 }, desc: 'Porte-bonheur : la boutique propose plus souvent des améliorations rares, mais ce fer pèse sur la rotation.' },
  { id: 'ame-coeur', slot: 'ame', nom: 'Âme cœur', rarete: 'rare', forme: 'coeur', couleur: 0xe8435a,
    niveaux: { vitalite: 4, lames: -2 }, desc: 'Un cœur qui bat sur la toupie : tu commences la partie avec plus de PV, mais elle frappe moins fort.' },
  { id: 'ame-carapace', slot: 'ame', nom: 'Âme carapace', rarete: 'legendaire', forme: 'carapace', couleur: 0xf1c40f,
    niveaux: { blocage: 5, inertie: 1, lames: -2, elan: -2 }, desc: 'Une carapace dorée : une partie des coups reçus en duel sont bloqués (stat Blocage).' },

  // ---------- LANCEUR : ENGRENAGES (rotation) ----------
  { id: 'engrenage-standard', slot: 'engrenage', nom: 'Engrenage standard', rarete: 'commune', forme: 'standard', couleur: 0x9aa3ad,
    niveaux: {}, desc: 'Moyen en tout.' },
  { id: 'engrenage-fin', slot: 'engrenage', nom: 'Engrenage fin', rarete: 'commune', forme: 'fin', couleur: 0x7fb3d5,
    niveaux: { precision: 3, puissance: -3 }, desc: 'Petites dents régulières : jauge plus facile, rotation plus faible.' },
  { id: 'engrenage-grand', slot: 'engrenage', nom: 'Grand engrenage', rarete: 'rare', forme: 'grand', couleur: 0xb08d57,
    niveaux: { puissance: 5, elan: -5 }, desc: 'Fait tourner la toupie bien plus vite, mais laisse peu de place au ressort.' },
  { id: 'engrenage-turbo', slot: 'engrenage', nom: 'Engrenage turbo', rarete: 'epique', forme: 'turbo', couleur: 0xe74c3c,
    niveaux: { puissance: 8, elan: -5, precision: -3 }, desc: 'Rotation énorme, mais lancer mou et jauge capricieuse.' },
  { id: 'engrenage-double', slot: 'engrenage', nom: 'Engrenage double', rarete: 'mythique', niveauMax: 1, forme: 'double', couleur: 0xffc531, // mythique, 1 seul niveau (29/11)
    // 5/12 (stats linéaires) : 600 → 231 tr/min (×0,385) et 0,95 → 0,53 m/s, l'effet mesuré équilibré (simulation à 2 vraies toupies)
    niveaux: { multi: 1, puissance: -3.24, elan: -4.4 }, desc: 'Lance deux toupies entières d\'un coup, mais le lanceur, qui partage son effort entre les deux, est beaucoup moins puissant : elles partent lentement et tournent moins vite.' },

  // ---------- LANCEUR : RESSORTS (élan) ----------
  { id: 'ressort-standard', slot: 'ressort', nom: 'Ressort standard', rarete: 'commune', forme: 'standard', couleur: 0x9aa3ad,
    niveaux: {}, desc: 'Moyen en tout.' },
  { id: 'ressort-souple', slot: 'ressort', nom: 'Ressort souple', rarete: 'commune', forme: 'souple', couleur: 0x82e0aa,
    niveaux: { puissance: 3, elan: -3 }, desc: 'Petit ressort : laisse de la place à l\'engrenage, mais lance doucement.' },
  { id: 'ressort-renforce', slot: 'ressort', nom: 'Ressort renforcé', rarete: 'rare', forme: 'renforce', couleur: 0x5d6d7e,
    niveaux: { elan: 5, puissance: -5 }, desc: 'Lance fort et loin, mais prend la place de l\'engrenage.' },
  { id: 'ressort-catapulte', slot: 'ressort', nom: 'Ressort catapulte', rarete: 'epique', forme: 'catapulte', couleur: 0xd35400,
    niveaux: { elan: 8, puissance: -6, precision: -2 }, desc: 'Propulse la toupie comme un boulet, mais elle tourne peu.' },
  { id: 'ressort-detente', slot: 'ressort', nom: 'Ressort à double détente', rarete: 'legendaire', forme: 'detente', couleur: 0xffc531,
    niveaux: { elan: 5, puissance: 5, precision: -6, equilibre: -4 }, desc: 'Lance fort ET fait tourner vite, mais la jauge devient capricieuse et la toupie part de travers.' },

  // ---------- EXTENSION : pièces d'économie et de spécialisation (toujours somme des niveaux = 0) ----------
  { id: 'base-plume', slot: 'base', nom: 'Base plume', rarete: 'commune', forme: 'legere', couleur: 0xf5f0e6,
    niveaux: { elan: 3, endurance: 2, poids: -5 }, desc: 'Ultra-légère : part vite et tourne longtemps, mais s\'envole au moindre choc.' },
  { id: 'base-coeur', slot: 'base', nom: 'Base cœur de réserve', rarete: 'epique', forme: 'coeur', couleur: 0x8a2d3b,
    niveaux: { vitalite: 8, prime: -3, puissance: -2 }, desc: 'Une chambre épaisse abrite un cœur de secours : beaucoup de PV au départ ; la chambre prend la place du mécanisme (Rotation −) et le soigner coûte (Prime −).' },
  { id: 'base-tirelire', slot: 'base', nom: 'Base tirelire', rarete: 'rare', forme: 'tirelire', couleur: 0xf78fb3,
    niveaux: { prime: 5, poids: -3, inertie: -2 }, desc: 'Chaque cafard rapporte plus, mais la toupie est fragile.' },
  { id: 'base-aimantee', slot: 'base', nom: 'Base aimantée', rarete: 'rare', forme: 'gyro', couleur: 0xc0392b,
    niveaux: { equilibre: 4, rebond: -2, precision: -2 }, desc: 'Aimantée au plateau : elle tient debout plus longtemps, mais colle aux bords (Rebond −) et tire sur le lanceur (Précision −).' },
  { id: 'base-ressorts', slot: 'base', nom: 'Base à ressorts', rarete: 'epique', forme: 'legere', couleur: 0x74b9ff,
    niveaux: { rebond: 7, equilibre: -4, poids: -3 }, desc: 'Rebondit sur tout, mais tient mal debout.' },
  { id: 'base-tresor', slot: 'base', nom: 'Base au trésor', rarete: 'legendaire', forme: 'tresor', couleur: 0xffd700,
    niveaux: { chance: 4, prime: 3, combo: 2, equilibre: -4, inertie: -3, endurance: -2 }, desc: 'Une toupie de collectionneur : elle fait pleuvoir l\'or, mais chargée de pièces et de joyaux mal répartis, elle est déséquilibrée et fragile en duel.' },
  { id: 'couronne-epines', slot: 'couronne', nom: 'Couronne d\'épines', rarete: 'commune', forme: 'dents', couleur: 0x6d4c41,
    niveaux: { lames: 3, inertie: -3 }, desc: 'Pique un peu, mais encaisse mal les chocs.' },
  { id: 'couronne-crocs', slot: 'couronne', nom: 'Couronne à crocs', rarete: 'rare', forme: 'dents', couleur: 0xecf0f1,
    niveaux: { critique: 6, lames: -2, endurance: -4 }, desc: 'Des crocs qui trouvent les points faibles : coups critiques fréquents.' },
  { id: 'couronne-chaine', slot: 'couronne', nom: 'Couronne à chaîne', rarete: 'rare', forme: 'large', couleur: 0x95a5a6,
    niveaux: { combo: 5, diametre: 2, equilibre: -3, endurance: -4 }, desc: 'Enchaîne les cafards : gros bonus de combo, mais s\'épuise vite.' },
  { id: 'ame-tesla', slot: 'ame', nom: 'Bobine Tesla', rarete: 'epique', forme: 'tesla', couleur: 0x7fd4ff,
    niveaux: { arc: 6, endurance: -3, equilibre: -3 }, desc: 'Une bobine de cuivre : la rotation ET le déplacement de la toupie la chargent : plus elle tourne vite et plus elle fonce, plus elle tire d\'éclairs (à 600 tr/min : 1 toutes les 6 s à l\'arrêt, 3 s à 24 cm/s, 1,5 s à 73 cm/s, sans plafond) sur l\'ennemi le plus proche. Elle puise dans la rotation, et perchée en haut, elle remonte le centre de gravité (moins d\'Équilibre).' },
  { id: 'ame-filiere', slot: 'ame', nom: 'Filière d\'araignée', rarete: 'epique', forme: 'filiere', couleur: 0xd8f0ff,
    niveaux: { toile: 6, endurance: 2, precision: -3, lames: -3 }, desc: 'Une bobine de fil de soie et sa buse : la rotation et le déplacement tirent le fil : plus la toupie tourne vite et se déplace, plus elle lance de toiles (à 600 tr/min : 1 toutes les 8 s à l\'arrêt, 4 s à 24 cm/s, 2 s à 73 cm/s, sans plafond) qui piègent les adversaires. Faite pour les toupies d\'endurance qui tiennent le centre.' },
  { id: 'couronne-prisme', slot: 'couronne', nom: 'Prisme miroir', rarete: 'epique', forme: 'prisme', couleur: 0xffb3c0,
    niveaux: { laser: 6, endurance: -4, poids: -2 }, desc: 'Anneau de verre taillé et miroirs : il renvoie le rayon du lanceur au sol et trace un laser derrière la toupie. Fragile et léger.' },
  { id: 'couronne-or', slot: 'couronne', nom: 'Couronne de pièces d\'or', rarete: 'epique', forme: 'inertie', couleur: 0xf1c40f,
    niveaux: { chance: 5, prime: 2, poids: -4, equilibre: -3 }, desc: 'Attire les cafards dorés, mais légère et instable.' },
  { id: 'pointe-patin', slot: 'pointe', nom: 'Pointe patin', rarete: 'commune', forme: 'clou', couleur: 0x81ecec,
    niveaux: { glisse: 6, equilibre: -3, lames: -3 }, desc: 'Glisse partout sur le bureau, mais sans mordant.' },
  { id: 'pointe-caoutchouc', slot: 'pointe', nom: 'Pointe caoutchouc', rarete: 'commune', forme: 'ventouse', couleur: 0x2d3436,
    niveaux: { rebond: 4, inertie: 2, glisse: -3, puissance: -2 }, desc: 'Amortit les chocs et rebondit bien, mais accroche le bureau (Glisse −) et le caoutchouc freine le départ en rotation (Rotation −).' },
  { id: 'pointe-crayon', slot: 'pointe', nom: 'Pointe crayon', rarete: 'rare', forme: 'standard', couleur: 0xfdcb6e,
    niveaux: { precision: 3, critique: 3, endurance: -3, glisse: -3 }, desc: 'Précise comme un trait : lancers parfaits et coups critiques.' },
  { id: 'ame-avare', slot: 'ame', nom: 'Âme avare', rarete: 'rare', forme: 'bourse', couleur: 0xf9ca24,
    niveaux: { prime: 4, tirelire: 2, inertie: -3, combo: -2 }, desc: 'Économise tout : plus d\'argent et plus d\'intérêts, mais encaisse mal les chocs (Inertie −) et prend son temps (Combo −).' },
  { id: 'ame-miel', slot: 'ame', nom: 'Âme de miel', rarete: 'rare', forme: 'pot', couleur: 0xe1b12c,
    niveaux: { nid: 2.8, endurance: -1.4, elan: -1.4 }, desc: 'Attire les cafards : 1 cafard de plus sur le bureau à chaque lancer… s\'il arrive à les tuer.' },
  { id: 'ame-trefle', slot: 'ame', nom: 'Âme trèfle', rarete: 'epique', forme: 'trefle', couleur: 0x2ecc71,
    niveaux: { chance: 5, critique: 2, poids: -4, inertie: -3 }, desc: 'Porte-bonheur : cafards dorés et coups chanceux, mais toupie frêle.' },
  { id: 'ame-meute', slot: 'ame', nom: 'Âme de meute', rarete: 'epique', forme: 'patte', couleur: 0x8e44ad,
    niveaux: { combo: 5, critique: 2, inertie: -4, equilibre: -3 }, desc: 'Chasse en série : combos énormes et coups critiques, mais s\'expose aux chocs.' },
  { id: 'engrenage-rouille', slot: 'engrenage', nom: 'Engrenage rouillé', rarete: 'commune', forme: 'standard', couleur: 0xa0522d,
    niveaux: { puissance: 2, elan: 2, precision: -4 }, desc: 'Un peu plus fort partout, mais la jauge est capricieuse.' },
  { id: 'engrenage-horloger', slot: 'engrenage', nom: 'Engrenage horloger', rarete: 'rare', forme: 'fin', couleur: 0xdfe6e9,
    niveaux: { precision: 8, puissance: -5, elan: -3 }, desc: 'Mécanisme de précision : PARFAIT presque à chaque fois.' },
  { id: 'ressort-matelas', slot: 'ressort', nom: 'Ressort de matelas', rarete: 'commune', forme: 'souple', couleur: 0xdcdde1,
    niveaux: { precision: 5, elan: -5 }, desc: 'Mou et régulier : lancers doux et précis.' },
  { id: 'ressort-titane', slot: 'ressort', nom: 'Ressort en titane', rarete: 'epique', forme: 'renforce', couleur: 0xb2bec3,
    niveaux: { elan: 7, puissance: -4, precision: -3 }, desc: 'Raide et nerveux : la toupie part comme une flèche, mais ce gros ressort prend la place de l\'engrenage et la détente est brutale (jauge moins précise).' },
  // ---------- 3/12 (Louis : « ajoute plein de pièces », chaque stat montée ou baissée par plusieurs pièces) ----------
  { id: 'base-braise', slot: 'base', nom: 'Base à braises', rarete: 'rare', forme: 'standard', couleur: 0xb33a1a,
    niveaux: { feu: 3, poids: 1, glisse: -3, rebond: -2 }, desc: 'Un foyer de braises serti dans la base : la toupie laisse des flammes (Feu) ; la grille qui les tient accroche le plateau (Glisse −) et amortit les rebonds (Rebond −).' },
  { id: 'base-cotte', slot: 'base', nom: 'Base cotte de mailles', rarete: 'rare', forme: 'lourde', couleur: 0x8a939e,
    niveaux: { blocage: 3, vitalite: 2, glisse: -2, diametre: -1 }, desc: 'Une cotte de mailles serrée autour de la base : les coups glissent dessus (Blocage) et elle protège le cœur (Vitalité), mais les mailles accrochent le plateau (Glisse −) et resserrent la toupie (Diamètre −).' },
  { id: 'base-pendule', slot: 'base', nom: 'Base à pendule', rarete: 'epique', forme: 'gyro', couleur: 0x6c5ce7,
    niveaux: { souffle: 3, equilibre: 2, puissance: -3, combo: -2 }, desc: 'Un pendule intérieur se relance à chaque cafard écrasé (Second souffle) et garde la toupie droite (Équilibre) ; il absorbe une partie du lancer (Rotation −) et ralentit les enchaînements (Combo −).' },
  { id: 'base-coffre', slot: 'base', nom: 'Base coffre-fort', rarete: 'epique', forme: 'lourde', couleur: 0x5a4632,
    niveaux: { tirelire: 4, inertie: 1, elan: -3, rebond: -2 }, desc: 'Un coffre-fort blindé : l\'or y fait des intérêts (Tirelire) et sa masse protège un peu (Inertie), mais il est lourd à lancer (Élan −) et ne rebondit pas (Rebond −).' },
  { id: 'couronne-bobinee', slot: 'couronne', nom: 'Couronne bobinée', rarete: 'epique', forme: 'bobine', couleur: 0x9c6b3c,
    niveaux: { arc: 4, puissance: 1, lames: -3, diametre: -2 }, desc: 'Un anneau enroulé de fil de cuivre : en tournant, il charge des éclairs (Arc électrique) ; le fil remplace le tranchant (Lames −) et la couronne est plus étroite (Diamètre −).' },
  { id: 'couronne-ailettes', slot: 'couronne', nom: 'Couronne à ailettes', rarete: 'epique', forme: 'ailettes', couleur: 0x74b9ff,
    niveaux: { tornade: 2, glisse: 2, poids: -3, inertie: -1 }, desc: 'Des pales inclinées brassent l\'air : un petit tourbillon qui aspire les cafards (Tornade) et un coussin d\'air sous la toupie (Glisse) ; ajourée, elle est plus légère (Poids −, un peu d\'Inertie −).' },
  { id: 'couronne-tisseuse', slot: 'couronne', nom: 'Couronne tisseuse', rarete: 'rare', forme: 'standard', couleur: 0xe8f4ff,
    niveaux: { toile: 4, combo: 2, lames: -3, rebond: -2 }, desc: 'Un anneau de filières qui tisse en continu (Lance-toile) et enchaîne les prises (Combo) ; le fil collant émousse le tranchant (Lames −) et colle aux bords (Rebond −).' },
  { id: 'pointe-silex', slot: 'pointe', nom: 'Pointe en silex', rarete: 'rare', forme: 'diamant', couleur: 0x4b4b4b,
    niveaux: { feu: 3, critique: 2, endurance: -2, glisse: -2 }, desc: 'Un silex qui frotte le plateau et fait des étincelles : il met le feu (Traînée de feu) et ses arêtes sont vives (Critique), mais il frotte fort (Perte de vitesse +, Glisse −).' },
  { id: 'pointe-ressort', slot: 'pointe', nom: 'Pointe à ressort', rarete: 'rare', forme: 'bille', couleur: 0x0abde3,
    niveaux: { rebond: 5, elan: 2, equilibre: -3, precision: -2 }, desc: 'Une pointe montée sur ressort : elle rebondit sur tout (Rebond) et repart plus vite (Élan), mais elle tangue (Équilibre −) et rend le lancer imprévisible (Précision −).' },
  { id: 'pointe-cristal', slot: 'pointe', nom: 'Pointe de cristal', rarete: 'epique', forme: 'diamant', couleur: 0xff7675,
    niveaux: { laser: 4, glisse: 1, endurance: -2, poids: -2 }, desc: 'Un cristal qui concentre la lumière du lanceur (Laser) et glisse bien, mais il s\'use vite (Perte de vitesse +) et ne pèse rien (Poids −).' },
  { id: 'pointe-bille-folle', slot: 'pointe', nom: 'Pointe à bille folle', rarete: 'rare', forme: 'bille', couleur: 0xfdcb6e,
    niveaux: { combo: 4, chance: 2, equilibre: -3, precision: -2 }, desc: 'Une bille libre qui fait zigzaguer la toupie : elle enchaîne les cafards (Combo) et déniche des dorés (Trèfle doré), mais elle tangue (Équilibre −) et part n\'importe où (Précision −).' },
  { id: 'ame-ecureuil', slot: 'ame', nom: 'Âme écureuil', rarete: 'rare', forme: 'gland', couleur: 0xc8a165,
    niveaux: { tirelire: 4, nid: 1, combo: -3, lames: -2 }, desc: 'Un gland mis de côté : l\'écureuil épargne (Tirelire) et attire quelques cafards gourmands (Nid), mais il préfère stocker que chasser (Combo −, Lames −).' },
  { id: 'ame-phenix', slot: 'ame', nom: 'Âme de phénix', rarete: 'legendaire', forme: 'phenix', couleur: 0xff6b1a,
    niveaux: { souffle: 3, vitalite: 3, prime: -3, tirelire: -2 }, desc: 'Un phénix qui renaît de ses cendres : la toupie reprend de la rotation à chaque cafard (Second souffle) et a plus de PV (Vitalité), mais il brûle l\'or (Prime −, Tirelire −).' },
  { id: 'ame-boussole', slot: 'ame', nom: 'Âme boussole', rarete: 'rare', forme: 'boussole', couleur: 0xe74c3c,
    niveaux: { veine: 5, precision: 2, combo: -3, rebond: -2 }, desc: 'Une boussole qui indique les bonnes affaires (Veine : offres rares) et le bon geste (Précision) ; son aiguille capricieuse casse le rythme (Combo −) et elle n\'aime pas les chocs (Rebond −).' },
  { id: 'ame-ruche', slot: 'ame', nom: 'Âme ruche', rarete: 'rare', forme: 'ruche', couleur: 0xf1c40f,
    niveaux: { nid: 4, combo: 2, tirelire: -2, prime: -2 }, desc: 'Une ruche qui attire les cafards en essaim (Nid) et les fait arriver groupés (Combo), mais il faut les nourrir (Tirelire −, Prime −).' },
  { id: 'ressort-spirale', slot: 'ressort', nom: 'Ressort spirale', rarete: 'rare', forme: 'souple', couleur: 0xa29bfe,
    niveaux: { elan: 3, rebond: 2, precision: -3 }, desc: 'Un long ressort spiral : il pousse la toupie loin (Élan) et lui laisse du ressort au bord (Rebond), mais il se tord en se détendant et dévie le lancer (Précision −).' },
  { id: 'couronne-tirelire', slot: 'couronne', nom: 'Couronne tirelire', rarete: 'rare', forme: 'tirelire', couleur: 0xf3a6c8,
    niveaux: { tirelire: 4, prime: 1, lames: -3, inertie: -2 }, desc: 'Un anneau de céramique creux, percé de fentes : chaque choc y fait tomber une pièce (Tirelire, un peu de Prime). Mais la céramique ne coupe pas (Lames −) et se fêle aux chocs (Inertie −).' },
  { id: 'pointe-piece', slot: 'pointe', nom: 'Pointe pièce d\'or', rarete: 'epique', forme: 'piece', couleur: 0xf1c40f,
    niveaux: { tirelire: 4, glisse: 1, equilibre: -3, precision: -2 }, desc: 'La toupie tourne sur la tranche d\'une pièce d\'or : un trésor qui rapporte (Tirelire) et glisse bien, mais l\'appui est étroit (Équilibre −) et le lancer délicat (Précision −).' },
];

// 3/12 (Louis) : la Glisse N'INFLUE PAS sur l'endurance ; plus de triangle de styles ; malus REMÉLANGÉS (fini « lourd = moins d'Élan
// et de Glisse » : une toupie lourde peut être lancée fort pour pousser l'adversaire dans les bords). Malus variés et logiques :
// Puissance (plus de masse à mettre en rotation), Rebond (matière molle), Précision (lancer déséquilibré), Équilibre, Combo…
// Pondération par IMPACT : un niveau d'Équilibre ou d'Endurance pèse bien plus lourd qu'un niveau d'Élan (mesuré en duel au
// simulateur : node tests/duels-sim.js 150 avec MARGE=1 ; estimé contre les cafards). Les MALUS de chaque pièce sont
// recalculés pour que bonus et malus pèsent autant en effet réel. Les stats et les signes ne changent pas (règle 5).
// Poids des stats dans le budget des pièces. Recalés le 28/11 sur 1000 parties aléatoires (tests/monte-carlo.js) :
// les Lames étaient sous-évaluées (épines, dentée, lames trop fortes ; bouclier, gyro, Œil trop punis), Tourbillon et Arc aussi.
// 29/11 (Monte-Carlo 400 parties) : endurance sous-cotée (pointe-diamant/bille trop fortes), poids et équilibre sur-cotés (plomb, noyau, foreuse trop faibles), argent sous-coté (tirelire, couronne-or)
// 3/12 (toupie identique en duel, 10 048 résultats) : Endurance 1,8 → 2,6, Équilibre 1 → 2, Inertie 1 → 1,4, Lames 1,6 → 1,2
// 3/12 (règle du budget, Louis) : valeur en POINTS d'un niveau de chaque stat, recalée par régression sur 600 parties
// (tests/equilibrage/sorties/budget-analyse.txt : place de chaque pièce ≈ somme de ses niveaux × valeur réelle de la stat).
// Endurance 2,6 → 4,94 (les pièces d'endurance gagnaient trop), Tourbillon 2 → 3,15, Lames 1,4 → 2,12, Combo 0,5 → 0,25… Ancien barème :
//   prime 1,4, endurance 2,6, lames 1,4, poids 1,6, inertie 1,4, equilibre 2, puissance 0,7, critique 1, diametre 0,9, glisse 0,7, precision 0,15, elan 1,3, rebond 0,3, tornade 2, arc 1,5, veine 0,4, combo 0,5, laser 0,7, chance 0,8, souffle 1,4, toile 1,2, vitalite 1, blocage 1,5, nid 1,5, tirelire 0,9.
// 1re passe (budget.json, écart-type des places 0,59 → 0,47 sur budget2.json) : { prime: 1.85, endurance: 4.94, lames: 2.12, poids: 1.84, inertie: 1.8, equilibre: 2.33, agressivite: 1, puissance: 0.82, critique: 1.17, diametre: 1.43, glisse: 0.51, precision: 0.17, elan: 1.18, rebond: 0.46, tornade: 3.15, arc: 1.55, veine: 0.27, combo: 0.25, laser: 0.83, chance: 0.91, souffle: 1.95, toile: 1.21, vitalite: 1.04, blocage: 1.57, nid: 1.31, tirelire: 1.12, feu: 1.26, multi: 0.78 }
// 2e passe (régression sur budget2.json) :
// 3e passe (3/12, après la nouvelle physique des duels, grand4.json) :
// 4e passe (3/12, duels de 10-20 s, grand6.json) :
// 5e passe (3/12, 85 pièces, Glisse sans effet sur l'endurance, grand9.json) :
// 6e passe (3/12, malus remélangés, sans triangle, grand11.json) :
// 7e passe (3/12, sans fatigue ni mort subite, projection d'avant, grand13.json) :
// 8e passe (4/12, bonus dégressifs, grand14.json) :
// 8e passe (ancien barème) :  prime: 2.55, endurance: 7.13, lames: 3.53, poids: 2.13, inertie: 1.0, equilibre: 2.41, agressivite: 1, puissance: 0.58, critique: 0.93, diametre: 1.87, glisse: 0.1, precision: 0.42, elan: 0.99, rebond: 1.58, tornade: 6.79, arc: 1.9, veine: 0.1, combo: 0.1, laser: 1.94, chance: 1.15, souffle: 2.21, toile: 0.67, vitalite: 0.78, blocage: 1.35, nid: 1.85, tirelire: 1.72, feu: 2.04, multi: 0.42 
// 9e passe (4/12, modèle « tours par minute », K = 40, régression sur 480 parties : tests/equilibrage/regression-impact.mjs, η = 0,6 ; multi limité à 1,5) :
// 10e passe (4/12, régression sur 240 parties de la 9e, η = 0,5 ; multi baissé à 0,8 : l'engrenage double finissait dernier) :
// 11e passe (4/12, à la main d'après places.py) : Inertie 0,83 → 2 (elle baisse aussi le % de perte par seconde), Rotation 0,46 → 0,9, Lames 1,55 → 1,15
// 12e passe (4/12, à la main) : Prime 0,37 → 0,9, Tirelire 0,18 → 0,7, Tourbillon 0,61 → 1, Rebond 0,95 → 0,65, multi 0,8 → 0,45, Rotation 0,9 → 1,2
// 13e passe (4/12, à la main, 320 parties) : Équilibre 1,31 → 0,9, Nid 0,35 → 0,7, Poids 1,11 → 0,95, Inertie 2 → 2,4, Rotation 1,2 → 1,5, Chance 0,31 → 0,5
// 14e passe (4/12, à la main, 320 parties) : Rebond 0,65 → 1, Équilibre 0,9 → 0,7, Tourbillon 1 → 1,3, Lames 1,15 → 0,95, multi 0,45 → 0,3
// 15e passe (5/12, lanceur double, 2 vraies toupies simulées, 50 % des joueurs, 80 % de lancers parfaits) : multi 0,3 → 0,5 (place 3,68 → 4,53, autres 4,48)
export const IMPACT = {prime: 1.13, endurance: 3.31, lames: 1.02, poids: 0.89, inertie: 2.36, equilibre: 0.65, agressivite: 1, puissance: 1.92, critique: 0.55, diametre: 0.61, glisse: 0.08, precision: 0.15, elan: 0.3, rebond: 1.14, tornade: 1.88, arc: 1.24, veine: 0.27, combo: 0.14, laser: 1, chance: 0.47, souffle: 1.03, toile: 0.59, vitalite: 0.46, blocage: 0.94, nid: 0.81, tirelire: 0.76, feu: 1.13, multi: 0.5}; // multi : plancher 0,18 (lanceur double)
export const poidsStat = s => (POIDS_EQUILIBRAGE[s] || 1) * (IMPACT[s] || 1);
// 5/12 : la valeur de « +1 toupie » est celle de son malus FIXÉ (engrenage double) : le budget reste exact sans changer son effet
{ const d = PIECES.find(p => p.niveaux.multi), m = Object.entries(d.niveaux).reduce((t, [st, v]) => t + (v < 0 ? -v * poidsStat(st) : 0), 0);
  IMPACT.multi = m / ((POIDS_EQUILIBRAGE.multi || 1) * d.niveaux.multi * PENTE_GLOBALE); } // (malus réels = définition ÷ PENTE_GLOBALE)
// 4/12 (Louis : « l'équilibrage le plus complet et le plus juste ») : BUDGET PAR COURBES DE VALEUR MESURÉES.
// Pour chaque stat, on a mesuré (tests/equilibrage/courbes-stats.py, test GRILLE) combien de PLACES fait gagner une toupie
// de départ à laquelle on ajoute +3, +6, +12 niveaux (ou −3, −6) de cette seule stat. Valeur d'un bonus de L niveaux :
// A × 4 ln(1 + L/4) (dégressive, comme dans le jeu) ; valeur d'un malus : B × L. Chaque pièce, au niveau 5 (le niveau
// où on la joue), fait gagner EXACTEMENT autant de places par ses bonus qu'elle en fait perdre par ses malus.
// La valeur d'une stat est donc mesurée en jeu, pas estimée ; aucune correction pièce par pièce.
export const VALEUR_STATS = { agressivite: { A: 0.05, B: 0.05 }, arc: { A: 0.453, B: 0.453 }, blocage: { A: 0.051, B: 0.051 }, chance: { A: 0.06, B: 0.06 }, combo: { A: 0.055, B: 0.055 }, critique: { A: 0.201, B: 0.201 }, diametre: { A: 0.139, B: 0.139 }, elan: { A: 0.069, B: 0.069 }, endurance: { A: 0.652, B: 0.652 }, equilibre: { A: 0.181, B: 0.181 }, feu: { A: 0.256, B: 0.256 }, glisse: { A: 0.15, B: 0.15 }, inertie: { A: 0.703, B: 0.703 }, lames: { A: 0.295, B: 0.295 }, laser: { A: 0.29, B: 0.29 }, nid: { A: 0.359, B: 0.359 }, poids: { A: 0.245, B: 0.245 }, precision: { A: 0.127, B: 0.127 }, prime: { A: 0.425, B: 0.425 }, puissance: { A: 0.547, B: 0.547 }, rebond: { A: 0.492, B: 0.492 }, souffle: { A: 0.303, B: 0.303 }, tirelire: { A: 0.313, B: 0.313 }, toile: { A: 0.057, B: 0.057 }, tornade: { A: 0.787, B: 0.787 }, veine: { A: 0.05, B: 0.05 }, vitalite: { A: 0.1, B: 0.1 } }; // rempli par l'équilibrage (null : ancien budget linéaire IMPACT)
// Valeur SYMÉTRIQUE : V(L) = C × 4 ln(1 + |L|/4), signée (un bonus et un malus de même taille valent autant : aucune paire
// de pièces aux effets opposés ne peut battre la toupie de base).
// 4/12 (soir) : la version symétrique (un seul nombre C par stat) donnait un moins bon équilibre (0,69 contre 0,58) : le malus
// d'Inertie, très punitif, y était sous-évalué. On garde donc bonus (A, dégressif) et malus (B, linéaire) mesurés SÉPARÉMENT,
// avec un plancher de prix (0,05) pour qu'aucun malus ne soit gratuit. Puis A = B = le plus grand des deux (un bonus ne vaut jamais
// moins qu'un malus de même taille) : c'est la condition pour qu'aucune paire de pièces opposées ne batte la toupie de base.
const PLANCHER_VALEUR = 0.05;
export const valeurStat = (s, L) => {
  const c = VALEUR_STATS?.[s]; if (c == null) return L * 0.05 * poidsStat(s);
  if (typeof c === 'number') return Math.sign(L) * c * 4 * Math.log(1 + Math.abs(L) / 4);
  return (L > 0 ? Math.max(PLANCHER_VALEUR, c.A) : Math.max(PLANCHER_VALEUR, c.B ?? c.A)) * Math.sign(L) * 4 * Math.log(1 + Math.abs(L) / 4); // même forme dégressive des deux côtés
};
const NIV5 = () => multiplicateurNiveau(5) * FORCE_PIECES;
export function bilanValeur(niv) { // niveaux AU NIVEAU 5 → { gain, perte } en places
  let gain = 0, perte = 0;
  for (const [s, v] of Object.entries(niv)) { const x = valeurStat(s, v); x > 0 ? (gain += x) : (perte -= x); }
  return { gain, perte };
}
// Normalise une composition (niveaux de niveau 1) : bonus et malus valent autant de places au niveau 5. Exportée pour les tests.
export function normaliserNiveaux(niveaux) {
  const r = { ...niveaux };
  if (!VALEUR_STATS || r.multi) return r;
  const n5 = Object.fromEntries(Object.entries(r).map(([s, v]) => [s, v * NIV5()]));
  const { gain, perte } = bilanValeur(n5);
  if (!gain || !perte) return r;
  const reduireBonus = gain > perte, cible = reduireBonus ? perte : gain;
  let a = 0, b = 1;
  for (let i = 0; i < 40; i++) {
    const k = (a + b) / 2, x = bilanValeur(Object.fromEntries(Object.entries(n5).map(([s, v]) => [s, (v > 0) === reduireBonus ? v * k : v])));
    (reduireBonus ? x.gain : x.perte) > cible ? (b = k) : (a = k);
  }
  for (const [s, v] of Object.entries(r)) if ((v > 0) === reduireBonus) r[s] = v * (a + b) / 2;
  return r;
}
// 5/12 (Louis : stats LINÉAIRES strictes, × (1 + a·L) bonus comme malus) : aucune stat ne doit tomber à 0, même avec le PIRE
// assortiment de pièces (une par emplacement, niveau max). Les MALUS d'une stat sont donc réduits (toutes les pièces d'un coup)
// jusqu'à garder au moins FACTEUR_MIN de la stat ; la normalisation du budget (plus bas) baisse ensuite les bonus des pièces
// concernées, ce qui calme les spécialisations. PENTES = les « a » de src/stats.js (vérifié par budget-pieces.mjs).
export const PENTES = { diametre: 0.08, poids: 0.15, inertie: 0.12, endurance: 0.1, glisse: 0.1, lames: 0.05, equilibre: 0.03, puissance: 0.19, elan: 0.1, prime: 0.12, combo: 0.583, tirelire: 0.35 };
const FACTEUR_MIN = { inertie: 0.4, endurance: 0.4, glisse: 0.4, equilibre: 0.4 }; // stats qui DIVISENT (perte, frottement, seuil) : au plus ×2,5 ; les autres : 25 %
for (const [st, a] of Object.entries(PENTES)) {
  const pire = SLOTS.reduce((t, sl) => t + Math.min(0, ...PIECES.filter(p => p.slot === sl.id).map(p => niveauxPiece(p, nivMaxPiece(p))[st] || 0)), 0);
  const fixe = SLOTS.reduce((t, sl) => t + Math.min(0, ...PIECES.filter(p => p.slot === sl.id && p.niveaux.multi).map(p => niveauxPiece(p, 1)[st] || 0)), 0);
  const marge = (1 - (FACTEUR_MIN[st] ?? 0.25)) / (a * PENTE_GLOBALE), k = Math.min(1, Math.max(0, marge + fixe) / (fixe - pire || 1e-9));
  if (k < 1) for (const p of PIECES) if (p.niveaux[st] < 0 && !p.niveaux.multi) p.niveaux[st] *= k; // (l'engrenage double garde son effet fixé)
}
for (const p of PIECES) if (VALEUR_STATS && !p.niveaux.multi) p.niveaux = normaliserNiveaux(p.niveaux);
for (const p of PIECES) {
  if (VALEUR_STATS && !p.niveaux.multi) continue; // déjà équilibrée par les courbes
  if (p.niveaux.multi) continue; // 5/12 : engrenage double à effet FIXÉ, sa valeur en points (IMPACT.multi) est calculée pour l'équilibrer
  let plus = 0, moins = 0;
  for (const [s, v] of Object.entries(p.niveaux)) if (v > 0) plus += v * poidsStat(s); else moins -= v * poidsStat(s);
  if (!moins || !plus) continue;
  // Malus trop lourds : on les allège. Bonus trop lourds : on réduit les BONUS (gonfler les malus rendait par exemple
  // les pièces de défense presque immobiles, avec un malus d'Élan triplé)
  if (plus <= moins || p.niveaux.multi) { for (const [s, v] of Object.entries(p.niveaux)) if (v < 0) p.niveaux[s] = v * (plus / moins); }
  else for (const [s, v] of Object.entries(p.niveaux)) if (v > 0) p.niveaux[s] = v * (moins / plus);
}

// Correctifs mesurés pièce par pièce (Monte-Carlo, 29/11) : après la normalisation, les BONUS sont multipliés par ce facteur
// (< 1 : pièce trop forte ; > 1 : pièce trop faible).
export const AJUST_PIECES = { 'base-plume': 0.8, 'pointe-diamant': 0.45, 'couronne-or': 1.1, 'ame-cyclone': 0.4, 'pointe-bille': 0.6, 'couronne-inertie': 0.5,
  'couronne-epines': 0.5, 'pointe-ventouse': 0.6, 'couronne-large': 0.85,   'base-noyau': 1.2, 'ame-aimant': 1.1, 'couronne-lames': 1.35, 'base-plomb': 1.1, 'couronne-dents': 1.4, 'pointe-foreuse': 1.4, 'base-tresor': 1.9,
  'pointe-patin': 1.5, 'couronne-crocs': 1.35, 'pointe-crayon': 1.7, 'ame-tesla': 1.5, 'ame-flamme': 1.2, 'couronne-chaine': 1.55, 'pointe-clou': 1.3,
  'ame-trefle': 1.25, 'base-tirelire': 1.3, 'base-ressorts': 1.3, 'base-gyro': 0.9, 'ame-fer': 1.1, 'ressort-matelas': 4.5, 'base-coeur': 1.5, 'base-ecailles': 1.4, 'base-alu': 1.4, 'ame-meute': 1.3, 'ame-epouvantail': 0.6, /* 2/12 test des lanceurs (toupie standard, joueurs précis à 70 %) */ 'ressort-catapulte': 0.75, 'ressort-renforce': 0.85, 'ressort-titane': 0.9, 'ressort-detente': 1.1, 'ressort-souple': 1.4, 'engrenage-turbo': 1.4, 'engrenage-grand': 1.15, 'ame-dragon': 0.7,
  /* 30/11 (1000 parties, 100 PV) */ 'engrenage-rouille': 0.75, 'couronne-prisme': 1.3 }; // 29/11 (Louis) : trèfle doré trop fort, tirelire trop faible
// 3/12 (Louis) : RÈGLE DU BUDGET — ce qu'une pièce fait gagner vaut EXACTEMENT ce qu'elle fait perdre, en points
// (points = niveaux × IMPACT de la stat). Avant, AJUST_PIECES gonflait les bonus et dégonflait les malus : 45 pièces
// étaient « gratuites » en partie, et deux pièces aux malus opposés donnaient une toupie meilleure que celle de base.
// Désormais AJUST_PIECES ne règle que l'INTENSITÉ de la pièce (bonus ET malus ×k) : elle reste un vrai compromis.
// L'équilibre entre pièces se règle par les points de chaque stat (IMPACT), jamais pièce par pièce.
// Vérification : node tests/equilibrage/budget-pieces.mjs (toutes les combinaisons de l'atelier)
// (obsolète depuis le 3/12) AJUST_PIECES n'est plus appliqué : une pièce trop forte ou trop faible se corrige par la valeur
// en points de ses stats (IMPACT), pour toutes les pièces à la fois. Le tableau est gardé pour l'historique des mesures.
// for (const p of PIECES) { const k = AJUST_PIECES[p.id]; if (k) for (const s of Object.keys(p.niveaux)) p.niveaux[s] *= k; }
// 4/12 (Louis) : CORRECTIF MESURÉ pièce par pièce, d'après le test « une seule pièce changée » (tests/equilibrage/une-piece.py) :
// toupie toute de départ sauf la pièce testée, toutes au niveau 5, jugée au classement final. Le budget en points (ci-dessus)
// est la base théorique ; il ne capte pas la dégressivité (un gros bonus sur une seule stat rapporte moins que prévu) ni les synergies.
// Valeur k > 0 : pièce trop FAIBLE → ses MALUS sont multipliés par k (< 1). Valeur k < 0 : pièce trop FORTE → ses BONUS sont multipliés par |k|.
// Les niveaux d'avant correctif restent dans p.niveauxBudget (test du budget).
export const CORRECTIF_MESURE = {'ame-aimant': 0.89,
  'ame-boussole': 0.47,
  'ame-carapace': 0.85,
  'ame-coeur': 0.73,
  'ame-cyclone': -0.32,
  'ame-dragon': 0.86,
  'ame-ecureuil': -0.56,
  'ame-epouvantail': 0.45,
  'ame-fer': 0.83,
  'ame-filiere': 0.55,
  'ame-flamme': 0.93,
  'ame-meute': 0.66,
  'ame-miel': -0.79,
  'ame-oeil': 0.87,
  'ame-phenix': 0.79,
  'ame-ressort': 0.35,
  'ame-ruche': 0.55,
  'ame-sangsue': 0.56,
  'ame-tesla': -0.52,
  'ame-trefle': 0.61,
  'base-aimantee': 0.42,
  'base-alu': 0.68,
  'base-braise': 0.76,
  'base-coeur': 0.32,
  'base-coffre': 0.71,
  'base-cotte': -0.87,
  'base-ecailles': 0.33,
  'base-gyro': 0.61,
  'base-lestee': -0.86,
  'base-noyau': 0.9,
  'base-pendule': 0.65,
  'base-plomb': 0.33,
  'base-plume': 0.67,
  'base-ressorts': 0.92,
  'base-tresor': -0.9,
  'couronne-ailettes': -0.68,
  'couronne-bobinee': -0.72,
  'couronne-bouclier': 0.93,
  'couronne-broyeuse': 0.53,
  'couronne-crocs': -0.78,
  'couronne-dents': -0.85,
  'couronne-epines': 0.64,
  'couronne-galet': 0.55,
  'couronne-inertie': 0.43,
  'couronne-lames': 0.87,
  'couronne-large': 0.46,
  'couronne-or': -0.8,
  'couronne-roulement': 0.74,
  'couronne-tirelire': -0.8,
  'couronne-tisseuse': 0.45,
  'engrenage-grand': -0.89,
  'engrenage-horloger': 0.84,
  'engrenage-rouille': 0.91,
  'engrenage-turbo': -0.96,
  'pointe-bille': 0.55,
  'pointe-bille-folle': 0.83,
  'pointe-clou': 0.78,
  'pointe-crayon': -0.67,
  'pointe-cristal': -0.92,
  'pointe-diamant': 0.52,
  'pointe-friction': 0.49,
  'pointe-patin': 0.5,
  'pointe-piece': -0.65,
  'pointe-ressort': -0.75,
  'pointe-silex': -0.85,
  'pointe-ventouse': -0.56,
  'ressort-catapulte': 0.43,
  'ressort-detente': 0.77,
  'ressort-renforce': 0.57,
  'ressort-souple': -0.82,
  'ressort-spirale': 0.65,
  'ressort-titane': 0.48};
// (abandonné le 4/12, Louis : on corrige la valeur des STATS, IMPACT, jamais pièce par pièce) — tableau gardé pour l'historique
for (const p of PIECES) {
  p.niveauxBudget = { ...p.niveaux };
  const k = 0 && CORRECTIF_MESURE[p.id]; if (!k) continue;
  for (const [s, v] of Object.entries(p.niveaux)) if (k > 0 ? v < 0 : v > 0) p.niveaux[s] = v * Math.abs(k);
}


export const PIECE = Object.fromEntries(PIECES.map(p => [p.id, p]));
export const DEPART = {
  base: 'base-standard', couronne: 'couronne-standard', pointe: 'pointe-standard', ame: 'ame-vide',
  engrenage: 'engrenage-standard', ressort: 'ressort-standard',
};
// Pièces de départ : elles ne sortent jamais des boîtes et n'ont donc PAS de niveaux (pas de « niv 1 à 5 » frustrant)
export const estDepart = id => Object.values(DEPART).includes(id);

// ---------------------------------------------------------------- Boîte mystère
// 1. On tire une rareté (55 / 30 / 12 / 3 %).
// 2. Commune, rare, épique : une pièce de cette rareté (doublons possibles = niveaux de pièce).
// 3. Légendaire : la moitié du temps un TERRAIN (tant qu'il en reste à trouver ; tous les terrains ont la même chance,
//    jamais en double), sinon un autre lot légendaire : une pièce légendaire ou un coffre d'écrous.
// GARANTIE : la 30e boîte d'affilée sans lot légendaire est forcément légendaire.
export const GARANTIE_LEGENDAIRE = 30;
export const PART_TERRAINS = 0.5;
export const COFFRE = { id: 'coffre-ecrous', nom: 'Coffre d\'écrous', icone: '🧰', ecrous: 300, desc: 'De quoi acheter 3 boîtes mystère.' };

export function tirerBoite(terrainsPossedes = [], { garantie = false } = {}, rand = Math.random) {
  // Pièce mythique : tirée à part, très rare
  const mythiques = PIECES.filter(p => p.rarete === 'mythique');
  if (!garantie && mythiques.length && rand() < CHANCE_PIECE_MYTHIQUE) return { type: 'piece', piece: mythiques[Math.floor(rand() * mythiques.length)], rarete: 'mythique' };
  let rarete = 'legendaire';
  if (!garantie) {
    const total = Object.values(RARETES).reduce((a, r) => a + r.chance, 0);
    let x = rand() * total;
    for (const [id, r] of Object.entries(RARETES)) { if ((x -= r.chance) < 0) { rarete = id; break; } }
  }
  const pieces = PIECES.filter(p => p.rarete === rarete && !Object.values(DEPART).includes(p.id)).map(piece => ({ type: 'piece', piece, rarete }));
  if (rarete !== 'legendaire') return pieces[Math.floor(rand() * pieces.length)];
  const terrains = TERRAINS.filter(t => t.rarete && !terrainsPossedes.includes(t.id));
  if (terrains.length && rand() < PART_TERRAINS) return { type: 'terrain', terrain: terrains[Math.floor(rand() * terrains.length)], rarete };
  const autres = [...pieces, { type: 'coffre', coffre: COFFRE, rarete }];
  return autres[Math.floor(rand() * autres.length)];
}
