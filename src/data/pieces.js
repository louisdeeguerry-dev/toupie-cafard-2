import { TERRAINS } from './terrains.js';
import { PARFAIT_AVANT, RAPPORT_COUP, NID_29_12, ECARTS_30_12 } from '../config.js';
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
  { id: 'couronne', groupe: 'toupie', nom: 'Couronne', icone: '👑', desc: 'Le tour de la toupie : c\'est elle qui frappe les gobelins et les autres toupies.' },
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
export const CHANCE_BUREAU = 0.002; // par boîte : un bureau mythique pas encore gagné (7/12, Louis : 1/100 → 1/500)

// Niveaux de pièce : avec N exemplaires, on peut jouer la pièce jusqu'au niveau N (max 5).
// Niveau k : tous les bonus ET tous les malus ×(1 + 0,5 × (k − 1)) → ×1,5 au niveau 2, ×2 au niveau 3…
export const NIVEAU_PIECE_MAX = 5;
// Certaines pièces n'ont qu'un niveau (pièces mythiques, ex. l'engrenage double : Louis, 29/11)
export const nivMaxPiece = p => p?.niveauMax || NIVEAU_PIECE_MAX;
export const CHANCE_PIECE_MYTHIQUE = 0.002; // par boîte : une pièce mythique (7/12, Louis : 1/100 → 1/500)
export const POIDS_EQUILIBRAGE = { multi: 60 }; // 2/12 : 9 → 60 : le lanceur double perd beaucoup d'Élan et de Rotation (vitesse ×0,38), les toupies restent entières (480 duels : double 37 % / simple 33 %) // 14 → 11 (28/11) : engrenage double trop puni
export const multiplicateurNiveau = k => 1 + 0.5 * (Math.max(1, k) - 1);
// Les pièces agissent en douceur : leurs niveaux sont ×0,6 (sans arrondi : bonus et malus restent exactement équilibrés)
// 5/12 (Louis : combats épiques, pas de one-shot) : PENTE GLOBALE = valeur d'UN niveau, pour toutes les stats linéaires (pièces ET
// achats). Réglée pour que le pire 1er coup (toupie la plus offensive contre la plus fragile, pièces niveau 5) reste vers 60 %
// de la vie (tests/equilibrage/premier-coup.mjs). La formule des dégâts ne change pas.
export const PENTE_GLOBALE = globalThis.__PENTE_GLOBALE ?? 0.57; // 7/12 (Louis : retour à ×3 par rapport à 0,19 ; le ×2,5 = 0,475 du 6/12 était trop faible). VALEUR_STATS encore mesurées à 0,475 : à remesurer (session Cloud)
export const FORCE_PIECES = 0.6; // 7/12 (Louis : les pièces ne changent pas assez les stats) : 0,45 → 0,6 // 5/12 (Louis : stats linéaires, spécialisations moins fortes) : 0,6 → 0,45
// 30/12 : pièces à effets FIXES (Engrenage double : 1 toupie de plus ; Couronne à deux réacteurs : 1 Coup de pouce de plus) : leurs malus sont écrits en effet
// dans leur fiche, elles ne passent ni par le budget de points ni par le rabot des autres pièces
export const pieceFixe = p => p.niveaux.multi || p.niveaux.pouces;
export function niveauxPiece(p, k = 1) {
  k = Math.min(k, nivMaxPiece(p));
  const m = multiplicateurNiveau(k) * FORCE_PIECES, r = {};
  // Multi-lancer : une pièce lance au plus UNE toupie de plus. Son effet est donc plafonné (bonus et malus ensemble,
  // pour rester équilibrée) : l'engrenage double ne monte plus au-delà du niveau où il atteint exactement 1 toupie.
  const mm = p.niveaux.multi ? 1 / p.niveaux.multi : m;
  if (pieceFixe(p)) { for (const [s, v] of Object.entries(p.niveaux)) r[s] = s === 'multi' || s === 'pouces' ? 1 : v / PENTE_GLOBALE / (POINT[s] ?? 1); return r; } // 15/12 : malus fixes convertis en points // effet FIXE quelle que soit la pente globale // 5/12 : une pièce Multi donne EXACTEMENT 1 toupie (sans FORCE_PIECES ni niveau), malus fixés dans sa définition
  for (const [s, v] of Object.entries(p.niveaux)) r[s] = v * mm; // sans arrondi : l'affichage arrondit, le budget reste exact
  // 9/12 (Louis) : le Nid ne monte que par DEMI-cafard (0,5 ; 1 ; 1,5…, vers 0). Les autres stats suivent EXACTEMENT les cafards affichés :
  // si le Nid est un bonus, les malus sont réduits dans la même proportion de valeur (on ne paie jamais pour 0,68 cafard affiché 0,5) ;
  // si c'est un malus, ce sont les bonus qui sont réduits.
  if (r.nid && typeof bilanValeur === 'function' && VALEUR_STATS) {
    // 29/12 : malus, l'arrondi se fait en valeur (comme quand un gobelin valait 1 point) : les bonus de la pièce ne changent pas ; puis au demi-gobelin de plus en moins
    const v = NID_29_12 && r.nid < 0 ? valeurStat('nid', 1) : 1, q = Math.trunc(2 * v * r.nid + Math.sign(r.nid) * 1e-9) / 2 / v;
    if (q !== r.nid) {
      const bonus = r.nid > 0, base = { ...r, nid: q };
      const essai = k => { const t = { ...base }; for (const s of Object.keys(t)) if (s !== 'nid' && (bonus ? t[s] < 0 : t[s] > 0)) t[s] *= k; return t; };
      // facteur EXACT (dichotomie) : le côté opposé au Nid vaut autant que l'autre côté une fois le Nid arrondi
      const ecart = k => { const b = bilanValeur(essai(k)); return bonus ? b.perte - b.gain : b.gain - b.perte; };
      let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; ecart(m) > 0 ? (hi = m) : (lo = m); }
      const k = (lo + hi) / 2;
      Object.assign(r, essai(k));
    }
    r.nid = Math.floor(2 * r.nid + 1e-9) / 2;
  }
  return r;
}

// niveaux : ajoutés aux stats (ids de src/stats.js) ; forme : utilisée par topMesh.js pour dessiner la pièce
// 27/12 (Louis : un point d'Élan doit donner plus d'élan qu'un point de Coup de pouce) : docs/REGLAGES-27-12.md. Ancien : globalThis.__ELAN_AVANT_27_12 = true
// 28/12 (docs/EQUILIBRAGE-28-12.md) : prix, valeurs des points et malus des trois pièces de Feu. Ancien réglage complet : globalThis.__EQUILIBRAGE_AVANT_28_12 = true
const EQUILIBRAGE_AVANT = !!globalThis.__EQUILIBRAGE_AVANT_28_12;
const GLISSANTES_AVANT = !!globalThis.__GLISSANTES_AVANT_27_12, ELAN_AVANT = ['__ANCIEN_17_12', '__POUCE_AVANT_27_12', '__POUCE_AVANT_RENFORT', '__ELAN_AVANT_27_12'].some(k => globalThis[k]);
export const PIECES = [
  // ---------- BASES ----------
  { id: 'base-standard', slot: 'base', nom: 'Base standard', rarete: 'commune', forme: 'standard', couleur: 0x8f99a5,
    niveaux: {}, desc: 'Équilibrée, sans surprise.' },
  { id: 'base-plomb', slot: 'base', nom: 'Base en plomb', rarete: 'rare', forme: 'lourde', couleur: 0x4f5864,
    niveaux: { poids: 6, inertie: 4, elan: -3, precision: -2, rebond: -3 }, desc: 'Très lourde : dure à bousculer et parfaite pour pousser l\'adversaire dans les bords ; mais elle sort lentement du lanceur (Élan −) et son poids fait dévier le lancer (Précision −) ; le plomb, mou, amortit les chocs contre les bords (Rebond −).' }, // 5/12 : ancien malus Rotation/Rebond (5,7e : lourde ET lente à tourner, elle frappait mou)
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
    niveaux: { diametre: 5, poids: 1, puissance: -3, equilibre: -2 }, desc: 'Plus grande : touche plus de gobelins ; plus dure à mettre en rotation (Rotation −) et plus haute en bord (Équilibre −).' },
  { id: 'couronne-dents', slot: 'couronne', nom: 'Couronne dentée', rarete: 'rare', forme: 'dents', couleur: 0xe67e22,
    niveaux: { lames: 5, critique: 3, endurance: -5, equilibre: -3 }, desc: 'Des dents qui mordent, mais qui freinent et secouent.' },
  { id: 'couronne-bouclier', slot: 'couronne', nom: 'Couronne bouclier', rarete: 'rare', forme: 'bouclier', couleur: 0x2c6fbb,
    niveaux: { inertie: 6, diametre: 2, blocage: 2, lames: -5, precision: -2 }, desc: 'Lisse et épaisse : encaisse les chocs (et en bloque quelques-uns), mais frappe peu (Lames −) et cache la jauge du lanceur (Précision −).' },
  // 1/12 (Louis) : pièces à MALUS D'ÉCONOMIE (prime, intérêts, cafards) contre des stats de combat plus fortes, et une pièce
  // « tout pour les intérêts » (moins de cafards, beaucoup plus d'intérêts). La forme explique l'effet (règle 5).
  { id: 'couronne-broyeuse', slot: 'couronne', nom: 'Couronne broyeuse', rarete: 'epique', forme: 'dents', couleur: 0x8e2b2b,
    niveaux: { lames: 5, poids: 2, prime: -4 }, desc: 'Ses dents broient les gobelins : il n\'en reste rien à revendre (prime réduite), mais elle frappe très fort.' },
  { id: 'base-lestee', slot: 'base', nom: 'Base lestée', rarete: 'rare', forme: 'lourde', couleur: 0x3b3f46,
    niveaux: { poids: 4, inertie: 3, equilibre: 2, tirelire: -4, rebond: -2 }, desc: 'Son compartiment à pièces est coulé dans le plomb : très stable, mais plus d\'épargne (intérêts réduits) et le lest étouffe les rebonds (Rebond −).' },
  { id: 'pointe-friction', slot: 'pointe', nom: 'Pointe à friction', rarete: 'rare', forme: 'ventouse', couleur: 0x6b4b2b,
    niveaux: { endurance: 4, glisse: 2, prime: -3 }, desc: 'Accroche le plateau et tourne longtemps, mais écrase mal les gobelins (prime réduite).' },
  { id: 'ame-epouvantail', slot: 'ame', nom: 'Âme épouvantail', rarete: 'rare', forme: 'oeil', couleur: 0xc0392b,
    niveaux: { critique: 3, endurance: 3, nid: -5 }, desc: 'Un œil menaçant : les gobelins fuient le bureau, mais la toupie, sans distraction, frappe juste et tient longtemps.' },
  { id: 'ame-dragon', slot: 'ame', nom: 'Âme dragon', rarete: 'epique', forme: 'dragon', couleur: 0x1f4a35,
    niveaux: { tirelire: 4, nid: -4 }, desc: 'Un dragon couché sur son trésor : il chasse les gobelins du bureau, mais fait fructifier l\'or (beaucoup plus d\'intérêts).' },
  // 1/12 (Louis) : l'ANCIENNE Couronne bouclier (avant l'ajout du Blocage), gardée comme pièce à part entière
  { id: 'couronne-galet', slot: 'couronne', nom: 'Couronne galet', rarete: 'rare', forme: 'bouclier', couleur: 0x7d8a96,
    niveaux: { inertie: 6, diametre: 2, lames: -5, rebond: -2 }, desc: 'Lisse et épaisse comme un galet : encaisse les chocs, mais frappe peu (Lames −) et rebondit mal, comme une pierre (Rebond −).' },
  // 3/12 (idée de Louis) : couronne montée sur roulement à billes — la toupie tourne DEDANS, l'anneau reste presque immobile.
  // Un coup frappe un anneau qui n'est pas solidaire de la toupie : la rotation est protégée (la plus forte Inertie des couronnes).
  // En échange, l'anneau immobile ne coupe plus rien (Lames −) et les billes freinent la rotation (Perte de vitesse +).
  { id: 'couronne-roulement', slot: 'couronne', nom: 'Couronne à roulement', rarete: 'epique', forme: 'roulement', couleur: 0xb8c2cc,
    niveaux: { inertie: 12, endurance: -4, lames: -5 }, desc: 'Un anneau monté sur roulement à billes : la toupie tourne dedans, l\'anneau reste presque immobile. Les coups glissent dessus sans toucher la rotation (Inertie énorme), mais il ne coupe plus rien (Lames −) et ses billes freinent la toupie (Perte de vitesse +).' },
  { id: 'base-ecailles', slot: 'base', nom: 'Base à écailles', rarete: 'epique', forme: 'lourde', couleur: 0x4f7a68,
    niveaux: { blocage: 4, poids: 2, inertie: 1, elan: -2, rebond: -2 }, desc: 'Lourde et couverte d\'écailles d\'acier : bloque une partie des coups et amortit les chocs (Inertie +) ; plus lourde à lancer (Élan −), les écailles amortissent aussi les rebonds (Rebond −).' },
  { id: 'couronne-lames', slot: 'couronne', nom: 'Couronne à lames', rarete: 'epique', forme: 'lames', couleur: 0xd8dde4,
    niveaux: { lames: 8, critique: 4, equilibre: -6, endurance: -4, inertie: -2 }, desc: 'Des lames de faucille : 2 au niveau 1, une de plus à chaque niveau. Dangereuse… pour tout le monde.' },
  { id: 'couronne-inertie', slot: 'couronne', nom: 'Anneau d\'inertie', rarete: 'legendaire', forme: 'inertie', couleur: 0xffc531,
    niveaux: { inertie: 5, endurance: 3, poids: 3, lames: -3, precision: -3, rebond: -2 }, desc: 'Un anneau massif, toute sa masse au bord : grosse Inertie (encaisse les chocs et perd moins de vitesse) ; lisse (Lames −), il déséquilibre le lancer (Précision −) et rebondit mal (Rebond −).' },

  // ---------- POINTES ----------
  { id: 'pointe-standard', slot: 'pointe', nom: 'Pointe standard', rarete: 'commune', forme: 'standard', couleur: 0x7f8c8d,
    niveaux: {}, desc: 'Ni trop fine, ni trop large.' },
  { id: 'pointe-ventouse', slot: 'pointe', nom: 'Pointe ventouse', rarete: 'commune', forme: 'ventouse', couleur: 0x27ae60,
    niveaux: { equilibre: 4, inertie: 1, glisse: -5, rebond: -3 }, desc: 'Colle un peu au bureau : stable, mais glisse mal et rebondit peu contre les bords (elle colle).' },
  { id: 'pointe-clou', slot: 'pointe', nom: 'Pointe clou', rarete: 'rare', forme: 'clou', couleur: 0xaab4bd,
    niveaux: { elan: 6, glisse: 5, equilibre: -8, endurance: -3 }, desc: 'Très fine : énormément de vitesse, mais énormément moins d\'équilibre.' },
  { id: 'pointe-foreuse', slot: 'pointe', nom: 'Pointe foreuse', rarete: 'rare', forme: 'foreuse', couleur: 0xb8860b,
    niveaux: { equilibre: 7, inertie: 3, elan: -6, endurance: -2 }, desc: 'Plantée dans le bureau : énormément de stabilité, difficile à déloger (Inertie +), mais lente (Élan −) et elle s\'use en creusant (Endurance −).' },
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
    niveaux: { poids: 4, inertie: 2, precision: -3, combo: -2, rebond: -2 }, desc: 'Un gros aimant en fer au cœur de la toupie : lourde et stable, mais il dévie le lanceur (Précision −) et repousse les gobelins en file (Combo −) ; il « colle » aux bords métalliques (Rebond −).' }, // (29/11 : l'Agressivité est retirée du jeu)
  { id: 'ame-ressort', slot: 'ame', nom: 'Âme ressort', rarete: 'rare', forme: 'ressort', couleur: 0x3498db,
    niveaux: { rebond: 8, precision: -4, lames: -2 }, desc: 'Un ressort dans l\'axe : il renvoie la toupie sur les bords en gardant sa vitesse ; mais il oscille au lancer (Précision −) et amortit un peu ses propres coups (Lames −).' }, // 5/12 : ancien malus Inertie/Poids (6,2e de moyenne : une toupie légère ET molle était broyée)
  { id: 'ame-flamme', slot: 'ame', nom: 'Âme de flamme', rarete: 'epique', forme: 'flamme', couleur: 0xff6b1a,
    niveaux: EQUILIBRAGE_AVANT ? { feu: 6, endurance: -3, equilibre: -3 } : { feu: 6, poids: -3 }, desc: EQUILIBRAGE_AVANT ? 'Laisse une traînée de feu qui brûle les gobelins… et se consume.' : 'Un réservoir creux au cœur de la toupie : il laisse une traînée de feu qui brûle les gobelins (Feu), mais il pèse moins qu\'une âme pleine (Poids −).' },
  { id: 'ame-sangsue', slot: 'ame', nom: 'Âme sangsue', rarete: 'epique', forme: 'sangsue', couleur: 0x2ecc71,
    niveaux: { souffle: 6, lames: -3, rebond: -2 }, desc: 'Chaque gobelin écrasé lui rend de la rotation ; molle, elle ne coupe pas (Lames −) et s\'écrase sur les bords (Rebond −).' },
  { id: 'ame-cyclone', slot: 'ame', nom: 'Âme cyclone', rarete: 'epique', forme: 'cyclone', couleur: 0xb2bec3,
    niveaux: { tornade: 6, endurance: -1.6, equilibre: -2, poids: -2 }, desc: 'Aspire les gobelins proches ; brasser l\'air lui coûte un peu de rotation (Perte de vitesse +), son tourbillon allège la toupie (Poids −) et la fait tanguer (Équilibre −).' },
  { id: 'ame-fer', slot: 'ame', nom: 'Fer à cheval', rarete: 'rare', forme: 'fer', couleur: 0xc0c7cf,
    niveaux: { veine: 5, poids: 2, endurance: -3, elan: -2 }, desc: 'Porte-bonheur : la boutique propose plus souvent des améliorations rares. Ce fer alourdit la toupie (Poids +) mais pèse sur la rotation (Endurance −) et sur le lancer (Élan −).' },
  { id: 'ame-coeur', slot: 'ame', nom: 'Âme cœur', rarete: 'rare', forme: 'coeur', couleur: 0xe8435a,
    niveaux: { vitalite: 4, lames: -2 }, desc: 'Un cœur qui bat sur la toupie : tu commences la partie avec plus de PV, mais elle frappe moins fort.' },
  { id: 'ame-carapace', slot: 'ame', nom: 'Âme carapace', rarete: 'legendaire', forme: 'carapace', couleur: 0xf1c40f,
    niveaux: { blocage: 5, inertie: 1, lames: -2, elan: -2 }, desc: 'Une carapace dorée : une partie des coups reçus en duel sont bloqués (stat Blocage).' },

  // ---------- PIÈCES SPÉCIALISÉES (10/12, Louis) : UNE seule stat positive, pour chaque stat qui n'en avait pas ----------
  // modèles Blender (10/12) : outils/blender/pieces5.py → assets/modeles/<id>.glb
  { id: 'couronne-amulettes', slot: 'couronne', nom: 'Couronne à amulettes', rarete: 'rare', forme: 'large', couleur: 0x6ab04c,
    niveaux: { veine: 5, equilibre: -2, endurance: -1 }, desc: 'Une couronne garnie de petites amulettes porte-bonheur : la boutique propose plus souvent des améliorations rares (Veine, et seulement elle). Les breloques ballottent (Équilibre −) et brassent l\'air (Endurance −).' },
  { id: 'ame-pepite', slot: 'ame', nom: 'Pépite d\'or', rarete: 'rare', forme: 'pepite', couleur: 0xe6b422,
    niveaux: { chance: 5, equilibre: -2, elan: -2 }, desc: 'Une pépite d\'or brute qui brille sur la toupie : elle attire les gobelins dorés (Chance, et seulement elle). Brute et dense, elle décentre la toupie (Équilibre −) et alourdit le lancer (Élan −).' },
  { id: 'couronne-rempart', slot: 'couronne', nom: 'Couronne rempart', rarete: 'rare', forme: 'bouclier', couleur: 0x7f8c8d,
    niveaux: { blocage: 5, elan: -2, endurance: -2 }, desc: 'Un haut rempart de plaques rivetées : il arrête une partie des coups (Blocage, et seulement lui). Les plaques pèsent au lancer (Élan −) et le rempart prend l\'air (Endurance −).' },
  { id: 'pointe-pivot', slot: 'pointe', nom: 'Pointe pivot', rarete: 'commune', forme: 'clou', couleur: 0xe17055,
    niveaux: { combo: 5, equilibre: -2, precision: -2 }, desc: 'Une pointe sur pivot qui vire sec d\'un gobelin à l\'autre (Combo, et seulement lui), mais elle tangue (Équilibre −) et part de travers (Précision −).' },
  { id: 'couronne-cerceau', slot: 'couronne', nom: 'Couronne cerceau', rarete: 'commune', forme: 'large', couleur: 0xdfe6e9,
    niveaux: { diametre: 5, endurance: -2, elan: -1 }, desc: 'Un grand cerceau d\'aluminium fin : la toupie couvre plus large (Diamètre, et seulement lui), mais le cerceau brasse l\'air (Endurance −) et se lance moins vite (Élan −).' },
  { id: 'pointe-rubis', slot: 'pointe', nom: 'Pointe rubis', rarete: 'epique', forme: 'diamant', couleur: 0xe0115f,
    niveaux: { endurance: 4, equilibre: -3, elan: -2 }, desc: 'Un rubis d\'horlogerie presque sans frottement : la rotation dure (Endurance, et seulement elle). Très fine, la pointe tangue (Équilibre −) et demande un lancer doux (Élan −).' },
  { id: 'ame-enclume', slot: 'ame', nom: 'Âme enclume', rarete: 'rare', forme: 'enclume', couleur: 0x4a4a4a,
    niveaux: { poids: 5, elan: -3, glisse: -2, endurance: -1 }, desc: 'Une petite enclume de fonte au cœur de la toupie : elle pèse lourd (Poids, et seulement lui), freine le lancer (Élan −) et appuie sur la pointe (Glisse −, Endurance −).' },
  { id: 'ame-araignee', slot: 'ame', nom: 'Âme araignée', rarete: 'epique', forme: 'araignee', couleur: 0x2d3436,
    niveaux: { toile: 5, endurance: -2, lames: -2 }, desc: 'Une araignée mécanique qui tisse en tournant (Toile, et seulement elle) : le fil tiré freine la rotation (Endurance −) et ses pattes remplacent les arêtes coupantes (Lames −).' },
  // (11/12) Pointe chercheuse (Agressivité) RETIRÉE : la stat Agressivité est retirée du jeu depuis le 29/11 (elle faisait planter la fiche)

  // ---------- LANCEUR : ENGRENAGES (rotation) ----------
  { id: 'engrenage-standard', slot: 'engrenage', nom: 'Engrenage standard', rarete: 'commune', forme: 'standard', couleur: 0x9aa3ad,
    niveaux: {}, desc: 'Moyen en tout.' },
  { id: 'engrenage-fin', slot: 'engrenage', nom: 'Engrenage fin', rarete: 'commune', forme: 'fin', couleur: 0x7fb3d5,
    niveaux: { precision: 3, puissance: -3 }, desc: 'Petites dents régulières : jauge plus facile, rotation plus faible.' },
  { id: 'engrenage-grand', slot: 'engrenage', nom: 'Grand engrenage', rarete: 'rare', forme: 'grand', couleur: 0xb08d57,
    niveaux: { puissance: 5, elan: -5, precision: -2 }, desc: 'Grande roue : fait tourner la toupie bien plus vite, mais elle est lourde à lancer (Élan −) et moins facile à viser (Précision −).' },
  { id: 'engrenage-turbo', slot: 'engrenage', nom: 'Engrenage turbo', rarete: 'epique', forme: 'turbo', couleur: 0xe74c3c,
    niveaux: { puissance: 8, elan: -5, precision: -3 }, desc: 'Rotation énorme, mais lancer mou et jauge capricieuse.' },
  // 30/12 (Louis : « uniquement des malus ; bonus, double coup de pouce ; il faudrait que ça réduise énormément le diamètre et le temps de rotation […] ça va justement
  // les pousser à aller vers les autres ») : effets FIXES (pieceFixe), réglés en vraie physique, docs/COURONNE-REACTEURS.md. Sans : globalThis.__SANS_DOUBLE_POUCE = true
  { id: 'couronne-reacteurs', slot: 'couronne', nom: 'Couronne à deux réacteurs', rarete: 'mythique', niveauMax: 1, forme: 'reacteurs', couleur: 0x2b2f8f,
    ...(globalThis.__SANS_DOUBLE_POUCE ? { horsTirage: true } : {}),
    niveaux: { pouces: 1, ...(globalThis.__REACTEURS ?? { diametre: -6, endurance: -0.35 }) }, desc: 'Deux petits réacteurs, une cartouche chacun : DEUX Coups de pouce par lancer au lieu d\'un. Mais la couronne est minuscule (Diamètre −−), et ses réacteurs pompent la rotation : la toupie tombe très vite (Perte de vitesse ++). Pas le temps de fuir, fonce !' },
  { id: 'engrenage-double', slot: 'engrenage', nom: 'Engrenage double', rarete: 'mythique', niveauMax: 1, forme: 'double', couleur: 0xffc531, // mythique, 1 seul niveau (29/11)
    // 5/12 (stats linéaires) : 600 → 241 tr/min (×0,4) et 0,95 → 0,55 m/s, l'effet mesuré équilibré (simulation à 2 vraies toupies)
    niveaux: { multi: 1, puissance: -3.2 /* 16/12 : −2,8 → −3,2 (modèle de duel complet + table POINT réglée : Hydre 2,56 avec −2,8 ; 4,07 avec −3,2 ; 5,78 avec −3,6) · 15/12 : −3,15 → −2,8 (tournoi recalé sur la vraie physique : Hydre 6,08 avec −3,15 ; 3,80 avec −2,6 ; 2,36 avec −2,2) */, elan: -4.25 }, desc: 'Lance deux toupies entières d\'un coup, mais le lanceur, qui partage son effort entre les deux, est beaucoup moins puissant : elles partent lentement et tournent moins vite.' },

  // ---------- LANCEUR : RESSORTS (élan) ----------
  { id: 'ressort-standard', slot: 'ressort', nom: 'Ressort standard', rarete: 'commune', forme: 'standard', couleur: 0x9aa3ad,
    niveaux: {}, desc: 'Moyen en tout.' },
  { id: 'ressort-souple', slot: 'ressort', nom: 'Ressort souple', rarete: 'commune', forme: 'souple', couleur: 0x82e0aa,
    niveaux: { puissance: 3, elan: -3, precision: -2 }, desc: 'Petit ressort mou : laisse de la place à l\'engrenage (Rotation +), mais lance doucement (Élan −) et fléchit de côté (Précision −).' },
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
    niveaux: { prime: 5, poids: -3, inertie: -2 }, desc: 'Chaque gobelin rapporte plus, mais la toupie est fragile.' },
  { id: 'base-aimantee', slot: 'base', nom: 'Base aimantée', rarete: 'rare', forme: 'gyro', couleur: 0xc0392b,
    niveaux: { equilibre: 4, rebond: -2, precision: -2 }, desc: 'Aimantée au plateau : elle tient debout plus longtemps, mais colle aux bords (Rebond −) et tire sur le lanceur (Précision −).' },
  { id: 'base-ressorts', slot: 'base', nom: 'Base à ressorts', rarete: 'epique', forme: 'legere', couleur: 0x74b9ff,
    niveaux: { rebond: 7, equilibre: -4, poids: -3 }, desc: 'Rebondit sur tout, mais tient mal debout.' },
  { id: 'base-tresor', slot: 'base', nom: 'Base au trésor', rarete: 'legendaire', forme: 'tresor', couleur: 0xffd700,
    niveaux: { chance: 4, prime: 3, combo: 2, poids: 2, equilibre: -4, elan: -3 }, desc: 'Une toupie de collectionneur qui fait pleuvoir l\'or : chargée de pièces et de joyaux, elle est lourde (Poids +) mais mal répartie (Équilibre −) et lente à lancer (Élan −).' },
  { id: 'couronne-epines', slot: 'couronne', nom: 'Couronne d\'épines', rarete: 'commune', forme: 'dents', couleur: 0x6d4c41,
    niveaux: { lames: 3, inertie: -3 }, desc: 'Pique un peu, mais encaisse mal les chocs.' },
  { id: 'couronne-crocs', slot: 'couronne', nom: 'Couronne à crocs', rarete: 'rare', forme: 'dents', couleur: 0xecf0f1,
    niveaux: { critique: 6, lames: -2, endurance: -4 }, desc: 'Des crocs qui trouvent les points faibles : coups critiques fréquents.' },
  { id: 'couronne-chaine', slot: 'couronne', nom: 'Couronne à chaîne', rarete: 'rare', forme: 'large', couleur: 0x95a5a6,
    niveaux: { combo: 5, diametre: 2, poids: 1, equilibre: -3, endurance: -2, elan: -2 }, desc: 'Une chaîne qui se déploie autour de la toupie : elle balaie plus large (Diamètre +, Combo +) et pèse un peu (Poids +), mais elle ballotte (Équilibre −), freine l\'air (Endurance −) et le lancer (Élan −).' },
  { id: 'ame-tesla', slot: 'ame', nom: 'Bobine Tesla', rarete: 'epique', forme: 'tesla', couleur: 0x7fd4ff,
    niveaux: { arc: 6, endurance: -3, equilibre: -3 }, desc: 'Une bobine de cuivre : la rotation ET le déplacement de la toupie la chargent : plus elle tourne vite et plus elle fonce, plus elle tire d\'éclairs (à 600 tr/min : 1 toutes les 6 s à l\'arrêt, 3 s à 24 cm/s, 1,5 s à 73 cm/s, sans plafond) sur l\'ennemi le plus proche. Elle puise dans la rotation, et perchée en haut, elle remonte le centre de gravité (moins d\'Équilibre).' },
  { id: 'ame-filiere', slot: 'ame', nom: 'Filière d\'araignée', rarete: 'epique', forme: 'filiere', couleur: 0xd8f0ff,
    niveaux: { toile: 6, endurance: 2, precision: -3, lames: -3 }, desc: 'Une bobine de fil de soie et sa buse : la rotation et le déplacement tirent le fil : plus la toupie tourne vite et se déplace, plus elle lance de toiles (à 600 tr/min : 1 toutes les 8 s à l\'arrêt, 4 s à 24 cm/s, 2 s à 73 cm/s, sans plafond) qui piègent les adversaires. Faite pour les toupies d\'endurance qui tiennent le centre.' },
  { id: 'couronne-prisme', slot: 'couronne', nom: 'Prisme miroir', rarete: 'epique', forme: 'prisme', couleur: 0xffb3c0,
    niveaux: { laser: 6, endurance: -4, poids: -2 }, desc: 'Anneau de verre taillé et miroirs : il renvoie le rayon du lanceur au sol et trace un laser derrière la toupie. Fragile et léger.' },
  { id: 'couronne-or', slot: 'couronne', nom: 'Couronne de pièces d\'or', rarete: 'epique', forme: 'inertie', couleur: 0xf1c40f,
    niveaux: { chance: 5, prime: 2, poids: 2, elan: -3, equilibre: -3 }, desc: 'Attire les gobelins dorés ; l\'or pèse lourd sur le bord (Poids +), ralentit le lancer (Élan −) et décentre la toupie (Équilibre −).' },
  { id: 'pointe-patin', slot: 'pointe', nom: 'Pointe patin', rarete: 'commune', forme: 'clou', couleur: 0x81ecec,
    niveaux: { glisse: 6, equilibre: -3, lames: -3 }, desc: 'Glisse partout sur le bureau, mais sans mordant.' },
  { id: 'pointe-caoutchouc', slot: 'pointe', nom: 'Pointe caoutchouc', rarete: 'commune', forme: 'ventouse', couleur: 0x2d3436,
    niveaux: { rebond: 4, inertie: 2, glisse: -3, puissance: -2 }, desc: 'Amortit les chocs et rebondit bien, mais accroche le bureau (Glisse −) et le caoutchouc freine le départ en rotation (Rotation −).' },
  { id: 'pointe-crayon', slot: 'pointe', nom: 'Pointe crayon', rarete: 'rare', forme: 'standard', couleur: 0xfdcb6e,
    niveaux: { precision: 3, critique: 3, endurance: -3, glisse: -3 }, desc: 'Précise comme un trait : lancers parfaits et coups critiques.' },
  { id: 'ame-avare', slot: 'ame', nom: 'Âme avare', rarete: 'rare', forme: 'bourse', couleur: 0xf9ca24,
    niveaux: { prime: 4, tirelire: 2, inertie: -3, combo: -2 }, desc: 'Économise tout : plus d\'argent et plus d\'intérêts, mais encaisse mal les chocs (Inertie −) et prend son temps (Combo −).' },
  { id: 'ame-miel', slot: 'ame', nom: 'Âme de miel', rarete: 'rare', forme: 'pot', couleur: 0xe1b12c,
    niveaux: { nid: 2.8, endurance: -1.4, elan: -1.4 }, desc: 'Attire les gobelins : 1 gobelin de plus sur le bureau à chaque lancer… s\'il arrive à les tuer.' },
  { id: 'ame-trefle', slot: 'ame', nom: 'Âme trèfle', rarete: 'epique', forme: 'trefle', couleur: 0x2ecc71,
    niveaux: { chance: 5, critique: 2, poids: -4, inertie: -3 }, desc: 'Porte-bonheur : gobelins dorés et coups chanceux, mais toupie frêle.' },
  { id: 'ame-meute', slot: 'ame', nom: 'Âme de meute', rarete: 'epique', forme: 'patte', couleur: 0x8e44ad,
    niveaux: { combo: 5, critique: 2, inertie: -4, equilibre: -3 }, desc: 'Chasse en série : combos énormes et coups critiques, mais s\'expose aux chocs.' },
  { id: 'engrenage-rouille', slot: 'engrenage', nom: 'Engrenage rouillé', rarete: 'commune', forme: 'standard', couleur: 0xa0522d,
    niveaux: { puissance: 2, elan: 2, precision: -4 }, desc: 'Un peu plus fort partout, mais la jauge est capricieuse.' },
  { id: 'engrenage-horloger', slot: 'engrenage', nom: 'Engrenage horloger', rarete: 'rare', forme: 'fin', couleur: 0xdfe6e9,
    niveaux: { precision: 8, puissance: -5, elan: -3 }, desc: 'Mécanisme de précision : PARFAIT presque à chaque fois.' },
  { id: 'ressort-matelas', slot: 'ressort', nom: 'Ressort de matelas', rarete: 'commune', forme: 'souple', couleur: 0xdcdde1,
    niveaux: { precision: 5, elan: -4, puissance: -2 }, desc: 'Large et plat, régulier : lancers précis (Précision +), mais il amortit et rend moins d\'énergie (Élan −, Rotation −).' },
  { id: 'ressort-titane', slot: 'ressort', nom: 'Ressort en titane', rarete: 'epique', forme: 'renforce', couleur: 0xb2bec3,
    niveaux: { elan: 7, puissance: -4, precision: -3 }, desc: 'Raide et nerveux : la toupie part comme une flèche, mais ce gros ressort prend la place de l\'engrenage et la détente est brutale (jauge moins précise).' },
  // ---------- 3/12 (Louis : « ajoute plein de pièces », chaque stat montée ou baissée par plusieurs pièces) ----------
  { id: 'base-braise', slot: 'base', nom: 'Base à braises', rarete: 'rare', forme: 'standard', couleur: 0xb33a1a,
    niveaux: EQUILIBRAGE_AVANT ? { feu: 3, poids: 1, glisse: -3, rebond: -2 } : { feu: 3, poids: -3 }, desc: EQUILIBRAGE_AVANT ? 'Un foyer de braises serti dans la base : la toupie laisse des flammes (Feu) ; la grille qui les tient accroche le plateau (Glisse −) et amortit les rebonds (Rebond −).' : 'Un foyer de braises creusé dans la base : la toupie laisse des flammes (Feu), mais la base évidée est plus légère (Poids −).' },
  { id: 'base-cotte', slot: 'base', nom: 'Base cotte de mailles', rarete: 'rare', forme: 'lourde', couleur: 0x8a939e,
    niveaux: { blocage: 3, vitalite: 2, glisse: -1, diametre: -1, elan: -0.6 }, desc: 'Une cotte de mailles serrée autour de la base : les coups glissent dessus (Blocage) et elle protège le cœur (Vitalité), mais les mailles accrochent le plateau (Glisse −), resserrent la toupie (Diamètre −) et l\'alourdissent au lancer (Élan −).' }, // 16/12 (mesure des pièces : +0,60 place, la plus forte) : glisse −2 → −1, + élan −0,6 (avant : { blocage: 3, vitalite: 2, glisse: -2, diametre: -1 })
  { id: 'base-pendule', slot: 'base', nom: 'Base à pendule', rarete: 'epique', forme: 'gyro', couleur: 0x6c5ce7,
    niveaux: { souffle: 3, equilibre: 2, puissance: -3, combo: -2 }, desc: 'Un pendule intérieur se relance à chaque gobelin écrasé (Second souffle) et garde la toupie droite (Équilibre) ; il absorbe une partie du lancer (Rotation −) et ralentit les enchaînements (Combo −).' },
  { id: 'base-coffre', slot: 'base', nom: 'Base coffre-fort', rarete: 'epique', forme: 'lourde', couleur: 0x5a4632,
    niveaux: { tirelire: 4, inertie: 1, elan: -3, rebond: -2 }, desc: 'Un coffre-fort blindé : l\'or y fait des intérêts (Tirelire) et sa masse protège un peu (Inertie), mais il est lourd à lancer (Élan −) et ne rebondit pas (Rebond −).' },
  { id: 'couronne-bobinee', slot: 'couronne', nom: 'Couronne bobinée', rarete: 'epique', forme: 'bobine', couleur: 0x9c6b3c,
    niveaux: { arc: 4, puissance: 1, lames: -3, diametre: -2 }, desc: 'Un anneau enroulé de fil de cuivre : en tournant, il charge des éclairs (Arc électrique) ; le fil remplace le tranchant (Lames −) et la couronne est plus étroite (Diamètre −).' },
  { id: 'couronne-ailettes', slot: 'couronne', nom: 'Couronne à ailettes', rarete: 'epique', forme: 'ailettes', couleur: 0x74b9ff,
    niveaux: { tornade: 2, glisse: 2, poids: -3, inertie: -1 }, desc: 'Des pales inclinées brassent l\'air : un petit tourbillon qui aspire les gobelins (Tornade) et un coussin d\'air sous la toupie (Glisse) ; ajourée, elle est plus légère (Poids −, un peu d\'Inertie −).' },
  { id: 'couronne-tisseuse', slot: 'couronne', nom: 'Couronne tisseuse', rarete: 'rare', forme: 'standard', couleur: 0xe8f4ff,
    niveaux: { toile: 4, combo: 2, lames: -3, rebond: -2 }, desc: 'Un anneau de filières qui tisse en continu (Lance-toile) et enchaîne les prises (Combo) ; le fil collant émousse le tranchant (Lames −) et colle aux bords (Rebond −).' },
  { id: 'pointe-silex', slot: 'pointe', nom: 'Pointe en silex', rarete: 'rare', forme: 'diamant', couleur: 0x4b4b4b,
    niveaux: EQUILIBRAGE_AVANT ? { feu: 3, critique: 2, endurance: -2, glisse: -2 } : { feu: 3, critique: 2, poids: -3 }, desc: EQUILIBRAGE_AVANT ? 'Un silex qui frotte le plateau et fait des étincelles : il met le feu (Traînée de feu) et ses arêtes sont vives (Critique), mais il frotte fort (Perte de vitesse +, Glisse −).' : 'Un silex qui frotte le plateau et fait des étincelles : il met le feu (Traînée de feu) et ses arêtes sont vives (Critique), mais la pierre pèse moins que l\'acier (Poids −).' },
  { id: 'pointe-ressort', slot: 'pointe', nom: 'Pointe à ressort', rarete: 'rare', forme: 'bille', couleur: 0x0abde3,
    niveaux: { rebond: 5, elan: 2, equilibre: -3, precision: -2 }, desc: 'Une pointe montée sur ressort : elle rebondit sur tout (Rebond) et repart plus vite (Élan), mais elle tangue (Équilibre −) et rend le lancer imprévisible (Précision −).' },
  { id: 'pointe-cristal', slot: 'pointe', nom: 'Pointe de cristal', rarete: 'epique', forme: 'diamant', couleur: 0xff7675,
    niveaux: { laser: 4, glisse: 1, endurance: -2, poids: -2 }, desc: 'Un cristal qui concentre la lumière du lanceur (Laser) et glisse bien, mais il s\'use vite (Perte de vitesse +) et ne pèse rien (Poids −).' },
  { id: 'pointe-bille-folle', slot: 'pointe', nom: 'Pointe à bille folle', rarete: 'rare', forme: 'bille', couleur: 0xfdcb6e,
    niveaux: { combo: 4, chance: 2, endurance: 2, equilibre: -4, precision: -2 }, desc: 'Une bille libre qui roule au lieu de frotter : elle enchaîne les gobelins (Combo), déniche des dorés (Trèfle doré) et use moins la rotation (Endurance +), mais elle tangue (Équilibre −) et part n\'importe où (Précision −).' },
  { id: 'ame-ecureuil', slot: 'ame', nom: 'Âme écureuil', rarete: 'rare', forme: 'gland', couleur: 0xc8a165,
    niveaux: { tirelire: 2, nid: 3, combo: -3, lames: -2, poids: -2 }, desc: 'Un gland mis de côté : l\'écureuil épargne (Tirelire) et attire des gobelins gourmands (Nid), mais il préfère stocker que chasser (Combo −, Lames −) et reste léger comme un écureuil (Poids −).' },
  { id: 'ame-phenix', slot: 'ame', nom: 'Âme de phénix', rarete: 'legendaire', forme: 'phenix', couleur: 0xff6b1a,
    niveaux: { souffle: 3, vitalite: 3, prime: -3, tirelire: -1, elan: -0.6 }, desc: 'Un phénix qui renaît de ses cendres : la toupie reprend de la rotation à chaque gobelin (Second souffle) et a plus de PV (Vitalité), mais il brûle l\'or (Prime −, Tirelire −) et ses ailes freinent le lancer (Élan −).' }, // 16/12 (mesure : +0,35 place) : tirelire −2 → −1, + élan −0,6 (avant : { souffle: 3, vitalite: 3, prime: -3, tirelire: -2 })
  { id: 'ame-boussole', slot: 'ame', nom: 'Âme boussole', rarete: 'rare', forme: 'boussole', couleur: 0xe74c3c,
    niveaux: { veine: 5, precision: 2, combo: -3, rebond: -2 }, desc: 'Une boussole qui indique les bonnes affaires (Veine : offres rares) et le bon geste (Précision) ; son aiguille capricieuse casse le rythme (Combo −) et elle n\'aime pas les chocs (Rebond −).' },
  { id: 'ame-ruche', slot: 'ame', nom: 'Âme ruche', rarete: 'rare', forme: 'ruche', couleur: 0xf1c40f,
    niveaux: { nid: 4, combo: 2, tirelire: -2, prime: -2 }, desc: 'Une ruche qui attire les gobelins en essaim (Nid) et les fait arriver groupés (Combo), mais il faut les nourrir (Tirelire −, Prime −).' },
  { id: 'ressort-spirale', slot: 'ressort', nom: 'Ressort spirale', rarete: 'rare', forme: 'souple', couleur: 0xa29bfe,
    niveaux: { elan: 3, rebond: 2, precision: -3, puissance: -1 }, desc: 'Un long ressort spiral : il pousse la toupie loin (Élan) et lui laisse du ressort au bord (Rebond), mais il se tord en se détendant et dévie le lancer (Précision −) en perdant un peu d\'énergie (Rotation −).' },
  { id: 'couronne-tirelire', slot: 'couronne', nom: 'Couronne tirelire', rarete: 'rare', forme: 'tirelire', couleur: 0xf3a6c8,
    niveaux: { tirelire: 4, prime: 1, lames: -3, inertie: -2 }, desc: 'Un anneau de céramique creux, percé de fentes : chaque choc y fait tomber une pièce (Tirelire, un peu de Prime). Mais la céramique ne coupe pas (Lames −) et se fêle aux chocs (Inertie −).' },
  { id: 'pointe-piece', slot: 'pointe', nom: 'Pointe pièce d\'or', rarete: 'epique', forme: 'piece', couleur: 0xf1c40f,
    niveaux: { tirelire: 4, glisse: 1, equilibre: -3, precision: -2 }, desc: 'La toupie tourne sur la tranche d\'une pièce d\'or : un trésor qui rapporte (Tirelire) et glisse bien, mais l\'appui est étroit (Équilibre −) et le lancer délicat (Précision −).' },
  // 26/12 (Louis : « ces pièces-là, tu peux les créer sans problème ») : 8 pièces de docs/IDEES-PIECES.md
  { id: 'engrenage-briquet', slot: 'engrenage', nom: 'Engrenage briquet', rarete: 'epique', forme: 'briquet', couleur: 0x7a4a2b,
    niveaux: { feu: 0.324, critique: 0.378, precision: -0.88, elan: -1.544 }, desc: 'Une roue striée qui frotte une pierre à feu au lancer : la toupie part enflammée (Traînée de feu) et les étincelles piquent (Critique), mais ça accroche : le lancer tremble (Précision −) et perd de la force (Élan −).' },
  { id: 'engrenage-conique', slot: 'engrenage', nom: 'Engrenage conique', rarete: 'rare', forme: 'conique', couleur: 0xa8b8c8,
    niveaux: { equilibre: 0.913, precision: 0.66, puissance: -0.64, elan: -1.544 }, desc: 'Deux roues en cône qui se croisent à angle droit : l\'axe reste vertical, la toupie part bien droite (Équilibre, Précision), mais ce détour perd de la force (Rotation −, Élan −).' },
  { id: 'ressort-dynamo', slot: 'ressort', nom: 'Ressort dynamo', rarete: 'epique', forme: 'dynamo', couleur: 0xc8793a,
    niveaux: { arc: 0.9888, puissance: -0.8, elan: -1.158 }, desc: 'Un fil de cuivre enroulé autour d\'un aimant : en se détendant, il charge la toupie, qui lance des éclairs (Arc électrique). L\'aimant freine la détente (Rotation −, Élan −).' },
  { id: 'base-soucoupe', slot: 'base', nom: 'Base soucoupe', rarete: 'commune', forme: 'soucoupe', couleur: 0xd9c9a3,
    niveaux: { diametre: 2.7, equilibre: 0.5478, rebond: -0.293, glisse: -2.64 }, desc: 'Un disque large et bas, posé comme une assiette : plus de place pour toucher (Diamètre) et une bonne assise (Équilibre), mais son bord cogne le mur à plat (Rebond −) et sa grande surface frotte (Glisse −).' },
  { id: 'base-compte-tours', slot: 'base', nom: 'Base compte-tours', rarete: 'rare', forme: 'compte-tours', couleur: 0x3d5a80,
    niveaux: { combo: 8.176, inertie: -0.04185, poids: -0.3605 }, desc: 'Une base creuse où des roues à chiffres comptent les gobelins enchaînés (Combo). Tout ce vide la rend légère (Poids −) et sensible aux chocs (Inertie −).' },
  { id: 'couronne-masselottes', slot: 'couronne', nom: 'Couronne à masselottes', rarete: 'epique', forme: 'masselottes', couleur: 0x9a7b4f,
    niveaux: { inertie: 0.04185, endurance: 0.06055, equilibre: -0.7304, rebond: -0.2344 }, desc: 'Des petits poids au bout de bras à ressort, qui s\'écartent quand elle tourne : elle encaisse (Inertie) et tourne plus longtemps (Endurance +), mais tout bouge : l\'axe tremble (Équilibre −) et les chocs s\'amortissent (Rebond −).' },
  { id: 'pointe-helice', slot: 'pointe', nom: 'Pointe hélice', rarete: 'rare', forme: 'helice', couleur: 0x5fb7b0,
    niveaux: { tornade: 0.12, equilibre: 0.913, glisse: -3.52, endurance: -0.0692 }, desc: 'Des rainures en spirale brassent l\'air au ras du plateau : cet air qui tourne la tient droite (Équilibre) et aspire les gobelins (Tourbillon), mais il la freine (Perte de vitesse +, Glisse −).' },
  { id: 'pointe-retournable', slot: 'pointe', nom: 'Pointe retournable', rarete: 'legendaire', forme: 'retournable', couleur: 0xb5651d,
    niveaux: { vitalite: 12.32, rebond: 0.1465, equilibre: -0.913, endurance: -0.0519 }, desc: 'Une boule en bas, une tige en haut : si l\'une casse, on tourne sur l\'autre (Vitalité), et la boule rebondit bien (Rebond). Mais elle penche facilement (Équilibre −) et frotte pour se retourner (Perte de vitesse +).' },
  // 27/12 (Louis : pièces liées au Coup de pouce) : formes de l'Artiste (docs/notes-sessions/2026-12-26-pieces-pouce.md). Une stat en plus, une en moins, autant de points : docs/EQUILIBRE-COUP-DE-POUCE.md
  { id: 'couronne-moletee', slot: 'couronne', nom: 'Couronne moletée', rarete: 'rare', forme: 'moletee', couleur: 0xe67e22,
    niveaux: { pouce: 1.75, endurance: -0.0865 }, desc: 'Une bande à pointes de diamant, comme une molette d\'outil : le doigt accroche (Coup de pouce), mais ces pointes accrochent aussi l\'air, qui la freine (Perte de vitesse +).' },
  { id: 'base-roue-libre', slot: 'base', nom: 'Base roue libre', rarete: 'legendaire', forme: 'roue-libre', couleur: 0x1f9e8f,
    niveaux: { pouce: 1.75, inertie: -0.0465 }, desc: 'Une bague crantée montée sur billes, presque immobile pendant que la toupie tourne : on la pousse du doigt sans se faire repousser (Coup de pouce). Mais cette bague libre n\'alourdit plus la rotation : elle encaisse mal les chocs (Inertie −).' },
  { id: 'ame-de', slot: 'ame', nom: 'Dé à coudre', rarete: 'rare', forme: 'de', couleur: 0x9db8d6,
    niveaux: { pouce: 1.75, equilibre: -0.913 }, desc: 'Un dé à coudre dont les creux calent le bout du doigt (Coup de pouce). Mais il est haut : la toupie penche plus facilement (Équilibre −).' },
  { id: 'ressort-poussoir', slot: 'ressort', nom: 'Ressort poussoir', rarete: 'commune', forme: 'poussoir', couleur: 0xe0483a,
    niveaux: { pouce: 1.75, elan: -1.93 }, desc: 'Un gros bouton creusé pour le pouce (Coup de pouce). Il prend la place du ressort, plus court : le lancer part moins fort (Élan −).' },
  // 27/12 (chef de projet, mesuré : docs/REGLAGES-27-12.md) : les 4 pièces qui GLISSENT retrouvent un bonus entier. Leur malus de Coup de pouce est plafonné très bas (−0,19 point), donc une
  // deuxième stat paie le reste (−1,41). Savonnette : Diamètre et pas Élan, dont les malus sont déjà au plafond commun. Ancien : globalThis.__GLISSANTES_AVANT_27_12 = true
  { id: 'pointe-crampons', slot: 'pointe', nom: 'Pointe à crampons', rarete: 'rare', forme: 'crampons', couleur: 0x3c9a5f,
    niveaux: GLISSANTES_AVANT ? { equilibre: 0.913, pouce: -1.75 } : { equilibre: 1.461, pouce: ELAN_AVANT ? -0.855 : -0.722, endurance: -0.122 }, desc: GLISSANTES_AVANT ? 'Six crampons autour du pic mordent le plateau : la toupie tient bien droite (Équilibre), mais elle est dure à pousser (Coup de pouce −).'
      : 'Six crampons autour du pic mordent le plateau : la toupie tient bien droite (Équilibre). Mais ils frottent à chaque tour (Perte de vitesse +) et elle est dure à pousser (Coup de pouce −).' },
  { id: 'base-savonnette', slot: 'base', nom: 'Base savonnette', rarete: 'commune', forme: 'savonnette', couleur: 0xf2a0bd,
    niveaux: GLISSANTES_AVANT ? { glisse: 4.4, pouce: -1.75 } : { glisse: 7.04, pouce: ELAN_AVANT ? -0.855 : -0.722, diametre: -3.807 }, desc: GLISSANTES_AVANT ? 'Un savon mouillé et plein de mousse : la toupie glisse très bien (Glisse), mais le doigt dérape dessus (Coup de pouce −).'
      : 'Un savon mouillé et plein de mousse : la toupie glisse très bien (Glisse). Mais il a fondu, elle est donc plus petite (Diamètre −), et le doigt dérape dessus (Coup de pouce −).' },
  { id: 'couronne-miroir', slot: 'couronne', nom: 'Couronne miroir', rarete: 'epique', forme: 'miroir', couleur: 0xcfe2f2,
    niveaux: GLISSANTES_AVANT ? { endurance: 0.0865, pouce: -1.75 } : { endurance: 0.1384, pouce: ELAN_AVANT ? -0.855 : -0.722, lames: -0.942 }, desc: GLISSANTES_AVANT ? 'Une lentille basse et polie que l\'air ne freine pas : la toupie tourne plus longtemps (Perte de vitesse −), mais le doigt n\'a rien à attraper (Coup de pouce −).'
      : 'Une lentille basse et polie que l\'air ne freine pas : la toupie tourne plus longtemps (Perte de vitesse −). Mais son bord lisse ne coupe pas (Lames −) et le doigt n\'a rien à attraper (Coup de pouce −).' },
  { id: 'engrenage-graisse', slot: 'engrenage', nom: 'Engrenage graissé', rarete: 'epique', forme: 'graisse', couleur: 0x7d8794,
    niveaux: GLISSANTES_AVANT ? { puissance: 0.8, pouce: -1.75 } : { puissance: 1.28, pouce: ELAN_AVANT ? -0.855 : -0.722, endurance: -0.122 }, desc: GLISSANTES_AVANT ? 'Un graisseur et cinq tubes mènent la graisse jusqu\'aux dents : le lancer tourne plus vite (Rotation), mais la toupie en sort grasse et le doigt glisse (Coup de pouce −).'
      : 'Un graisseur et cinq tubes mènent la graisse jusqu\'aux dents : le lancer tourne plus vite (Rotation). Mais la toupie en sort grasse : la graisse colle et la freine (Perte de vitesse +), et le doigt glisse (Coup de pouce −).' },
  // 27/12 : pièces des Lames déployables (formes : docs/notes-sessions/2026-12-27-pieces-lames.md ; points : docs/LAMES-DEPLOYABLES-VALEURS.md, partie 5).
  // Écrites en effet (points × POINT au moment du budget : deploie 0,25, poids 0,515, lames 0,668, diamètre 2,7, équilibre 0,913, endurance 0,0865,
  // inertie 0,0465, précision 1,1, glisse 4,4, élan 1,93, rebond 0,293), puis ramenées au budget comme les autres pièces. Endurance − = Perte de vitesse +.
  { id: 'couronne-canif', slot: 'couronne', nom: 'Couronne canif', rarete: 'rare', forme: 'canif', couleur: 0xb5160f,
    niveaux: { deploie: 0.375, poids: -0.412, lames: -0.4676 }, desc: 'Des fentes logent des lames de canif repliées, qui s\'ouvrent en tournant (Lames déployables). L\'anneau évidé est plus léger (Poids −) et son bord interrompu mord moins (Lames −).' },
  { id: 'couronne-eventail', slot: 'couronne', nom: 'Couronne éventail', rarete: 'epique', forme: 'eventail', couleur: 0x7d4fd0,
    niveaux: { deploie: 0.275, diametre: 1.08, equilibre: -0.7304, endurance: -0.06055 }, desc: 'De larges lames en éventail qui s\'ouvrent (Lames déployables) et élargissent l\'anneau (Diamètre). Mais elles brassent l\'air : la toupie tangue (Équilibre −) et ralentit (Perte de vitesse +).' },
  { id: 'couronne-faucheuse', slot: 'couronne', nom: 'Couronne faucheuse', rarete: 'legendaire', forme: 'faucheuse', couleur: 0x54427f,
    niveaux: { deploie: 0.2125, lames: 0.4342, endurance: -0.0692, inertie: -0.03255 }, desc: 'Trois faux courbes et affûtées qui s\'ouvrent (Lames déployables) et tranchent (Lames). Mais elles fendent l\'air en freinant (Perte de vitesse +) et l\'anneau fin encaisse mal (Inertie −).' },
  { id: 'ame-parapluie', slot: 'ame', nom: 'Âme parapluie', rarete: 'rare', forme: 'parapluie', couleur: 0x2468c8,
    niveaux: { deploie: 0.375, equilibre: -0.913, precision: -0.55 }, desc: 'Des baleines montées en haut de l\'axe s\'ouvrent comme un parapluie (Lames déployables). Mais tout ce poids en haut la fait pencher (Équilibre −) et dévier au lancer (Précision −).' },
  { id: 'ame-libellule', slot: 'ame', nom: 'Âme libellule', rarete: 'epique', forme: 'libellule', couleur: 0x17a398,
    niveaux: { deploie: 0.225, glisse: 2.64, inertie: -0.0372, poids: -0.3605 }, desc: 'Quatre ailes fines qui s\'ouvrent (Lames déployables) et portent un peu la toupie (Glisse). Mais une toupie portée est plus légère (Poids −) et encaisse mal (Inertie −).' },
  { id: 'base-masselottes', slot: 'base', nom: 'Base à masselottes', rarete: 'rare', forme: 'masselottes', couleur: 0x2f6f73,
    niveaux: { deploie: 0.225, poids: 0.309, elan: -1.544, endurance: -0.06055 }, desc: 'Des poids coulissants (Poids) s\'écartent en tournant et poussent les lames dehors (Lames déployables). Mais ils sont lourds à lancer (Élan −) et freinent en s\'écartant (Perte de vitesse +).' },
  { id: 'base-tiroirs', slot: 'base', nom: 'Base à tiroirs', rarete: 'epique', forme: 'tiroirs', couleur: 0xa5622f,
    niveaux: { deploie: 0.275, inertie: 0.0186, rebond: -0.2344, glisse: -3.08 }, desc: 'Des lames plates sortent de tiroirs au ras du plateau (Lames déployables) ; la base épaisse encaisse (Inertie). Mais elle amortit les chocs (Rebond −) et frotte (Glisse −).' },
];

// IMPACT : valeur en points d'un niveau de chaque stat (budget des pièces : bonus = malus en points). Recalée au Monte-Carlo
// (tests/equilibrage/regression-impact.mjs, places.py) ; l'historique des passes est dans git.
export const IMPACT = {prime: 1.13, endurance: 3.31, lames: 1.02, poids: 0.89, inertie: 2.36, equilibre: 0.65, agressivite: 1, puissance: 1.92, critique: 0.55, diametre: 0.61, glisse: 0.08, precision: 0.15, elan: 0.3, rebond: 1.14, tornade: 1.88, arc: 1.24, veine: 0.27, combo: 0.14, laser: 1, chance: 0.47, souffle: 1.03, toile: 0.59, vitalite: 0.46, blocage: 0.94, nid: 0.81, tirelire: 0.76, feu: 1.13, multi: 0.5}; // multi : plancher 0,18 (lanceur double)
export const poidsStat = s => (POIDS_EQUILIBRAGE[s] || 1) * (IMPACT[s] || 1);
// 5/12 : la valeur de « +1 toupie » est celle de son malus FIXÉ (engrenage double) : le budget reste exact sans changer son effet
{ const d = PIECES.find(p => p.niveaux.multi), m = Object.entries(d.niveaux).reduce((t, [st, v]) => t + (v < 0 ? -v * poidsStat(st) : 0), 0);
  IMPACT.multi = m / ((POIDS_EQUILIBRAGE.multi || 1) * d.niveaux.multi * PENTE_GLOBALE); } // (malus réels = définition ÷ PENTE_GLOBALE)
// ================================================================ POINTS FIXES (15/12, Louis : « comme je l'avais dit au départ »)
// UN SEUL RÉFÉRENTIEL : le POINT. 1 point de Poids = 1 g ; 1 point de chaque autre stat a un effet FIXE, écrit dans POINT ci-dessous
// (en « niveaux d'effet » des formules de src/stats.js : 1 point de Lames = 1,4 niveau = +4 % de dégâts, etc. ; table lisible dans
// docs/POINTS-FIXES.md). Tout se compte en points : pièces, achats, affichage. Équilibrer = changer UNE valeur de cette table
// (ce que vaut 1 point de la stat), jamais une règle ajoutée.
// Table de départ (15/12) : tirée des valeurs mesurées au 11/12 (VALEUR_STATS, places gagnées par niveau) pour que 1 point de chaque
// stat vaille à peu près autant que 1 g de Poids, arrondie à 2 chiffres ; Poids, Nid, Vitalité et Multi-lancer en unités rondes.
export const POINT = { poids: 1 / (0.15 * PENTE_GLOBALE * 20) /* 1 g */, nid: 1 /* 1 cafard */, vitalite: 1 / (2 * PENTE_GLOBALE) /* 1 PV */, multi: 1 /* 1 toupie */, pouces: 1 /* 1 Coup de pouce de plus par lancer (30/12) */,
  endurance: 0.28, diametre: 2.7, glisse: 3.2, lames: 1.4, inertie: 0.15 /* 15/12 : 0,23 → 0,15 (tournoi : Forteresse 3,35 → 3,86, Banquier 5,33 → 4,88) */, equilibre: 1.7, rebond: 1.2, critique: 1.2, blocage: 2.3, feu: 0.91, arc: 0.89,
  toile: 1.8, laser: 0.78, souffle: 0.27, tornade: 0.67, puissance: 0.3, elan: 2.1, precision: 1.1, prime: 0.99, chance: 3.2, combo: 3.2, tirelire: 1.1, veine: 3.2 };
// 16/12 (grande phase d'équilibrage) : stats de DUEL réglées automatiquement (tests/equilibrage/regler-point.mjs, modèle de duel recalé
// sur la vraie physique, 4 passes de 7 700 parties) : +2 points de chacune valent maintenant 0,57 à 0,68 place (visée : Rotation, Lames, Élan,
// Poids, non touchées). Avant : de 0,22 (Blocage) à 1,76 (Second souffle). Anciennes valeurs : endurance 0,28, inertie 0,15, équilibre 1,7,
// souffle 0,27, laser 0,78, arc 0,89, feu 0,91, toile 1,8, blocage 2,3, rebond 1,2. Stats d'argent / cafards : inchangées (modèle non validé).
Object.assign(POINT, {endurance: 0.137, inertie: 0.0905, equilibre: 1.37, souffle: 0.0406, laser: 0.224, arc: 0.459, feu: 0.565, toile: 1.04, blocage: 3.51, rebond: 1.38});
// 16/12 (Louis : « l'argent doit être plus rentable : pour 1 de stat, pas 15 % d'argent en plus mais peut-être 25 », prix inchangés) :
// stats d'argent RENFORCÉES (modèle des cafards recalé sur la physique) : +2 points valaient 0,02 à 0,12 place contre ~0,6 pour une stat
// de duel. Prime 0,99 → 3 (1 point : +6,8 % → +21 % d'argent par cafard), Chance (dorés) 3,2 → 8, Combo 3,2 → 8, Nid 1 → 2,5 (1 point =
// 2,5 cafards), Chance boutique (veine) 3,2 → 8. Tirelire INCHANGÉE (à ×2,5, les intérêts sans plafond font exploser l'argent).
Object.assign(POINT, { prime: 3, chance: 8, combo: 8, nid: 2.5, veine: 8 });
// 16/12 (2e passe, Louis : « si une stat est trop forte, on bouge cette stat ») : arène de duel 35 cm + modèle de duel recalé + Banquier revu ;
// réglage automatique de TOUTES les stats vers la médiane (regler-point.mjs, 3 mesures de 7 700 parties), bornes de bon sens (Nid 4, Diamètre 6,
// Critique 8, Vitalité 12, Chance 16, Combo 16, Chance boutique 10). Rotation et Lames (restées en référence par erreur : 1,00 et 0,80 place)
// réglées à la main avec la même formule. Élan NON réglé (le modèle des bots ne voit plus son effet à 35 cm ; la physique, si : 59 % de duels gagnés).
// Valeurs d'avant cette passe : endurance 0,137, inertie 0,0905, équilibre 1,37, souffle 0,0406, laser 0,224, arc 0,459, feu 0,565, toile 1,04,
// blocage 3,51, rebond 1,38, lames 1,4, puissance 0,3, tornade 0,67, critique 1,2, diamètre 2,7, vitalité 0,877, nid 2,5, prime 3, chance 8, combo 8, veine 8.
Object.assign(POINT, { endurance: 0.11, inertie: 0.0626, equilibre: 1.15, souffle: 0.0197, laser: 0.111, arc: 0.494, feu: 0.379, toile: 1.52, blocage: 1.45, rebond: 0.439,
  lames: 1.11, puissance: 0.2, tornade: 0.52, critique: 0.937, diametre: 6, vitalite: 5.47, nid: 4, prime: 3.94, chance: 16, combo: 16, veine: 7.07 });
// 16/12 (3e passe) : modèle de duel avec l'Élan à sa valeur physique ; TOUTES les stats réglées (Rotation, Lames, Élan, Poids compris), 2 mesures
// de 7 700 parties + une dernière correction ; à la mesure : stats de duel 0,55 à 0,79 place pour +2 points (visée 0,64).
Object.assign(POINT, {endurance: 0.0865, inertie: 0.0465, equilibre: 0.913, souffle: 0.0136, laser: 0.0685, arc: 0.618, feu: 0.27, toile: 1.59, blocage: 0.662, rebond: 0.293, tornade: 0.601, critique: 0.945, diametre: 6, vitalite: 11.2, nid: 4, prime: 4.91, chance: 16, combo: 16, veine: 7.33, poids: 0.515, lames: 0.668, puissance: 0.2, elan: 1.93});
POINT.chance = 3.2; // 16/12 nuit (Louis : « on est trop rapidement à 100 % de cafards dorés ») : 16 → 3,2 (valeur d'avant la passe du soir) : 1 point = 4,3 % de dorés (avant : 21 %)
POINT.nid = 1; // 16/12 nuit (Louis : « on garde le Nid comme c'était ») : 1 point = 1 cafard → boutique rare +0,5, épique +1, légendaire +1,5 (le 4 de la passe du soir allait beaucoup trop vite)
// 16/12 nuit, fin (2e étude : un achat de Tourbillon ou de Prime valait ~0,4 place de plus qu'un achat moyen ; Louis : « tout doit pouvoir être converti »,
// donc on change ce que vaut UN POINT, pas son prix) : Tourbillon 0,601 → 0,445, Prime 4,91 → 3,64 (÷1,35). Vaut aussi pour les pièces.
Object.assign(POINT, { tornade: 0.445, prime: 3.64 });
// 16/12 nuit, 5e passe : à 0,445 le Tourbillon restait le meilleur achat (+0,31 place) : la base de son rayon d'aspiration (5,4 cm dès le 1er point)
// pèse plus que sa pente. Essais (44 000 parties) : 0,25 → +0,15, 0,15 → +0,03 ; retenu 0,2. Avant : 0,445.
POINT.tornade = 0.2;
// 17/12 (critique maths : 1 lot de Chance 🎲 donnait déjà 72 % d'offres rares, 2 lots plus aucune commune) : Chance 🎲 7,33 → 2.
// globalThis.__ANCIEN_17_12 = true → comme avant.
if (!globalThis.__ANCIEN_17_12) Object.assign(POINT, { veine: 2 });
// 17/12 (stats qui baissent LINÉAIRES jusqu'à 0 ; Louis : « il faut juste que la stat soit équilibrée ») : Glisse 4,4 = −25 % de frottement par
// point, 0 vers 4 points. Mesuré en vraie physique (arène 35 cm) : +2 points de Glisse gagnent 57 % des duels contre la même toupie
// (+2 Lames : 54 %) ; contre les cafards, écart dans le bruit. La Glisse ne compte presque que près de 0 frottement (à 0,29 par point,
// +30 points ne valaient que 53 %) : une toupie qui ne frotte plus du tout vaut à peu près 2 points d'une autre stat, rien de cassé.
// (1er essai du 17/12 : 0,29, 0 à 60 points ; avant : 3,2 avec la formule ÷ (1 + a·L))
if (!globalThis.__ANCIEN_17_12 && !globalThis.__BAISSE_MULT) Object.assign(POINT, { glisse: 4.4 });
// 17/12, 3e avis de Louis (test en vraie partie : « tout ce qui rapporte de l'argent est encore beaucoup trop fort ; Trèfle doré +10 % en
// épique ») : stats d'argent divisées par 2 — Prime 3,64 → 1,8 (+12 % par point), Trèfle doré 3,2 → 1,6 (+2,1 % de dorés par point),
// Combo 16 → 8. Diamètre 6 → 2,7 (linéaire, voir stats.js). Valeurs d'avant : prime 3,64, chance 3,2, combo 16, diametre 6.
if (!globalThis.__ANCIEN_17_12) Object.assign(POINT, { prime: 1.8, chance: 1.6, combo: 8, ...(globalThis.__DIAMETRE_SURFACE ? {} : { diametre: 2.7 }) });
// 17/12, 5e avis de Louis (un peu de dégâts doit suffire pour tuer en un coup les cafards de la manche suivante) : Lames 0,668 → 2,8
// (+1,9 % → +5,7 % de dégâts par point ; 1er essai 2,8 = +8 % : +2 Lames gagnaient 74 % des duels, trop). En duel, +2 Lames ne gagnait que 60 % contre ~70 % pour les autres stats : voir ETAT.md.
// 17/12 soir (Louis : « je ne t'ai pas parlé des Lames, remets-les à 1,9 % ») : ANNULÉ, Lames revient à 0,668 (+1,9 % par point). L'essai à 2,0 : globalThis.__LAMES_57 = true.
if (globalThis.__LAMES_57) Object.assign(POINT, { lames: 2.0 });
// 17/12 soir : Chance par PALIERS (config.js) et un lot rare compte pour 3 achats comme un commun (la rareté vaut donc un peu plus) :
// POINT.veine 2 → 1,26 pour garder la même valeur moyenne d'une offre par point de Chance qu'avant (×0,9 pour le lot à 3 achats).
// Avec 1,26 : 100 % de légendaires vers 24 points de Chance (jamais vu en 1000 parties de bots : max 7,4 points).
// 17/12 soir (Louis) : « on ne comprend pas pourquoi la Chance est divisée par 3,7 » : division annulée, 1 point de Chance a la même force qu'avant le 17/12 (7,33 ÷ 2 × 1,26 = 4,62 avec les paliers). Ancien : globalThis.__CHANCE_DIV37 = true
if (!globalThis.__ANCIEN_17_12 && !globalThis.__RARETE_POIDS) Object.assign(POINT, { veine: globalThis.__CHANCE_DIV37 ? 1.26 : 1.26 * 7.33 / 2 });
// 17/12 soir, 1er équilibrage par le calcul (Louis : agent mathématicien, sans combat ; rapport : docs/EQUILIBRAGE-MATHS-17-12.md) :
// Prime 1,8 → 3,7 (+12 % → +25 % d'argent par point : l'argent des cafards a été divisé par 2 depuis le 16/12) ;
// Chance de la boutique 4,62 → 2 (100 % de Chance = 15 points au lieu de 6,5 : très improbable). Ancien : globalThis.__MATHS_17_12_NON = true
if (!globalThis.__ANCIEN_17_12 && !globalThis.__MATHS_17_12_NON) Object.assign(POINT, { prime: 3.7, veine: 2 });
// 17/12 soir (Louis : « chaque stat d'argent doit suffire seule ; on compare, on monte ET on baisse ») : à 20 points dans une seule stat,
// Prime, Combo, Trèfle doré et Tirelire rapportent chacune ×2,2 d'argent sur une partie de cafards (avant : ×5,45 / ×1,56 / ×1,31 / ×2,01).
// Mesure : modèle des bots, 1 500 parties de 8 étapes. Anciennes valeurs (prime 3,7, combo 8, chance 1,6, tirelire 1,1) : globalThis.__ARGENT_EGAL_NON
if (!globalThis.__ANCIEN_17_12 && !globalThis.__ARGENT_EGAL_NON) Object.assign(POINT, { prime: 1.0, combo: 5.11, chance: 6.41, tirelire: 1.24 }); // combo : calé avec la VRAIE formule du jeu (match.js, cafard par cafard ; le modèle des bots le sous-estime : 17,9 y donnait ×2,2 mais ×3,48 en vrai)
// 25/12, ROTATION (docs/EQUILIBRE-ATTAQUE.md) : 0,2 → 0,8 (1 point = +52 tr/min au lieu de +13). En vraie physique, un spécialiste Rotation finissait 7e sur 8 ;
// à 0,8 il finit à la même place que les stats d'attaque. Posé AVANT le budget des pièces, contrairement aux autres réglages du 25/12 : sinon les malus de
// Rotation des pièces seraient × 4 et le pire assemblage partirait avec une rotation négative. Les recettes des pièces sont donc reconverties en points.
// Ancien réglage (POINT, pièces et poids des tours dans le modèle de gobelins des bots) : globalThis.__ROTATION_AVANT_25_12 = true
if (!globalThis.__ANCIEN_17_12 && !globalThis.__ROTATION_AVANT_25_12) POINT.puissance = 0.8;
// 27/12 nuit (Louis : renforcer le Coup de pouce) : 1,75 → 4,5, 1 point = +12,8 % de l'élan de base (docs/EQUILIBRE-COUP-DE-POUCE.md) : place moyenne au milieu des stats. Ancien : globalThis.__POUCE_AVANT_RENFORT = true
// 27/12 (Louis : le Coup de pouce en % de l'élan de base) : réglé en vraie physique (docs/EQUILIBRE-COUP-DE-POUCE.md), 1,3 → 1,75 : 1 point = +5 % de l'élan de base (27/12 soir ; avant : de l'élan du lancer),
// moins fort que l'Élan à points égaux. Avec l'ancienne règle du geste (__POUCE_AVANT_27_12), l'ancien réglage revient.
POINT.pouce = globalThis.__POUCE_AVANT_27_12 ? 1.3 : globalThis.__POUCE_AVANT_RENFORT ? 1.75 : 4.5;
POINT.deploie = 0.25; // 27/12 (Lames déployables, docs/LAMES-DEPLOYABLES-VALEURS.md) : 1 point = +0,25 cm de portée après un lancer normal à fond (provisoire avant : 0,7). Réglé en vraie physique AVEC la riposte de l'adversaire gardée après un coup de lame (à corriger dans physics.js)
// 27/12 : POINT.elan 1,93 → 2,5 (1 point = +14,3 % de l'élan de base, avant 11 %) et POINT.pouce 4,5 → 3,8 (+10,8 %, avant 12,8 %). Posé AVANT le budget, comme la Rotation : sinon le pire assemblage partirait
// avec un élan négatif. Les malus d'Élan des pièces sont donc reconvertis : moins de points, même effet. Leurs bonus d'Élan gardent leurs points (recette × 2,5 ÷ 1,93), donc leur effet monte de 30 %.
if (!ELAN_AVANT) { for (const p of PIECES) if (p.niveaux.elan > 0) p.niveaux = { ...p.niveaux, elan: p.niveaux.elan * 2.5 / POINT.elan }; Object.assign(POINT, { elan: 2.5, pouce: 3.8 }); }
POINT.amplification = 0.226 * RAPPORT_COUP; // 28/12 : 0,226 → 0,2664, le même nombre contre un gobelin et en duel (duel inchangé). // 27/12 (valeurs fixes) : 1 point = +0,226 dégât contre un gobelin au coup de contact qui suit un bord (= les anciens 4 % du coup d'une toupie de base, 5,655) ; en duel, la même part du coup (ampliDuel, stats.js). Ancien : 1 point = +4 % (globalThis.__MULTIPLICATIONS_27_12). Trop forte pour son prix normal → prix × 2 (PRIX_PROPRE, ci-dessous)
// PRIX PROPRE de chaque stat (27/12), à côté de POINT : POINT dit ce que DONNE 1 point, PRIX_PROPRE ce que COÛTE 1 point (en prix d'un point normal ; 1 si absente).
// UNE seule source : la boutique (boutique.js, qui la réexporte) ET l'équilibre des pièces (valeurStat) la lisent. Changer un prix rééquilibre toutes les pièces.
// 27/12 (Louis : « on n'équilibre pas en baissant la stat, on équilibre en augmentant son coût ») : Précision × 2 (docs/PARFAIT-COUT.md ; ancien : __PARFAIT_AVANT_27_12),
// Amplification × 2 (docs/AMPLIFICATION.md), Second souffle × 3 (vague 1, joueurs forts : place 2,3 → 4,1 au banc ; × 2 : 3,4, encore trop fort ; ancien : __SOUFFLE_PRIX_AVANT_27_12).
// Les outils d'équilibrage remplacent cette ligne par du texte (tests/equilibrage/abus.mjs, parties.mjs) : la garder sur UNE ligne.
// 28/12 : Rotation × 3, Feu × 2, Amplification 2 → 3, Précision 2 → 2,5 ; le Second souffle revient au prix normal, c'est sa valeur qui baisse (POINT, plus bas).
// 28/12 (docs/ABUS-28-12.md) : Laser × 3, contre l'abus Prisme miroir + Pointe de cristal (place 1,15 → 2,94). Ancien prix : globalThis.__LASER_PRIX_AVANT_28_12 = true
// 28/12 soir : Coup de pouce au même % par achat que l'Élan (POINT.pouce, plus bas). Les réglages plus anciens du Coup de pouce (ELAN_AVANT) ne sont pas touchés.
export const POUCE_AVANT_ELAN = !!globalThis.__POUCE_AVANT_ELAN_28_12 || ELAN_AVANT;
// 28/12 (Louis : les pouvoirs et l'Amplification font aussi des critiques) : prix du Critique × 1 → × 1,5, valeur inchangée, pièces suivies par le budget (docs/CRITIQUE-REGLAGE.md).
// Ancien prix : globalThis.__CRITIQUE_PRIX_AVANT_28_12 (ou l'ancienne règle, __CRIT_CONTACT_SEUL_28_12)
const CRITIQUE_PRIX_AVANT = !!globalThis.__CRITIQUE_PRIX_AVANT_28_12 || !!globalThis.__CRIT_CONTACT_SEUL_28_12;
// 28/12 : prix du Feu × 2 → × 2,6, valeur inchangée : à pièces égales il battait toutes les autres stats (docs/FEU-PRIX.md). Ancien prix : globalThis.__FEU_PRIX_AVANT_28_12
// 29/12 (docs/REGLAGE-29-12.md) : prix justes des nouvelles valeurs de Poids, Lames, Élan et Rotation (DEGATS_29_12, plus bas). Avant (1, 1, 1 et 3) : globalThis.__DEGATS_ACHAT_AVANT_29_12 = true
export const DEGATS_29_12 = !globalThis.__DEGATS_ACHAT_AVANT_29_12 && !EQUILIBRAGE_AVANT && !['__ANCIEN_17_12', '__ATTAQUE_AVANT_25_12', '__FEU_AVANT_26_12', '__FEU_FIXE_26_12', '__PASSE_AVANT_27_12'].some(k => globalThis[k]);
// 29/12 (docs/MEMES-STATS-29-12.md) : Blocage × 1 → × 2,5, valeur inchangée, pièces suivies par le budget : avec ses pièces il finissait 1,8e en moyenne. Avant : globalThis.__BLOCAGE_PRIX_AVANT_29_12 = true
// 29/12 (docs/MEMES-STATS-29-12.md) : Inertie × 1 → × 1,8, même remède : avec ses pièces elle finissait première 79 % du temps. Avant : globalThis.__INERTIE_PRIX_AVANT_29_12 = true
export const PRIX_PROPRE = { ...(CRITIQUE_PRIX_AVANT ? {} : { critique: 1.5 }), ...(POUCE_AVANT_ELAN ? {} : { pouce: 0.39 }), ...(PARFAIT_AVANT ? {} : { precision: EQUILIBRAGE_AVANT ? 2 : 2.5 }), amplification: EQUILIBRAGE_AVANT ? 2 : 3, ...(EQUILIBRAGE_AVANT ? (globalThis.__SOUFFLE_PRIX_AVANT_27_12 ? {} : { souffle: 3 }) : { puissance: 3, feu: globalThis.__FEU_PRIX_AVANT_28_12 ? 2 : 2.6, ...(globalThis.__LASER_PRIX_AVANT_28_12 ? {} : { laser: 3 }) }), ...(DEGATS_29_12 ? { poids: 1.5, lames: 1.6, elan: 0.45, puissance: 1.3, ...(globalThis.__BLOCAGE_PRIX_AVANT_29_12 ? {} : { blocage: 2.5 }), ...(globalThis.__INERTIE_PRIX_AVANT_29_12 ? {} : { inertie: 1.8 }) } : {}), ...(NID_29_12 ? { nid: 2 } : {}) }; // Nid : 29/12, voir NID_29_12 (config.js)
// 30/12 (docs/GRAND-TABLEAU-30-12.md) : valeurs et prix trouvés avec le tableau des 28 stats, écart de stats × 7. Avant : globalThis.__ECARTS_AVANT_30_12 = true
export const REGLAGE_30_12 = {
  point: { lames: 1.75, elan: 0.72, endurance: 0.075, prime: 0.8, chance: 5.4, combo: 4.6, tirelire: 1.35, arc: 0.155, laser: 0.19, feu: 0.23, toile: 1.15, deploie: globalThis.__ARENE_110_30_12 ? 0.175 : 0.159 /* 30/12 : arène de 1 m, portée × 0,909 */, souffle: 0.0068 },
  prix: { inertie: 2, elan: 0.7, lames: 2.6, endurance: 0.5, puissance: 1.5, nid: 1, precision: 2.1 },
  // Dans le budget des PIÈCES seulement : un point d'attaque ou d'Inertie compte pour ce qu'il pèse maintenant au contact. Facteur = effet au contact d'un point (après ÷ avant) ÷ prix (après ÷ avant).
  // Sans lui, l'écart × 7 grossissait aussi les pièces : celles d'attaque gagnaient 96 % des parties, celles de Feu, d'Arc ou de Précision tombaient à 0 dégât.
  // Nid : 2 dans les pièces, pour garder les malus de gobelins divisés par deux (Louis, 29/12) alors que la boutique le vend moitié prix.
  // Puis réglé pour des montages niveau 5 plus égaux (Élan et Perte de vitesse moins forts, Poids, Rotation, Inertie et Blocage plus forts) : le meilleur de trois essais, docs/GRAND-TABLEAU-30-12.md
  pieces: { lames: 2.81, poids: 2.2, elan: 1.7, puissance: 2.4, inertie: 0.9, endurance: 1.6, blocage: 0.6, nid: 2 },
};
// 31/12 (Louis : « j'aimerais qu'elle [l'Âme enclume] donne 20 g au niveau 5, pour te donner une idée de la valeur des pièces que j'aimerais ») : pièces × 2,47 en bonus ET en malus (BUDGET_POINTS,
// plus bas). Facteurs relevés (= moins de points) pour les stats qui ne supportent pas × 2,47, sans qu’aucun bonus principal ne baisse : Lames, Rotation et Élan restent proches d’avant. Sans eux, 29 % des assemblages
// au hasard de niveau 5 faisaient 0 dégât (4,4 % avant, 7,4 % maintenant, accepté). Feu et Tourbillon : facteurs sous 1, pour compenser leurs malus. Le Poids garde 2,2 : c'est lui, avec le budget, qui donne les 20 g. docs/PIECES-X25-31-12.md. Avant : globalThis.__PIECES_AVANT_31_12 = true
export const PIECES_31_12 = ECARTS_30_12 && !globalThis.__PIECES_AVANT_31_12 && !['__PIECES_AVANT_21_12', '__PIECES_FORCE_AVANT_28_12', '__PIECES_FORCE_AVANT_29_12'].some(k => globalThis[k]);
if (PIECES_31_12) Object.assign(REGLAGE_30_12.pieces, { lames: 6.9, elan: 4.18, puissance: 5.85, inertie: 1.2, endurance: 2.7, nid: 4.6, diametre: 2.3, arc: 1.6, pouce: 1.8, glisse: 1.6, chance: 1.8, combo: 1.6, deploie: 1.4, vitalite: 1.5, precision: 1.8, equilibre: 1.3, rebond: 1.25, feu: 0.5, critique: 1.8, tornade: 0.55 });
if (ECARTS_30_12) Object.assign(PRIX_PROPRE, REGLAGE_30_12.prix);
// 31/12 (docs/STATS-31-12.md) : les deux seules stats trop fortes au-delà de la marge coûtent plus cher, valeur du point inchangée ; les pièces suivent par le budget.
// Inertie × 2 → × 3,4 ; Lames déployables × 1 → × 1,6. Avant : globalThis.__CORRECTIONS_AVANT_31_12 = true
export const CORRECTIONS_31_12 = ECARTS_30_12 && !globalThis.__CORRECTIONS_AVANT_31_12 ? { prix: { inertie: 3.4, deploie: 1.6 } } : null;
if (CORRECTIONS_31_12) Object.assign(PRIX_PROPRE, CORRECTIONS_31_12.prix);
// 31/12 soir (docs/LAMES-31-12.md) : Lames × 2,6 → × 4, valeur du point inchangée (un achat commun garde + 2,01 dégâts) ; les pièces suivent par le budget. À argent égal elles finissaient premières presque partout ; elles passent juste
// devant Poids, Élan et Rotation. Avant : globalThis.__LAMES_PRIX_AVANT_31_12 = true
export const LAMES_PRIX_31_12 = !!CORRECTIONS_31_12 && !globalThis.__LAMES_PRIX_AVANT_31_12;
if (LAMES_PRIX_31_12) PRIX_PROPRE.lames = 4;
// 31/12 soir (Louis : « augmenter un peu le prix du Nid, premier achat à 4, passe-le à 6 ; diminuer un petit peu le pourcentage de Chance ; très léger ») : Nid × 1 → × 2 (premier achat rare 4 → 8 : 6, puis 8, Louis),
// les pièces suivent par le budget ; Chance : 10 % → 7 % par achat commun (POINT.veine 0,7, plus bas ; 9 % puis 7 %, Louis). Avant : globalThis.__NID_CHANCE_AVANT_31_12 = true
export const NID_CHANCE_31_12 = ECARTS_30_12 && !globalThis.__NID_CHANCE_AVANT_31_12 ? { prix: { nid: 2 }, point: { veine: 0.7 } } : null;
// 01/01 (Louis : « on peut diviser la chance mais pas diminuer les malus, il faut que la valeur de la chance dans le tableau soit revue ») : un point de Chance
// vaut moitié moins (0,7 → 0,35), au même prix. Posé APRÈS le budget des pièces : leurs malus et leurs autres bonus ne bougent pas. Avant : globalThis.__CHANCE_AVANT_01_01 = true
export const CHANCE_01_01 = !!NID_CHANCE_31_12 && !globalThis.__CHANCE_AVANT_01_01;
if (CHANCE_01_01) NID_CHANCE_31_12.point.veine = 0.35;
if (NID_CHANCE_31_12) Object.assign(PRIX_PROPRE, NID_CHANCE_31_12.prix);
if (globalThis.__PRIX_PROPRE) Object.assign(PRIX_PROPRE, globalThis.__PRIX_PROPRE); // essais seulement, comme __POINT
export const prixPropre = s => PRIX_PROPRE[s] || 1;
if (ECARTS_30_12) Object.assign(POINT, REGLAGE_30_12.point); // ici pour le budget des pièces, et de nouveau après les anciens réglages (plus bas)
if (globalThis.__POINT) Object.assign(POINT, globalThis.__POINT); // tests seulement (tournoi : POINT='{"inertie":0.2}'), comme __PENTE_GLOBALE
// Budget des pièces : CHAQUE pièce donne exactement BUDGET_POINTS points de bonus ET autant de points de malus au niveau 1
// (×1,5 au niveau 2… ×3 au niveau 5 : 2,4 points en plus et 2,4 en moins). Même force que les pièces du 10/12 (0,5 place au niveau 5).
// 28/12 (Louis : « peut-être ajouter un peu de bonus et un peu de malus sur chaque pièce ») : 1,6 → 2 (+25 % de bonus et de malus, toutes les pièces). Ancien : globalThis.__PIECES_FORCE_AVANT_28_12 = true
// 28/12 soir (Louis : « 53,267 % ») : 2 → 1,6 × 1,53267 = 2,452272, sans qu'aucune pièce ne baisse (rabot ci-dessous). Ancien (1,6 et rabot d'avant) : __PIECES_FORCE_AVANT_28_12
// 29/12 (Louis : « je pense qu'on peut les rendre encore plus puissantes ») : + 25 % de bonus ET de malus (2,452 → 3,065). Avant : globalThis.__PIECES_FORCE_AVANT_29_12 = true
const FORCE_29_12 = globalThis.__PIECES_FORCE_AVANT_29_12 ? 1 : 1.25;
const FORCE_31_12 = PIECES_31_12 ? 2.47 : 1; // 31/12 : 3,065 → 7,571 (Âme enclume niveau 5 : + 8,1 g → + 20 g), voir PIECES_31_12
export const BUDGET_POINTS = globalThis.__BUDGET_POINTS ?? (globalThis.__PIECES_AVANT_21_12 ? 0.8 : globalThis.__PIECES_FORCE_AVANT_28_12 ? 1.6 : 1.6 * 1.53267 * FORCE_29_12 * FORCE_31_12);
// 29/12 (Louis : « valeur du cumul pièces pouvant descendre sous 0 […] augmenter la valeur des pièces encore ») : plus de rabot. Chaque pièce prend tout son budget
// (bonus = malus en valeur) et la SOMME des points d'une stat peut passer sous 0 : c'est une dette, les achats la remboursent d'abord. La physique lit des valeurs
// bornées (bornerPhysique, src/stats.js), jamais les points. Rabot d'avant (le pire assemblage garde 1 % de chaque stat) : globalThis.__PIECES_PLANCHER_AVANT_29_12 = true
export const PIECES_PLANCHER = !!globalThis.__PIECES_PLANCHER_AVANT_29_12;
export const RABOT_28_12 = { impossibles: [], bloquees: [] }; // (rempli par le rabot : stats dont le plancher ne tenait pas déjà au budget 1,6 ; pièces restées sous le budget) // 21/12 (Louis : « ouais, double leur force », P1) : 0,8 → 1,6 ; ancien : __PIECES_AVANT_21_12 ; mesure : __BUDGET_POINTS (prioritaire)
// (historique) valeurs mesurées au 11/12 en places par niveau : ont servi à remplir POINT, ne servent plus au budget
export const VALEUR_STATS = { agressivite: 0.068, arc: 0.244, blocage: 0.096, chance: 0.068, combo: 0.068, critique: 0.177, diametre: 0.081, elan: 0.105, endurance: 0.768, equilibre: 0.128, feu: 0.239, glisse: 0.068, inertie: 0.935, lames: 0.158, laser: 0.279, nid: 0.193, poids: 0.373, precision: 0.202, prime: 0.220, puissance: 0.724, rebond: 0.177, souffle: 0.804, tirelire: 0.204, toile: 0.119, tornade: 0.324, veine: 0.068, vitalite: 0.3 /* 11/12 : corrigé à la main (mesure 0,086 : Base cœur +13 niveaux, Increvable 50 % de victoires) */ }; // rempli par l'équilibrage (null : ancien budget linéaire IMPACT) ; 8/12 : rebond, tirelire ESTIMÉS après la levée des plafonds (sans simulation, voir ETAT.md)
// 27/12 (Louis : « il faut lier la valeur des stats avec leurs prix ! ») : la valeur d'un point = son prix propre (PRIX_PROPRE). Une pièce donne autant de
// bonus que de malus EN PRIX : 1 point de Second souffle (× 3) vaut 3 points normaux. Budget (BUDGET_POINTS), rabot, Nid et normaliserNiveaux comptent tous en valeur.
// Ancien (15/12 : un point vaut un point pour toutes les stats) : globalThis.__PIECES_SANS_PRIX_27_12 = true
const PIECES_SANS_PRIX = !!globalThis.__PIECES_SANS_PRIX_27_12;
export const valeurStat = (s, L) => s === 'deploie' && L < 0 ? 0 : PIECES_SANS_PRIX ? L : L * prixPropre(s) * (ECARTS_30_12 && REGLAGE_30_12.pieces[s] || 1); // 28/12 : un malus de Lames déployables ne compte pas (la stat part de 0 et n'y descend jamais : il ne coûte rien), docs/NOUVELLES-PIECES-28-12.md
export function bilanValeur(niv) { // points → { gain, perte }
  let gain = 0, perte = 0;
  for (const [s, v] of Object.entries(niv)) { const x = valeurStat(s, v); x > 0 ? (gain += x) : (perte -= x); }
  return { gain, perte };
}
// Normalise une composition en points : autant de points de bonus que de malus (on réduit le côté le plus gros). Exportée pour les tests.
export function normaliserNiveaux(niveaux) {
  const r = { ...niveaux };
  if (r.multi || r.pouces) return r;
  const { gain, perte } = bilanValeur(r);
  if (!gain || !perte) return r;
  const k = Math.min(gain, perte) / Math.max(gain, perte), bonus = gain > perte;
  for (const [st, v] of Object.entries(r)) if ((v > 0) === bonus) r[st] = v * k;
  return r;
}
// PENTES = les « a » de src/stats.js (vérifié par budget-pieces.mjs).
// Protection (8/12, Louis : minimum 1 %) : les MALUS les plus extrêmes sont rabotés (plafond commun à tous les emplacements) pour que
// même le PIRE assortiment (une pièce par emplacement, niveau max) garde au moins 1 % de la stat ; la pièce rabotée perd alors autant
// de points de bonus (elle reste exactement équilibrée).
export const PENTES = { precision: 0.2, rebond: 0.04, diametre: 0.08, poids: 0.15, inertie: 0.12, endurance: 0.1, glisse: 0.1, lames: 0.05, equilibre: 0.03, puissance: 0.19, elan: 0.1, prime: 0.12, combo: 0.583, tirelire: 0.35,
  pouce: 0.05 / (globalThis.__POUCE_AVANT_27_12 ? 0.2 : 0.3) }; // 27/12 : PENTE_POUCE ÷ base du geste (stats.js) : même quatre pièces glissantes ensemble laissent un petit Coup de pouce, donc aucun malus gratuit
const STAT_MINI = 0.01, RESERVE_AUGMENTES = ELAN_AVANT ? {} : { elan: 1 }; // 27/12 : points gardés libres pour l'augmente Escargot blindé (−1 point d'Élan) : avec elle, le pire assemblage partait déjà en marche arrière (−10 %)
export const AMPLEUR_MINI = 0.55; // (obsolète depuis le 10/12)
export const BUDGET_NIV5 = 0.5; // (obsolète depuis le 15/12 : remplacé par BUDGET_POINTS)
// 28/12 : 24 nouvelles pièces (docs/NOUVELLES-PIECES-28-12.md ; id, forme et couleur : src/data/pieces24.js de l'Artiste). Écrites en POINTS au niveau 1, converties ici
// en effet (points × POINT au moment du budget), puis ramenées au budget comme les autres. Elles passent au rabot avec les TARDIVES : les 118 pièces d'avant gardent
// exactement leurs valeurs (tests/equilibrage/idees-pieces.mjs les calculait de la même façon). hors : malus de Lames déployables EN PLUS, hors budget (valeurStat).
// Les retirer du tirage (boîtes, bots, collection à trouver) sans toucher à celles déjà possédées : globalThis.__SANS_PIECES_28_12 = true
export const SANS_PIECES_28_12 = !!globalThis.__SANS_PIECES_28_12;
const PIECES_28_12 = [ // [id, nom, rareté, couleur, points au niveau 1, description, malus hors budget]
  ['base-tambour', 'Base tambour', 'commune', 0xb3242b, { amplification: .3, diametre: .7, poids: -1.6 }, 'Une peau tendue sur une large caisse vide : le bord touché la fait vibrer, le coup suivant reçoit l\'élan. Une caisse vide ne pèse presque rien.'],
  ['base-contrecoup', 'Base à contrecoup', 'rare', 0xd9981c, { amplification: .3, poids: .7, endurance: -.8, rebond: -.8 }, 'Une masse de plomb coulisse sur un rail : le bord la recule, le coup suivant la reçoit en plein. Elle avale une partie du rebond et frotte sur son rail.'],
  ['base-mercure', 'Base à mercure', 'epique', 0x24465f, { equilibre: .9, poids: .7, pouce: -.19, endurance: -.7, rebond: -.71 }, 'Un anneau creux où un métal liquide lourd se répartit seul et redresse l\'axe. Le liquide traîne derrière la rotation, amortit les bords et la poussée du doigt.'],
  ['base-bouee', 'Base bouée', 'rare', 0x2a3550, { rebond: 1.1, diametre: .5, poids: -1, lames: -.6 }, 'Un boudin de caoutchouc gonflé, large et élastique. Plein d\'air, il est léger, son bord mou ne coupe pas, et il couvre la sortie des lames.', { deploie: -.5 }],
  ['base-turbine', 'Base turbine', 'legendaire', 0x2ba3ad, { tornade: .7, endurance: .9, poids: -.9, equilibre: -.7 }, 'Des pales courbes sous la base aspirent l\'air et les gobelins, et cet air porte la toupie : moins de frottement. Les pales sont fines, donc légères, et l\'air la fait tanguer.'],
  ['couronne-cloche', 'Couronne cloche', 'rare', 0xb8742c, { amplification: .534, lames: -.9, endurance: -.7 }, 'Un anneau de bronze creux : chaque bord touché le fait sonner, et la vibration part dans le coup suivant. Le bronze est mou, il coupe mal, et vibrer use la rotation.'],
  ['couronne-percuteurs', 'Couronne à percuteurs', 'legendaire', 0x4a5a9c, { amplification: .334, critique: .6, inertie: -.9, precision: -.28 }, 'De petits marteaux sur ressort, armés quand l\'anneau cogne un bord et lâchés au contact. L\'anneau évidé pour les loger encaisse mal, et leur jeu fait dévier le lancer.'],
  ['couronne-emaillee', 'Couronne émaillée', 'commune', 0x1746b5, { blocage: 1.1, glisse: .5, pouce: -.19, lames: -.71, rebond: -.7 }, 'Une couche d\'émail dur et lisse : les coups ripent et le plateau glisse dessous. Le bord arrondi coupe peu, l\'émail rigide renvoie mal les chocs, et le doigt n\'accroche pas.'],
  ['couronne-cerclee', 'Couronne cerclée', 'commune', 0xc4ced8, { inertie: .9, rebond: .7, lames: -.9, endurance: -.7 }, 'Un cercle d\'acier fermé, comme sur un tonneau : il encaisse et rebondit d\'un bloc. Il couvre les tranchants, frotte l\'air, et empêche les lames de sortir.', { deploie: -.5 }],
  ['couronne-rateau', 'Couronne râteau', 'rare', 0x4f8a3c, { prime: .9, diametre: .7, endurance: -.9, inertie: -.7 }, 'De longues dents recourbées ramassent les pièces des gobelins et balaient plus large. Elles brassent l\'air et plient sous les chocs.'],
  ['pointe-givre', 'Pointe de givre', 'rare', 0xa9dcf7, { glisse: .9, endurance: .7, pouce: -.19, equilibre: -.7, inertie: -.71 }, 'Un cône glacé : une fine couche d\'eau supprime presque le frottement. La toupie part de côté au moindre choc, et la poussée du doigt dérape.'],
  ['pointe-champignon', 'Pointe champignon', 'commune', 0xb9c0c8, { poids: .9, equilibre: .7, pouce: -.19, glisse: -.6, lames: -.81 }, 'Un gros pied d\'acier bombé, lourd et bas : il tient droit. Il a plus de surface au sol, donc il glisse mal et résiste au doigt ; la toupie, posée bas, touche moins avec ses tranchants.'],
  ['pointe-brosse', 'Pointe brosse', 'rare', 0xb4702e, { combo: 1, tornade: .6, glisse: -.5, equilibre: -1.1 }, 'Une couronne de poils raides balaie les gobelins vers la toupie et les prend à la suite. Les poils frottent et plient : elle glisse moins et penche.'],
  ['pointe-tungstene', 'Pointe en tungstène', 'epique', 0x5a5470, { poids: .8, critique: .8, glisse: -.4, endurance: -1.2 }, 'Un métal très lourd taillé fin : tout le poids tombe sur un petit point, qui perce. Il creuse le plateau, donc il freine et glisse mal.'],
  ['ame-diapason', 'Âme diapason', 'epique', 0x5b9be6, { amplification: .35, rebond: .55, equilibre: -.9, inertie: -.7 }, 'Une fourche d\'acier en haut de l\'axe : le bord la fait vibrer, elle rend l\'énergie au rebond et au coup suivant. Placée haut, elle fait pencher et transmet les chocs à l\'axe.'],
  ['ame-barillet', 'Âme barillet', 'epique', 0xcf9a3a, { amplification: .3, elan: .7, endurance: -.9, precision: -.28 }, 'Un ressort de montre : le lancer s\'appuie dessus, chaque bord le remonte d\'un cran, le coup suivant le détend. Le cliquet frotte et donne des à-coups au lancer.'],
  ['ame-filet', 'Âme filet', 'rare', 0x2f9a78, { toile: .9, inertie: .7, endurance: -.9, lames: -.7 }, 'Un filet enroulé serré autour de l\'axe : ses fils se déroulent sur les gobelins et amortissent les chocs. Il freine, émousse le bord et retient les lames pliées.', { deploie: -.5 }],
  ['ame-soufflet', 'Âme soufflet', 'epique', 0xc0703a, { souffle: .9, glisse: .7, poids: -.8, inertie: -.8 }, 'Chaque gobelin écrasé presse un soufflet de cuir : l\'air relance la rotation et soulève un peu la toupie. Un sac de cuir vide est léger et mou.'],
  ['ame-echappement', 'Âme à échappement', 'legendaire', 0x35508f, { endurance: .8, precision: .32, lames: -.9, equilibre: -.7 }, 'Une roue d\'horloge lâche l\'énergie cran par cran : la rotation dure et le lancer est régulier. Tout est fin et placé haut : elle frappe peu et penche.'],
  ['engrenage-helicoidal', 'Engrenage hélicoïdal', 'rare', 0x4fa3a0, { precision: .4, puissance: .2, pouce: -.19, equilibre: -1.41 }, 'Des dents en biais, toujours plusieurs en prise : rotation régulière et sans à-coups. Mais ces dents poussent aussi l\'axe de côté : la toupie part penchée et plaquée au sol, dure à pousser.'],
  ['engrenage-planetaire', 'Engrenage planétaire', 'epique', 0x7a6fd0, { puissance: .2, equilibre: 1, precision: -.56, elan: -.19 }, 'Trois petites roues tournent autour du pignon et poussent de trois côtés : l\'axe reste droit. Le train est lourd à lancer, et le jeu de toutes ces dents trouble la jauge.'],
  ['engrenage-bois', 'Engrenage en bois', 'commune', 0xc08a4a, { elan: .8, rebond: .8, puissance: -.37, inertie: -.49 }, 'Des dents de bois, légères et souples : le lancer part vite et la toupie sort avec du ressort. Le bois plie, donc moins de tours, et la toupie moins lancée en rotation encaisse moins.'],
  ['ressort-lamelles', 'Ressort à lamelles', 'rare', 0x3f6fae, { equilibre: .9, elan: .5, puissance: -.37, precision: -.12 }, 'Des lames d\'acier empilées, comme sous un camion : elles poussent bien droit et fort. Elles prennent la place de l\'engrenage et leur frottement varie d\'un lancer à l\'autre.'],
  ['ressort-air', 'Ressort à air', 'epique', 0x35b6c9, { elan: .8, glisse: .8, puissance: -.37, equilibre: -.49 }, 'Un piston comprime de l\'air : le départ est fort, et le reste d\'air fait coussin sous la toupie. Le piston prend la place de l\'engrenage, et une toupie soulevée tient moins droit.'],
];
export const IDS_28_12 = PIECES_28_12.map(p => p[0]);
for (const [id, nom, rarete, couleur, pts, desc, hors] of PIECES_28_12) PIECES.push({ id, slot: id.split('-')[0], nom, rarete, forme: id.slice(id.indexOf('-') + 1), couleur, desc, lot: '28-12',
  ...(SANS_PIECES_28_12 ? { horsTirage: true } : {}), ...(hors ? { hors } : {}), niveaux: Object.fromEntries(Object.entries(pts).map(([s, v]) => [s, v * (POINT[s] ?? 1)])) });
// 28/12 soir (Louis : le Coup de pouce monte du même pourcentage par achat que l'Élan, toujours sur la toupie de base, « c'est juste une redirection ») :
// un achat commun +30,9 → +12,2 cm/s (+108,3 % → +42,75 % de l'élan de base, comme l'Élan) : POINT 3,8 → 3,8 × 42,75 ÷ 108,3 (≈ 1,5) ; prix propre × 1 → × 0,39
// (4 premiers lots 19 / 54 / 105 / 172 → 8 / 21 / 41 / 67 💰). Valeurs de l'Équilibreur (essai __REGLAGE_25 = 'pouce', docs/REGLAGE-25.md, branche reglage-25).
// Posé AVANT le budget et APRÈS les 24 pièces : les recettes, écrites en effet, gardent leur effet (1,2 % d'écart au plus). Aucune augmente ne donne de Coup de pouce.
// Ancien (version en ligne 9689702) : globalThis.__POUCE_AVANT_ELAN_28_12 = true
// Le prix propre (× 0,39) est dans la table PRIX_PROPRE, plus haut.
if (!POUCE_AVANT_ELAN) POINT.pouce *= 42.75 / 108.3;
{
  const libres = PIECES.filter(p => !pieceFixe(p) && Object.keys(p.niveaux).length);
  const M = p => multiplicateurNiveau(nivMaxPiece(p)) * FORCE_PIECES;
  // 1) la recette de chaque pièce (ses proportions, écrites en niveaux d'effet) passe en POINTS, puis bonus = malus = budget au niveau 1
  const etape1 = budget => new Map(libres.map(p => {
    const pts = Object.fromEntries(Object.entries(p.niveaux).map(([st, v]) => [st, v / (POINT[st] ?? 1)]));
    const { gain, perte } = bilanValeur(pts), b = budget / FORCE_PIECES;
    return [p, Object.fromEntries(Object.entries(pts).map(([st, v]) => [st, v > 0 ? v * b / gain : perte ? v * b / perte : 0]))];
  }));
  // 2) rabot des malus extrêmes (en effet réel : points × POINT × a × pente)
  // 27/12 (Lames déployables : « les 111 pièces actuelles ne changent pas ») : les pièces TARDIVES passent au rabot après les autres, seules :
  // elles ne rabotent jamais une pièce plus ancienne (sinon la Glisse − de la Base à tiroirs rabotait la Pointe hélice). Le plancher de 1 % reste tenu.
  const TARDIVES = new Set([...IDS_28_12, 'couronne-canif', 'couronne-eventail', 'couronne-faucheuse', 'ame-parapluie', 'ame-libellule', 'base-masselottes', 'base-tiroirs', ...(GLISSANTES_AVANT ? [] : ['pointe-crampons', 'base-savonnette', 'couronne-miroir', 'engrenage-graisse'])]);
  // 28/12 : les 24 nouvelles pièces passent en TROISIÈME, seules : elles ne rabotent ni les anciennes ni les tardives (même avec les anciennes règles)
  const passes = [libres.filter(p => !TARDIVES.has(p.id)), libres.filter(p => TARDIVES.has(p.id) && p.lot !== '28-12'), libres.filter(p => p.lot === '28-12')];
  const vuesDe = i => PIECES.filter(p => i === 2 || (p.lot !== '28-12' && (i > 0 || !TARDIVES.has(p.id))));
  const autoriseDe = st => (1 - STAT_MINI) / (PENTES[st] * PENTE_GLOBALE * (POINT[st] ?? 1)) - (RESERVE_AUGMENTES[st] || 0); // en points
  const pireDe = (vues, st, valeur) => SLOTS.reduce((t, sl) => t + Math.min(0, ...vues.filter(p => p.slot === sl.id && !p.niveaux.pouces).map(p => p.niveaux.multi ? niveauxPiece(p, 1)[st] || 0 : valeur(p))), 0);
  const rabotAncien = niv => { // le rabot d'avant le 28/12 soir : un plafond commun par stat (la pièce rabotée peut perdre du bonus)
    for (const [i, groupe] of passes.entries()) {
      const vues = vuesDe(i), rabotee = new Set(groupe);
      for (const st of Object.keys(PENTES)) {
        const autorise = autoriseDe(st), pire = c => pireDe(vues, st, p => Math.max(rabotee.has(p) ? -c : -Infinity, ((niv.get(p) || {})[st] || 0) * M(p)));
        if (-pire(Infinity) <= autorise) continue;
        let lo = 0, hi = 1e3;
        for (let k = 0; k < 50; k++) { const c = (lo + hi) / 2; -pire(c) > autorise ? (hi = c) : (lo = c); }
        for (const p of groupe) { const v = niv.get(p)[st]; if (v < 0 && v * M(p) < -lo) niv.get(p)[st] = -lo / M(p); }
      }
    }
    return niv;
  };
  // 28/12 soir (Louis : « 53,267 % … avec toutes les pièces au max, on booste de 1,5 les stats de base » ; aucune pièce ne doit baisser) :
  // au-dessus du budget 1,6, chaque malus part de sa valeur au budget 1,6 (rabot d'avant) et va vers sa valeur au nouveau budget :
  // v = v(1,6) + t × (v(nouveau) − v(1,6)), un seul t par stat et par passe, le plus grand qui tient le plancher de 1 %. Le malus qui n'a pas pu
  // grossir est reporté sur les AUTRES malus de la même pièce (dans leurs proportions), tant que leur plancher tient ; puis bonus = malus (étape 3).
  // Une pièce dont tous les malus sont bloqués garde au moins sa force au budget 1,6 (RABOT_28_12.bloquees). Ancien : __PIECES_FORCE_AVANT_28_12
  let niv;
  if (!PIECES_PLANCHER) niv = etape1(BUDGET_POINTS); // 29/12 : budget entier, sans rabot
  else if (BUDGET_POINTS <= 1.6 + 1e-12) niv = rabotAncien(etape1(BUDGET_POINTS));
  else {
    const n16 = rabotAncien(etape1(1.6)), b = BUDGET_POINTS / FORCE_PIECES;
    niv = etape1(BUDGET_POINTS);
    // « valeur au nouveau budget » d'un malus = sa valeur au budget 1,6 × 1,53267 (même chose que la recette au nouveau budget, sauf pour une pièce déjà
    // rabotée au budget 1,6 : elle grossit d'autant, sans rattraper le budget plein, sinon certaines pièces prenaient jusqu'à +134 % au lieu de +53 %)
    const kB = BUDGET_POINTS / 1.6, perteDe = n => bilanValeur(Object.fromEntries(Object.entries(n).filter(([, v]) => v < 0))).perte;
    const cible = new Map(libres.map(p => [p, Object.fromEntries(Object.entries(n16.get(p)).map(([st, v]) => [st, v < 0 ? v * kB : v]))]));
    const visee = new Map(libres.map(p => [p, perteDe(n16.get(p)) * kB]));
    // les pièces des passes SUIVANTES comptent pour le plancher à leur valeur au budget 1,6 (elles ne descendront jamais en dessous) :
    // sans cela, les anciennes pièces grossissaient sans les voir et le plancher ne tenait plus pour elles, même à t = 0 (Poids, Précision)
    const faites = new Set();
    for (const [i, groupe] of passes.entries()) {
      const vues = PIECES, dans = new Set(groupe);
      for (let tour = 0; tour < 60; tour++) {
        const bloquees = new Set();
        for (const st of Object.keys(PENTES)) {
          const v16 = p => n16.get(p)[st] || 0, vise = p => Math.min(v16(p), cible.get(p)[st] || 0);
          const a = t => p => !niv.has(p) ? 0 : (dans.has(p) ? v16(p) + t * (vise(p) - v16(p)) : faites.has(p) ? niv.get(p)[st] || 0 : v16(p)) * M(p);
          const tient = t => -pireDe(vues, st, a(t)) <= autoriseDe(st) + 1e-9;
          let t = 1;
          if (!tient(1)) {
            if (!tient(0)) RABOT_28_12.impossibles.push(`${st} (passe ${i + 1})`);
            let lo = 0, hi = 1;
            for (let k = 0; k < 60; k++) { const c = (lo + hi) / 2; tient(c) ? (lo = c) : (hi = c); }
            t = lo; bloquees.add(st);
          }
          for (const p of groupe) if (vise(p) < 0) niv.get(p)[st] = v16(p) + t * (vise(p) - v16(p));
        }
        let encore = false;
        for (const p of groupe) {
          const n = niv.get(p), manque = visee.get(p) - perteDe(n);
          if (manque < 1e-9) continue;
          const libresP = Object.keys(n).filter(st => n[st] < 0 && !bloquees.has(st)), base = perteDe(Object.fromEntries(libresP.map(st => [st, n[st]])));
          if (!base) continue;
          for (const st of libresP) cible.get(p)[st] = n[st] * (1 + manque / base);
          encore = true;
        }
        if (!encore) break;
      }
      for (const p of groupe) faites.add(p);
    }
    for (const p of libres) if (visee.get(p) - perteDe(niv.get(p)) > 1e-6) RABOT_28_12.bloquees.push(p.id);
  }
  // 3) une pièce rabotée réduit ses bonus d'autant : toujours autant de points en plus qu'en moins
  for (const p of libres) p.niveaux = normaliserNiveaux(niv.get(p));
  for (const p of libres) if (p.hors) for (const [st, v] of Object.entries(p.hors)) p.niveaux[st] = v * (BUDGET_POINTS / 1.6) / FORCE_PIECES; // 28/12 : malus en plus (v points au niveau 1 pour un budget de 1,6), hors budget ; suit le budget comme les autres malus
}
for (const p of PIECES) p.niveauxBudget = { ...p.niveaux }; // (outils d'équilibrage)
// 18/12 (Louis, étape 1 bis) : un achat donne 1 point au lieu de 0,5 (POINTS_ACHAT, boutique.js) → les stats d'argent ÷ 2 : un achat d'argent rapporte autant qu'avant,
// les pièces d'argent rapportent moitié moins. Combat inchangé. Ancien : globalThis.__AVANT_K2 = true Placé APRÈS le budget des pièces : les pièces gardent leurs points (seul leur effet d'argent est ÷ 2).
if (!globalThis.__ANCIEN_17_12 && !globalThis.__ARGENT_EGAL_NON && !globalThis.__AVANT_K2) Object.assign(POINT, { prime: 0.5, combo: 2.555, chance: 3.205, tirelire: 0.62, veine: 1 });
// 18/12 (Louis + Testeur, docs/notes-sessions/2026-12-18-glisse.md) : Glisse de base très faible (perte 50 %/s, COEF.frottement, stats.js) et 0 % de perte
// en 5 lots communs = 15 points : 1 / (COEF.glisse 0,1 × PENTE_GLOBALE 0,57 × 15) = 1,17 (avant 4,4 : 0 % à 3,99 points). Placé APRÈS le budget des
// pièces : elles gardent leurs points (leur effet de Glisse est ÷ 3,8). Ancien (base et POINT) : globalThis.__GLISSE_AVANT_18_12 = true
if (!globalThis.__ANCIEN_17_12 && !globalThis.__BAISSE_MULT && !globalThis.__GLISSE_AVANT_18_12) POINT.glisse = 1 / (0.1 * PENTE_GLOBALE * (globalThis.__GLISSE_AVANT_26_12 ? 15 : 30));
// 26/12 (Louis : « beaucoup nerfé l'évolution de la glisse […] dès qu'on prend un petit peu de glisse, on écrase tous les cafards ») : 1,17 → 0,585, soit
// 0 % de perte à 30 points au lieu de 15. Base (33 %/s) et prix inchangés. Mesure : docs/EQUILIBRE-GLISSE.md. Ancien : globalThis.__GLISSE_AVANT_26_12 = true
// 20/12 (Louis : « oui, rééquilibrer » la Ferme à cafards, 1re en parties longues depuis les paliers d'argent) : comparaison PAR STAT (+3 points, parties longues) :
// Tourbillon +1,28 place contre 0,93 pour la Puissance et 0,18 à 0,45 pour les stats d'argent → 0,2 → 0,07 (+0,86 place). Placé APRÈS le budget des pièces :
// elles gardent leurs points (leur effet de Tourbillon est ÷ 2,9). Ancien : globalThis.__TORNADE_AVANT_20_12 = true
if (!globalThis.__ANCIEN_17_12 && !globalThis.__TORNADE_AVANT_20_12) POINT.tornade = 0.07;
// 20/12 (Louis : le Nid par la table POINT, pas par le prix) : en vraie physique sans Flair, 1 cafard de plus ≈ +6,5 % d'argent par lancer ; +3 / +6 / +12 points
// de Prime = ×1,10 / ×1,20 / ×1,40 ≈ 1,5 / 3 / 6 cafards → 1 point = 0,5 cafard (avant 1 : le Nid rapportait 2 à 2,6 fois plus que la Prime). Placé APRÈS le budget
// des pièces : elles gardent leurs points (leur Nid est ÷ 2).
// 20/12 soir : ANNULÉ (comparaison fausse : un achat de Nid donne 0,5 point, MULT_NID ; à prix égal, en achats, le Nid valait déjà la Prime ; et l'offre rare
// affichait +0 cafard). POINT.nid reste à 1. Le 0,5 revient avec globalThis.__NID_05_20_12 = true
if (!globalThis.__ANCIEN_17_12 && globalThis.__NID_05_20_12) POINT.nid = 0.5;
// 21/12 (Louis, option B, docs/notes-sessions/2026-12-21-diametre.md) : rayon de base ×1,15 (stats.js) et évolution −10 % en cm par point : 2,7 → 2,11.
// Placé APRÈS le budget des pièces : elles gardent leurs points. Ancien : globalThis.__DIAMETRE_AVANT_21_12 = true
if (!globalThis.__ANCIEN_17_12 && !globalThis.__DIAMETRE_AVANT_21_12) POINT.diametre = globalThis.__DIAMETRE_211_21_12 ? 2.11 : 1.5; // 21/12 (Louis, « moyenne », arène 0,55 m) : 2,11 → 1,5 (+0,7 cm par point) ; ancien : __DIAMETRE_211_21_12
// 26/12 (Louis : « diminuer la diminution de perte de vitesse […] ne pas changer le coût en boutique mais changer le rapport de réduction ») : un point
// d'Endurance retire 2 fois moins de perte de vitesse (3,33 %/s : 3,25 à 10 points, 2,92 à 50 ; 0 % à 408 points au lieu de 203). Posé après le budget :
// les pièces gardent leurs points. docs/EQUILIBRE-ENDURANCE.md. Avant (0,0865) : globalThis.__ENDURANCE_AVANT_26_12 = true
if (!globalThis.__ANCIEN_17_12 && !globalThis.__ENDURANCE_AVANT_26_12) POINT.endurance = 0.043;
// 25/12 (Louis : « il faut qu'il [le Laser] soit aussi puissant que les autres stats d'attaque. Je veux vraiment que tout soit équilibré ») : stats
// d'ATTAQUE réglées en vraie physique (docs/EQUILIBRE-ATTAQUE.md) : des joueurs spécialisés, une stat chacun, finissent à la même place. Référence :
// Critique (0,945, inchangée). Avant : laser 0,0685, lames 0,668, feu 0,27, arc 0,618, toile 1,59, réglés le 16/12 avec un modèle de duel des bots
// devenu faux depuis les règles de combat du 19/12. Posé après le budget : les pièces gardent leurs points. Rotation : réglée à part, plus haut (avant le budget). Tourbillon : non touché (voir le
// document). Ancien réglage (POINT et modèle des bots) : globalThis.__ATTAQUE_AVANT_25_12 = true
if (!globalThis.__ANCIEN_17_12 && !globalThis.__ATTAQUE_AVANT_25_12) Object.assign(POINT, { laser: 0.18, lames: 2.1, feu: globalThis.__FEU_AVANT_26_12 ? 1.1 : globalThis.__FEU_FIXE_26_12 ? 0.2 : 0.19 /* 26/12 (Louis) : 1 point = 0,19 s de flammes en plus (0,2 avec les dégâts fixes) */, arc: 0.18 /* 0,16 avant le nouveau mélange des gobelins */, toile: 0.9 }, globalThis.__POINT);
// 27/12, GRANDE PASSE (Louis : « Refaire une grande passe d'équilibrage ») : toutes les stats comparées à points égaux en vraie physique (docs/GRANDE-PASSE-27-12.md).
// On baisse ce qui dépassait en duel (Équilibre 0,913, Inertie 0,0465, Second souffle 0,0136, Laser 0,18, Feu 0,19, Critique 0,945, Lames 2,1, Toile 0,9, Éclairs 0,18), on monte Rebond (0,293)
// et Blocage (0,662), et on baisse le Diamètre contre les gobelins (1,5). Posé après le budget : les pièces gardent leurs points. Avant : globalThis.__PASSE_AVANT_27_12 = true
if (!['__ANCIEN_17_12', '__ATTAQUE_AVANT_25_12', '__FEU_AVANT_26_12', '__FEU_FIXE_26_12', '__PASSE_AVANT_27_12'].some(k => globalThis[k])) Object.assign(POINT, { equilibre: 0.32, inertie: 0.0235, souffle: 0.009, laser: 0.12, feu: globalThis.__FEU_FORT_27_12 ? 0.12 : 0.16, arc: 0.15,
  critique: 0.65, lames: 1.9, toile: 0.75, rebond: 0.4, blocage: 0.9, diametre: globalThis.__ARENE_110_30_12 ? 1.2 : 1.091 /* 30/12 : arène de 1 m, un point de Diamètre × 0,909 ; la toupie de base garde ses 10,6 cm */ }, globalThis.__POINT);
// 28/12 (parties entières, 3 stats bannies par joueur, joueurs forts : docs/EQUILIBRAGE-28-12.md) : ces six stats finissaient trop haut (ou, pour le Second souffle, coûtaient × 3).
// Posé après le budget : les pièces gardent leurs points. Avant : globalThis.__EQUILIBRAGE_AVANT_28_12 = true
if (!EQUILIBRAGE_AVANT && !['__ANCIEN_17_12', '__ATTAQUE_AVANT_25_12', '__FEU_AVANT_26_12', '__FEU_FIXE_26_12', '__PASSE_AVANT_27_12'].some(k => globalThis[k])) Object.assign(POINT, { poids: 0.34, lames: 1.1, critique: 0.42, souffle: 0.0054, arc: 0.135, blocage: 0.83 }, globalThis.__POINT);
// 29/12 (Louis : l'Élan et la Rotation un peu moins de dégâts par achat que le Poids, les Lames un peu plus) : dégâts moyens par coup d'un achat commun, Élan et Rotation 10 % sous le Poids,
// Lames 30 % au-dessus (Poids inchangé). Mesures : docs/REGLAGE-29-12.md. Avant : globalThis.__DEGATS_ACHAT_AVANT_29_12 = true
if (DEGATS_29_12) Object.assign(POINT, { poids: 0.34, lames: 1.33, elan: 1.28, puissance: 0.31 }, ECARTS_30_12 ? { ...REGLAGE_30_12.point, pouce: POUCE_AVANT_ELAN ? POINT.pouce : 1.14 /* 1,5 → 1,14 : un point d'Élan donne toujours au moins 1,25 fois un point de Coup de pouce (règle de Louis), et le Coup de pouce finissait 2,95e en moyenne */ } : {}, globalThis.__POINT);

// 31/12 (Louis : « on arrive trop vite à 40 %, 50 % » d'intérêts, même sans pièce à Tirelire) : la valeur d'UN POINT de Tirelire baisse, 1,35 → 0,35 : achats, augmentes et pièces ensemble, un seul levier.
// 5 % de base, prix et pièces inchangés. Posé après le budget : les pièces gardent leurs points. docs/TIRELIRE-31-12.md. Avant : globalThis.__TIRELIRE_AVANT_31_12 = true
export const TIRELIRE_31_12 = ECARTS_30_12 && !globalThis.__TIRELIRE_AVANT_31_12 ? { point: 0.35, ...globalThis.__TIRELIRE_31_12 } : null; // (__TIRELIRE_31_12 = { point } : essais seulement)
if (TIRELIRE_31_12) Object.assign(POINT, { tirelire: TIRELIRE_31_12.point }, globalThis.__POINT);

// 31/12 (Louis : le Tourbillon attire un peu plus les gobelins, plus FORT mais jamais plus LOIN) : 0,07 → 0,105. La portée reste calculée avec 0,07 (PORTEE_TOURBILLON, src/stats.js).
// Il finissait sous la moyenne (4,79 sur l'arène de 1 m). Pièces : mêmes points. docs/STATS-31-12.md. Avant : globalThis.__TOURBILLON_AVANT_31_12 = true
export const TOURBILLON_31_12 = ECARTS_30_12 && !globalThis.__TOURBILLON_AVANT_31_12 && !globalThis.__ANCIEN_17_12 && !globalThis.__TORNADE_AVANT_20_12;
export const PORTEE_TOURBILLON = POINT.tornade; // valeur du point pour la portée : celle d'avant le 31/12
if (TOURBILLON_31_12) Object.assign(POINT, { tornade: 0.105 }, globalThis.__POINT);
if (NID_CHANCE_31_12) Object.assign(POINT, NID_CHANCE_31_12.point, globalThis.__POINT); // posé après le budget : les pièces gardent leurs points

export const PIECE = Object.fromEntries(PIECES.map(p => [p.id, p]));
export const pieceVisible = (p, save) => !p.horsTirage || !!save?.collection?.[p.id]; // 28/12 : pièce retirée du tirage (__SANS_PIECES_28_12) : montrée seulement à qui l'a déjà
// 18/12 (étape 6) : textes qui confondaient la Chance (veine, offres rares) et le Trèfle doré (chance, cafards dorés) ; ancien : __RECHERCHE_AVANT
if (!globalThis.__RECHERCHE_AVANT) for (const [id, a, b] of [["ame-pepite","(Chance, et seulement elle)","(Trèfle doré, et seulement lui)"],["couronne-amulettes","(Veine, et seulement elle)","(Chance, et seulement elle)"],["ame-boussole","(Veine : offres rares)","(Chance : offres rares)"]]) PIECE[id].desc = PIECE[id].desc.replace(a, b);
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
  const pieces = PIECES.filter(p => p.rarete === rarete && !p.horsTirage && !Object.values(DEPART).includes(p.id)).map(piece => ({ type: 'piece', piece, rarete }));
  if (rarete !== 'legendaire') return pieces[Math.floor(rand() * pieces.length)];
  const terrains = TERRAINS.filter(t => t.rarete && !terrainsPossedes.includes(t.id));
  if (terrains.length && rand() < PART_TERRAINS) return { type: 'terrain', terrain: terrains[Math.floor(rand() * terrains.length)], rarete };
  const autres = [...pieces, { type: 'coffre', coffre: COFFRE, rarete }];
  return autres[Math.floor(rand() * autres.length)];
}
