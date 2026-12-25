// Mélanges comparés (docs/MELANGE-GOBELINS.md) : une ligne par étape, la dernière sert aux suivantes. Parts multiples de 0,1 : 10 gobelins → nombres exacts.
const FIN = { cafard: 0.3, gros: 0.15, blinde: 0.2, coureur: 0.15, araignee: 0.2 };
export const VARIANTES = {
  actuel: [{ cafard: 1 }, { cafard: 1 }, { cafard: 1 }, { cafard: 0.7, gros: 0.3 }, { cafard: 0.45, gros: 0.2, blinde: 0.2, coureur: 0.15 }, FIN], // décalé de 2 étapes (17/12)
  // A : une nouveauté par étape, en petit nombre
  A: [{ cafard: 1 }, { cafard: 0.8, coureur: 0.2 }, { cafard: 0.8, coureur: 0.1, araignee: 0.1 }, { cafard: 0.6, gros: 0.2, coureur: 0.1, araignee: 0.1 }, { cafard: 0.4, gros: 0.2, blinde: 0.2, coureur: 0.1, araignee: 0.1 }, FIN],
  // B : plus varié tout de suite
  B: [{ cafard: 1 }, { cafard: 0.7, gros: 0.1, coureur: 0.2 }, { cafard: 0.6, gros: 0.1, coureur: 0.1, araignee: 0.2 }, { cafard: 0.4, gros: 0.2, blinde: 0.1, coureur: 0.1, araignee: 0.2 }, FIN],
  // C : l'ancien mélange sans décalage (avant le 17/12)
  C: [{ cafard: 1 }, { cafard: 0.7, gros: 0.3 }, { cafard: 0.45, gros: 0.2, blinde: 0.2, coureur: 0.15 }, FIN],
  // 25/12, 2e demande (Louis : « un tout petit peu plus tôt ») : tout une étape plus tôt ; pareil + 1 piégeur dès l'étape 4
  tot1: [{ cafard: 1 }, { cafard: 1 }, { cafard: 0.7, gros: 0.3 }, { cafard: 0.45, gros: 0.2, blinde: 0.2, coureur: 0.15 }, FIN],
  tot1p: [{ cafard: 1 }, { cafard: 1 }, { cafard: 0.7, gros: 0.3 }, { cafard: 0.4, gros: 0.2, blinde: 0.2, coureur: 0.1, araignee: 0.1 }, FIN],
};
// Poids de chaque espèce dans le nombre TOTAL de gobelins écrasés, par rapport au gobelin de base (effet des pièges compris : ce n'est pas la chance
// d'écraser l'espèce elle-même). Calé sur 48 mesures en vraie physique, écart type 2,3 % ; s'applique aux parts des tables, pas aux nombres arrondis.
export const FACILITE = { cafard: 1, gros: 0.35, blinde: 0.66, coureur: 0.33, araignee: 0.19 };
