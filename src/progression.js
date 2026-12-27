// Progression hors partie : monnaie, expérience (niveau de joueur), rang (parties classées), boîtes mystère.
// À la fin de chaque partie on gagne selon sa place ; en partie classée, le rang monte ou descend.

// 26/12 (Louis, étape 5) : un 3e mode à part « Contre des bots » (la partie d'avant, sans file ni réseau) ; normale et classée = de vrais joueurs.
// Récompenses, missions et succès : ceux de la partie normale ; jamais de points de rang. Ancien accueil : globalThis.__MODE_BOTS_AVANT.
import * as origines from './origines.js'; // 27/12 : journal de progression (origine des écrous et des boîtes)
export const MODE_BOTS_AVANT = !!globalThis.__MODE_BOTS_AVANT;
export const MODES = {
  normale: { nom: 'Partie normale', icone: '🎮', desc: 'En ligne, pour le plaisir : pas de rang en jeu.' }, // 26/12 : de vrais joueurs (étape 4)
  classee: { nom: 'Partie classée', icone: '🏆', desc: 'Ta place fait monter ou descendre ton rang.' },
  ...(MODE_BOTS_AVANT ? {} : { bots: { nom: 'Contre des bots', icone: '🤖', desc: 'Entraînement contre des bots, sans attente.' } }),
};
export const modeJeu = m => (MODES[m] ? m : 'normale'); // sauvegarde ancienne ou interrupteur remis : mode inconnu = partie normale

export const MONNAIE = { nom: 'Écrous', icone: '🔩' };
export const PRIX_BOITE = 100;

// Gains selon la place (1re → 8e)
// 30/11 (Louis) : 80 🔩 au MAXIMUM en fin de partie (le jeu vise l'achat de boîtes : progression gratuite lente)
// 26/12 (Louis : « les récompenses, faut qu'elles soient jaugées par rapport à l'effort fourni ») : 50 🔩 au plus.
// Un seul interrupteur pour tous les montants du 26/12 (fin de partie, succès, missions du jour ; le tutoriel garde ses 3 boîtes, Louis 26/12) :
export const RECOMPENSES_AVANT = !!globalThis.__RECOMPENSES_AVANT_26_12;
const ECROUS = RECOMPENSES_AVANT ? [80, 60, 45, 35, 25, 20, 15, 10] : [50, 40, 30, 20, 15, 10, 8, 5];
const XP = [200, 170, 150, 130, 100, 90, 80, 70];
const POINTS_RANG = [40, 30, 20, 10, -10, -20, -30, -40];

export const RANGS = [
  { nom: 'Carton', icone: '📦', min: 0 },
  { nom: 'Bois', icone: '🪵', min: 100 },
  { nom: 'Bronze', icone: '🥉', min: 250 },
  { nom: 'Argent', icone: '🥈', min: 450 },
  { nom: 'Or', icone: '🥇', min: 700 },
  { nom: 'Platine', icone: '💠', min: 1000 },
  { nom: 'Diamant', icone: '💎', min: 1400 },
  { nom: 'Maître de la Toupie', icone: '👑', min: 1900 },
];
export const rangDe = points => [...RANGS].reverse().find(r => points >= r.min);
// 27/12 (Louis : rang et statistiques quand on choisit « Classée ») : chaque résultat classé du serveur compté UNE fois par match
// (save.classeStats : parties, victoires = 1re place comme recompenser(), somme des places, derniers matchs comptés).
// Match annulé, contesté ou non compté : rien. Le serveur ne garde ni victoires ni places passées : le comptage part de zéro.
export function compterClassee(save, d) {
  const place = Math.round(Number(d?.rang));
  if (!d || d.etat !== 'fini' || d.compte === false || d.match == null || !(place >= 1 && place <= 8)) return false;
  const c = save.classeStats = { parties: 0, victoires: 0, sommePlaces: 0, ...(save.classeStats && typeof save.classeStats === 'object' ? save.classeStats : {}) };
  if (!Array.isArray(c.matchs)) c.matchs = [];
  const id = String(d.match); if (c.matchs.includes(id)) return false;
  c.matchs = [...c.matchs, id].slice(-50);
  c.parties = (+c.parties || 0) + 1; c.victoires = (+c.victoires || 0) + (place === 1 ? 1 : 0); c.sommePlaces = (+c.sommePlaces || 0) + place;
  return true;
}
// pourcentages arrondis (victoires + défaites = 100) et place moyenne à 0,1 près ; null tant qu'aucune partie n'est comptée (jamais « 0 % »)
const pct = (a, n) => Math.round((100 * a) / n);
export function statsClassee(save) {
  const c = save?.classeStats || {}, n = Math.max(0, Math.floor(+c.parties || 0));
  if (!n) return null;
  const v = Math.min(n, Math.max(0, +c.victoires || 0));
  return { parties: n, victoires: pct(v, n), defaites: 100 - pct(v, n), place: Math.round((10 * (+c.sommePlaces || 0)) / n) / 10 };
}
// 25/12 (Louis) : classé en ligne : une boîte mystère par rang atteint (Bois à Maître : 7 au plus), une seule fois par rang,
// d'après le meilleur total du serveur (classe_rang.meilleur, qui ne redescend jamais). save.boitesRang = noms des rangs déjà
// récompensés ; deux sauvegardes se fusionnent (union) : jamais deux fois la même boîte. Interrupteur : __BOITES_RANG_AVANT.
export const BOITES_RANG = !globalThis.__BOITES_RANG_AVANT;
export function boitesDeRang(save, meilleur) {
  if (!BOITES_RANG || !Number.isFinite(meilleur)) return [];
  if (!Array.isArray(save.boitesRang)) save.boitesRang = [];
  const nouveaux = RANGS.filter((r, i) => i > 0 && meilleur >= r.min && !save.boitesRang.includes(r.nom));
  for (const r of nouveaux) { save.boitesRang.push(r.nom); save.boites++; origines.gainBoites(save, 'rang', 1, { rang: r.nom }); }
  return nouveaux;
}
// 25/12 soir : la copie GARDÉE reçoit la boîte d'un rang qu'elle n'avait pas (sinon, en gardant l'autre appareil, le rang est noté mais la boîte perdue).
// Une seule boîte par rang dans la sauvegarde gardée. Interrupteur : __FUSION_RANG_SANS_BOITE (avant : le rang seul, sans la boîte).
export function fusionBoitesRang(d, o) { // ajoute à d les rangs récompensés dans o (et leur boîte) ; true si d a changé
  if (!d || typeof d !== 'object' || !Array.isArray(o?.boitesRang)) return false;
  if (!Array.isArray(d.boitesRang)) d.boitesRang = [];
  let change = false;
  for (const n of o.boitesRang) if (typeof n === 'string' && !d.boitesRang.includes(n)) { d.boitesRang.push(n); if (!globalThis.__FUSION_RANG_SANS_BOITE) d.boites = (d.boites || 0) + 1; change = true; }
  return change;
}
export const xpPourNiveau = n => 2 * (300 + 100 * (n - 1)); // ×2 le 30/11 : une boîte par niveau, deux fois moins souvent

// Calcule et applique les récompenses ; renvoie le détail pour l'écran de fin
export function recompenser(save, place, mode) {
  const i = Math.max(0, Math.min(7, place - 1));
  const r = { ecrous: ECROUS[i], xp: XP[i], boites: 0, /* plus de boîte pour la 1re place (30/11) */ niveaux: 0, points: 0, rangAvant: rangDe(save.rangPoints), rangApres: null };
  save.ecrous += r.ecrous;
  save.xp += r.xp;
  while (save.xp >= xpPourNiveau(save.niveau)) { // chaque niveau de joueur offre une boîte mystère
    save.xp -= xpPourNiveau(save.niveau);
    save.niveau++;
    r.niveaux++;
    r.boites++;
  }
  save.boites += r.boites;
  origines.gainEcrous(save, 'partie', r.ecrous, { place, mode: mode || 'normale' });
  if (r.boites) origines.gainBoites(save, 'niveau', r.boites, { niveau: save.niveau });
  if (mode === 'classee') {
    r.points = POINTS_RANG[i];
    save.rangPoints = Math.max(0, save.rangPoints + r.points);
    save.meilleurRang = Math.max(save.meilleurRang || 0, save.rangPoints);
  }
  r.rangApres = rangDe(save.rangPoints);
  save.parties++;
  if (place === 1) save.victoires++;
  save.meilleure = save.meilleure ? Math.min(save.meilleure, place) : place;
  return r;
}

// Boutique : un produit = N boîtes mystère pour un prix (petit paquet 1 pour 100, gros carton 5 pour 450)
export function acheterProduit(save, { pieces, prix }) {
  if (save.ecrous < prix) return false;
  save.ecrous -= prix;
  save.boites += pieces;
  origines.achat(save, 'boutique', prix, pieces);
  return true;
}
export function acheterBoite(save) {
  if (save.ecrous < PRIX_BOITE) return false;
  save.ecrous -= PRIX_BOITE;
  save.boites++;
  origines.achat(save, 'boutique', PRIX_BOITE, 1);
  return true;
}
