// RÈGLES DE COMBAT de Louis (19/12, docs/REGLES-COMBAT.md) : formules pures, utilisées par src/physics.js et vérifiées par
// tests/regles-combat.mjs (les 4 tests repères du texte). Unités du jeu : rotation en tr/min, vitesse en m/s, masse ÷ MASSE_BASE.
// Ancien comportement (avant le 19/12) : globalThis.__COMBAT_AVANT_19_12 = true (physics.js garde l'ancien code).
import { COMBAT, ECARTS, ECARTS_30_12, VITESSE_MAX_GLISSE } from './config.js';

export const reglesCombat = () => !globalThis.__COMBAT_AVANT_19_12;

// 1. LANCER : facteur COMBAT.FACTEUR_PARFAIT si parfait ; rotation et vitesse du lancer = références jusqu'à la fin du lancer.
// base = rotation (ou vitesse) donnée par le lancer SANS le facteur parfait (la jauge du lanceur, que les règles ne citent pas, est gardée).
export const facteurLancer = parfait => (parfait ? COMBAT.FACTEUR_PARFAIT : 1);
export const referencesLancer = (rotationBase, vitesseBase, parfait) =>
  ({ rotationBase, rotationLancer: rotationBase * facteurLancer(parfait), vitesseLancer: vitesseBase * facteurLancer(parfait) });

// 2. PERTES PASSIVES fixes par seconde, calculées sur les références du lancer (même après un choc ou un rebond).
export const rotationApresUsure = (rotation, rotationLancer, tauxPerte, dt) => Math.max(0, rotation - rotationLancer * tauxPerte * dt);
// taux de glisse négatif (Glisse négative du 18/12, décision de Louis) : la toupie accélère, sans dépasser VITESSE_MAX_GLISSE
// (ni ralentir si elle va déjà plus vite) ; c'est le seul cas où la vitesse monte.
// 20/12 (Louis : « chaque seconde on perd de la vitesse par rapport à la vitesse qu'on avait, dégressif, ça ne s'arrête jamais ») :
// la Glisse retire un % de la vitesse ACTUELLE : v(t) = v0 × (1 − taux)^t, forme exacte quel que soit le pas (× (1 − taux)^dt).
// Taux 10 %/s : 100 → 90 → 81. Négatif : la vitesse monte en proportion, jusqu'au plafond. Perte fixe du 19/12 : globalThis.__GLISSE_LINEAIRE_19_12
export function vitesseApresGlisse(v, vitesseLancer, tauxGlisse, dt, vMax = VITESSE_MAX_GLISSE) {
  const nv = globalThis.__GLISSE_LINEAIRE_19_12 ? v - vitesseLancer * tauxGlisse * dt : tauxGlisse >= 1 ? 0 : v * (1 - tauxGlisse) ** dt;
  if (tauxGlisse >= 0) return Math.max(0, nv);
  return v >= vMax ? v : Math.min(vMax, nv);
}

// 3. ÉQUILIBRE : seuil = rotation de base × taux d'équilibre (le parfait ne change jamais le seuil) ; chute dès rotation ≤ seuil.
export const seuilChute = (rotationBase, tauxEquilibre) => rotationBase * tauxEquilibre;
export const tombe = (rotation, seuil) => rotation <= seuil;

// 4. ATTAQUE : dégâts = K × vitesse de l'attaquant AVANT le choc × masse × (1 + bonus de lames) ; lames du jeu = 1 + bonus.
// Contre un cafard : des PV. Contre une toupie : 10 dégâts = 10 % de la rotation de LANCER de la cible, avant inertie.
// inertie du jeu (s.inertie) = part des dégâts reçus = 1 − inertie des règles.
export const degatsCoup = (K, vitesse, masse, lames) => K * Math.max(0, vitesse) * masse * lames;
// Ajout du 19/12 (Louis) : contre un CAFARD, le coup dépend de la rotation (le bord qui tourne frappe, comme une meule) :
// dégâts = K × (rotation ÷ rotation de lancer) × masse × (1 + lames). Une toupie arrêtée qui tourne encore blesse le cafard qui la touche.
export const degatsCafardRotation = (K, rotation, rotationLancer, masse, lames) => K * Math.max(0, rotation / rotationLancer) * masse * lames;
// 21/12 (Louis : « dégâts = poids + vitesse de rotation + vitesse de déplacement », + les Lames) : formule UNIQUE, contre les toupies
// et contre les cafards, chaque stat ajoute sa part séparément (une stat à 0 n'annule plus le coup) ; le diamètre n'y joue pas :
// dégâts = K × (v ÷ V_REF + rotation ÷ ROT_REF + masse + lames) ÷ 4 (toupie de base lancée : (1 + 1 + 1 + 1) ÷ 4 = 1 → K).
// masse = masse ÷ MASSE_BASE, lames = lames du jeu (1 + bonus). Anciennes règles (degatsCoup, degatsCafardRotation) : globalThis.__DEGATS_AVANT_21_12 = true
export const degatsUniques = () => !globalThis.__DEGATS_AVANT_21_12;
export const degats = (K, v, rotation, masse, lames, ecart = 0) => K * Math.max(0, Math.max(0, v / COMBAT.V_REF) + Math.max(0, rotation / COMBAT.ROT_REF) + masse + lames + ecart) / 4; // 29/12 : poids et lames négatifs retirent des dégâts (somme), mais un coup n'en rend jamais (total ≥ 0)
// 29/12 : écart de stats plus marqué (ECARTS, config.js). s = stats de l'attaquant, masse = sa part de Poids. L'écart d'Élan et de Rotation compte selon ce qu'il lui en reste au moment du coup
// (vitesse et rotation ÷ celles du lancer, au plus 1). Toupie de base : écart 0, donc mêmes coups qu'avant à tout moment.
const resteDe = (x, lancer) => lancer > 0 ? Math.min(1, Math.max(0, x) / lancer) : 0;
export const ecartAttaque = (s, v, rotation, masse) => ECARTS.attaque === 1 ? 0 : (ECARTS.attaque - 1) * ((s.lames - 1) + (masse - 1) + resteDe(v, s.vitesse) * (s.vitesse / COMBAT.V_REF - 1) + resteDe(rotation, s.tours) * (s.tours / COMBAT.ROT_REF - 1)) + ecartMulti(s, v, rotation);
// 30/12 : le malus FIXE d'une pièce Multi-lancer (Engrenage double : Élan et Rotation, s.malusMulti, stats.js) compte toujours × 2, comme avant : à × 7, la toupie faisait 0 dégât. Seulement avec ECARTS_30_12
const ecartMulti = (s, v, rotation) => ECARTS_30_12 && s.malusMulti ? Math.max(0, ECARTS.attaque - 2) * (resteDe(v, s.vitesse) * s.malusMulti.vitesse / COMBAT.V_REF + resteDe(rotation, s.tours) * s.malusMulti.tours / COMBAT.ROT_REF) : 0;
// Part d'un coup de toupie reçue : 1 − ce que retire l'Inertie, jamais sous 0
// 31/12, ESSAI ÉTEINT, à décider par Louis (docs/UNE-STAT-31-12.md) : globalThis.__INERTIE_DIVISE = k → coup ÷ (1 + k × Inertie), chaque achat ajoute le même pas au diviseur, jamais 0 % reçu. Un malus d'Inertie garde la formule actuelle
const diviseInertie = s => globalThis.__INERTIE_DIVISE;
export const partRecue = s => diviseInertie(s) && s.inertie < 1 ? 1 / (1 + diviseInertie(s) * (1 - s.inertie)) : ECARTS.defense === 1 ? s.inertie ?? 1 : Math.max(0, 1 + ECARTS.defense * ((s.inertie ?? 1) - 1));
export const rotationPerdueCoup = (rotationLancerCible, degats, partRecue) => rotationLancerCible * (degats / 100) * partRecue;

// 5. MUR : rotation perdue fixe = rotation de lancer × taux fixe × (1 − inertie) ; vitesse × taux de rebond ; un seul choc par contact.
export const rotationPerdueMur = (rotationLancer, tauxMur, partRecue) => rotationLancer * tauxMur * partRecue;
export const vitesseApresMur = (v, tauxRebond) => v * tauxRebond;
