// Relevé anonyme des vraies parties (28/12) : une ligne par partie finie, envoyée en même temps que compterPartie (src/compteur.js),
// sur toupieroyale.fr seulement. But : équilibrer sur les vraies parties (achats, argent par manche, place finale).
// Aucun identifiant (joueur, compte, appareil), aucun pseudo, aucune heure : le serveur ne garde que le jour.
// Un envoi raté ne bloque rien. Interrupteur : globalThis.__SANS_RELEVE_PARTIES = true (plus rien n'est noté ni envoyé).
import { SUPABASE_URL, SUPABASE_CLE_PUBLIQUE } from './comptes-config.js';

export const SOURCES = ['cafards', 'duel', 'revenu', 'interets', 'augmentes'];
const MAX_ACHATS = 200, MAX_MANCHES = 100; // le jeu n'a pas de dernière manche : une partie d'essai a duré 60 manches
const actif = () => !globalThis.__SANS_RELEVE_PARTIES;
const envoiPermis = () => ['toupieroyale.fr', 'www.toupieroyale.fr'].includes(globalThis.location?.hostname); // ni aperçu, ni local, ni tests
// Le serveur refuse une fiche de plus de 16 Ko, mesurée après sa réécriture par PostgreSQL (une espace après chaque « , » et « : »).
// Une partie de 60 manches en fait environ 4 ; au-delà, la fiche est abandonnée sans erreur.
export const TAILLE_MAX = 16384;
export function tailleServeur(ligne) { const t = JSON.stringify(ligne); return new TextEncoder().encode(t).length + (t.match(/[,:]/g) || []).length; }
const entier = x => Math.max(0, Math.round(Number(x) || 0));

// Noté au fil de la partie, dans partie.releve (copié avec la partie : un retour en partie le garde)
function releve(partie) { return (partie.releve ||= { argent: {}, achats: [] }); }
export function noterArgent(partie, source, x) {
  if (!actif() || !partie?.active || partie.tuto || !SOURCES.includes(source) || !(x > 0)) return;
  const m = String(Math.min(entier(partie.manche) + 1, MAX_MANCHES)), a = releve(partie).argent;
  a[m] ||= {}; a[m][source] = (a[m][source] || 0) + entier(x);
}
export function noterAchat(partie, stat, points, prix) {
  if (!actif() || !partie?.active || partie.tuto) return;
  const r = releve(partie); if (r.achats.length >= MAX_ACHATS) return;
  r.achats.push({ stat: String(stat).slice(0, 30), points: Math.round((Number(points) || 0) * 100) / 100, prix: entier(prix), manche: Math.min(entier(partie.manche) + 1, MAX_MANCHES) });
}

// La ligne envoyée (exportée pour les essais) : rien d'autre que ce qui est écrit ici
export function ligneReleve(partie, { place, mode, version }) {
  const r = partie.releve || { argent: {}, achats: [] }, moi = partie.moi || {};
  const joueurs = partie.joueurs || [], humains = joueurs.filter(j => !j.bot).length;
  return {
    version: String(version || 'inconnue').slice(0, 40),
    mode: String(mode || 'normale').slice(0, 20),
    joueurs: joueurs.length, vrais_joueurs: humains, contre_bots: humains <= 1,
    place: entier(place), manche_fin: Math.min(entier(partie.manche) + 1, MAX_MANCHES),
    argent: Object.entries(r.argent).map(([m, s]) => ({ manche: Number(m), ...s })),
    achats: r.achats,
    bannies: (partie.bannies || []).map(s => String(s).slice(0, 30)).slice(0, 30),
    pieces: Object.entries(moi.equipe || {}).map(([emplacement, id]) => ({ emplacement: String(emplacement).slice(0, 20), id: String(id).slice(0, 40), niveau: entier(moi.nivPieces?.[id] || 1) })).slice(0, 12),
  };
}

export function envoyerReleve(partie, infos) {
  if (!actif() || partie?.tuto) return false;
  let ligne; try { ligne = ligneReleve(partie, infos); } catch { return false; }
  if (tailleServeur(ligne) > TAILLE_MAX) return false; // trop grosse : abandonnée, le jeu continue
  if (!envoiPermis()) return false;
  try {
    fetch(`${SUPABASE_URL}/rest/v1/rpc/releve_ajouter`, {
      method: 'POST', keepalive: true,
      headers: { apikey: SUPABASE_CLE_PUBLIQUE, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_ligne: ligne }),
    }).catch(() => {});
  } catch { /* le jeu continue */ }
  return true;
}
