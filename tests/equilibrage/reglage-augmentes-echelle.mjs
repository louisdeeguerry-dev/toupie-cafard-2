// 16/12 : la « force » k d'une augmente (partagé par reglage-augmentes.mjs et appliquer-reglage-augmentes.mjs)
const PLUS = ['cafards', 'pvInfliges', 'revanche'], MOINS = ['prix', 'pvRecus', 'mult'];
const FIGES = ['seuil', 'perte', 'chance', 'quoi', 'manches', 'charges', 'esquive', 'sursis'];
export function echelle(fx, k, cle = '') { // applique la force k à un fx
  if (Array.isArray(fx) || typeof fx === 'boolean' || typeof fx === 'string') return fx;
  if (typeof fx === 'number') {
    if (FIGES.includes(cle)) return fx;
    if (PLUS.includes(cle)) return fx > 1 ? Math.min(cle === 'cafards' ? 2.5 : 1.6, 1 + (fx - 1) * k) : fx; // 16/12 nuit (Louis) : plafonné (le réglage auto avait mis Tout ou rien à ×9, Vengeance à ×13)
    if (MOINS.includes(cle)) return fx < 1 ? Math.max(0.05, 1 - (1 - fx) * k) : fx;
    if (cle === 'plafond') return Math.max(50, fx / k); // plafond de dégâts : jamais sous 50 PV
    if (cle === 'polissage') return Math.min(1, fx * k);
    if (cle === 'double') return Math.min(1, fx / k); // Jumelle : part des malus de l'Engrenage double (moins = plus fort)
    return fx > 0 ? fx * k : fx; // bonus × k ; malus inchangés
  }
  return Object.fromEntries(Object.entries(fx).map(([c, v]) => [c, echelle(v, k, c)]));
}
