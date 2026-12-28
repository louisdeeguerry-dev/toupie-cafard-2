// 29/12/2026 (Louis, 27/12) : récompenses de fin de mois selon le rang classé.
// « à la fin du mois de décembre et à la fin du mois de janvier, les gens gagnent des récompenses en fonction de leur rang final »,
// « Carton, 30 écrous, bois 50, bronze 70, argent 1 boîte, Or, 2 boîtes. Platine, 3 boîtes. Diamant, 450 écrous. Et maître de la
// toupie, 600 écrous. » Onglet « Récompenses » à côté du rang (src/ui.js).
//
// Remise : à la première ouverture du jeu après la fin du mois (dernier jour, 23 h 59, heure de Paris), selon le rang à la FIN du
// mois, une seule fois par mois et par compte (save.recompensesMois = { 'AAAA-MM': nom du rang ou '' si pas classé }), compte
// connecté et synchronisé seulement, avec au moins une partie classée. Pas de rattrapage : chaque mois se réclame seulement
// jusqu'à la fin du mois suivant.
// D'où viennent les points de fin de mois :
// - décembre (aucune fin de saison au serveur ce soir-là) : les points du serveur ne bougent que par les parties classées.
//   1. Jeu ouvert à minuit : les points connus à cet instant sont notés sur l'appareil (instantané), partie en cours comprise
//      (son résultat arrive après minuit, il ne compte pas).
//   2. Sinon : les points lus au serveur (classe_ladder) AVANT que le joueur puisse rejouer une classée ici (la recherche attend).
//   Au plus tard jusqu'au 31 janvier 23 h 59 : après, la baisse de moitié rendrait le chiffre faux.
// - janvier : le serveur divise les points par deux au même moment (docs/supabase/concours.sql, concours_clore) mais garde le
//   classement d'avant la baisse ; il faut une petite fonction pour lire SA ligne (SQL à part, pas installé). Tant qu'elle
//   n'existe pas, ou que le mois n'est pas fermé au serveur, rien n'est donné : réessayé plus tard.
// Deux appareils : la sauvegarde gardée reçoit le mois récompensé par l'autre (fusionRecompensesMois, src/comptes.js), une seule fois.
// Journal des boîtes (src/origines.js) : source « rang_mois », distincte des boîtes de rang (« rang »).
// Tout couper (ni onglet, ni remise) : globalThis.__SANS_RECOMPENSES_RANG = true
import { RANGS, rangDe } from './progression.js';
import * as origines from './origines.js';
// (pas d'import de concours.js : comptes.js importe ce fichier, et concours.js → classe.js → comptes.js ferait une boucle au chargement.
// Même calcul que concours.js debutMoisParis, vérifié égal dans tests/recompenses-rang.mjs.)
const PARIS = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' });
const enParis = t => { const o = {}; for (const x of PARIS.formatToParts(t)) if (x.type !== 'literal') o[x.type] = +x.value; return o; };
export function debutMoisParis(a, m) { // le 1er du mois m (0 à 11, peut déborder) de l'année a à 0 h, heure de Paris
  const y = a + Math.floor(m / 12), mm = ((m % 12) + 12) % 12;
  for (const h of [1, 2]) { const t = Date.UTC(y, mm, 1, -h), p = enParis(t); if (p.year === y && p.month === mm + 1 && p.day === 1 && p.hour === 0) return t; }
  return Date.UTC(y, mm, 1, -1);
}

export const recompensesActives = () => !globalThis.__SANS_RECOMPENSES_RANG;

// Récompense par rang (noms de progression.js RANGS) : écrous ou boîtes mystère
export const RECOMPENSES = {
  'Carton': { ecrous: 30 },
  'Bois': { ecrous: 50 },
  'Bronze': { ecrous: 70 },
  'Argent': { boites: 1 },
  'Or': { boites: 2 },
  'Platine': { boites: 3 },
  'Diamant': { ecrous: 450 },
  'Maître de la Toupie': { ecrous: 600 },
};
export const texteRecompense = r => (r?.boites ? `${r.boites} ${r.boites > 1 ? 'boîtes mystère' : 'boîte mystère'}` : `${r?.ecrous || 0} écrous`);
export const iconeRecompense = r => (r?.boites ? '🎁' : '🔩');

// Mois récompensés. fin : premier instant qui ne compte plus (le 1er du mois suivant à 0 h, Paris) ; jusqua : fin du réclamer.
// source : 'instant' (instantané ou classe_ladder, décembre) ou 'serveur' (classement gardé par le serveur, janvier).
export const MOIS_RECOMPENSES = [
  { id: '2026-12', nom: 'décembre', jour: 31, fin: debutMoisParis(2027, 0), jusqua: debutMoisParis(2027, 1), source: 'instant' },
  { id: '2027-01', nom: 'janvier', jour: 31, fin: debutMoisParis(2027, 1), jusqua: debutMoisParis(2027, 2), source: 'serveur' },
];
export const moisAReclamer = (maintenant = Date.now()) => MOIS_RECOMPENSES.find(m => maintenant >= m.fin && maintenant < m.jusqua) || null;
export const prochainMois = (maintenant = Date.now()) => MOIS_RECOMPENSES.find(m => maintenant < m.fin) || null;
const recus = save => (save?.recompensesMois && typeof save.recompensesMois === 'object' && !Array.isArray(save.recompensesMois) ? save.recompensesMois : {});
export const dejaTraite = (save, id) => Object.prototype.hasOwnProperty.call(recus(save), id);

// Donne la récompense du mois (une seule fois). rang : nom du rang, ou null si pas classé (rien donné, mois noté pour ne plus redemander).
// noter = false : copie fusionnée (src/comptes.js) : le journal la rapproche lui-même (source « fusion »), comme fusionBoitesRang
export function donner(save, id, rang, noter = true) {
  if (!save || dejaTraite(save, id)) return null;
  const r = rang && RECOMPENSES[rang] ? RECOMPENSES[rang] : null;
  save.recompensesMois = { ...recus(save), [id]: r ? rang : '' };
  if (!r) return null;
  if (r.ecrous) { save.ecrous = (save.ecrous || 0) + r.ecrous; if (noter) origines.gainEcrous(save, 'rang_mois', r.ecrous, { mois: id, rang }); }
  if (r.boites) { save.boites = (save.boites || 0) + r.boites; if (noter) origines.gainBoites(save, 'rang_mois', r.boites, { mois: id, rang }); }
  return { mois: id, rang, ...r };
}
// Deux copies de la sauvegarde (src/comptes.js, comme fusionBoitesRang) : d reçoit les mois récompensés dans o et pas dans d,
// avec leur récompense. true si d a changé. Jamais deux fois le même mois.
export function fusionRecompensesMois(d, o) {
  if (!d || typeof d !== 'object' || !o || typeof o !== 'object') return false;
  let change = false;
  for (const [id, rang] of Object.entries(recus(o))) {
    if (!MOIS_RECOMPENSES.some(m => m.id === id) || dejaTraite(d, id) || typeof rang !== 'string' || (rang && !RECOMPENSES[rang])) continue;
    donner(d, id, rang || null, false); change = true;
  }
  return change;
}

// ---------------------------------------------------------------- Instantané de minuit (jeu ouvert pendant la fin du mois)
const CLE_INSTANT = 'tc2-recompense-instant';
const lireJ = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const ecrireJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage bloqué */ } };
// Note les points connus à la fin du mois sur cet appareil ; jamais écrasé ensuite (le premier instantané du mois compte)
export function noterInstant(uid, id, points) {
  if (!uid || !Number.isFinite(points)) return false;
  const cle = CLE_INSTANT + ':' + uid, m = lireJ(cle);
  if (m?.mois === id) return false;
  ecrireJ(cle, { mois: id, points });
  return true;
}
export const lireInstant = (uid, id) => { const m = uid ? lireJ(CLE_INSTANT + ':' + uid) : null; return m?.mois === id && Number.isFinite(m.points) ? m.points : null; };
// Minuteur jusqu'à la prochaine fin de mois (onglet resté ouvert) : appelle quoi() à l'heure. Rend une fonction d'arrêt.
export function programmerFin(quoi, maintenant = Date.now) {
  let t = null;
  const armer = () => {
    const m = prochainMois(maintenant()); if (!m) return;
    const d = m.fin - maintenant();
    t = setTimeout(() => { if (maintenant() >= m.fin) { quoi(m); armer(); } else armer(); }, Math.min(Math.max(d, 0), 6 * 3600000)); // réarmé toutes les 6 h au plus (veille, horloge changée)
  };
  armer();
  return () => clearTimeout(t);
}

// ---------------------------------------------------------------- Points de fin de mois
// Rend { points } (classé), { points: null } (pas classé : aucune partie classée), ou null (pas encore possible : réessayer).
// lire : { ladder() → classe_ladder, mois(id) → recompense_rang_mois (janvier) }
// Rien ne coupe un appel au serveur qui ne répond pas : limite ici, pour que la vérification se termine toujours (réessayée plus tard)
export const DELAI_SERVEUR = 15000;
const avecDelai = (p, ms = globalThis.__DELAI_RECOMPENSE_RANG || DELAI_SERVEUR) => { let t; return Promise.race([p, new Promise((_, ko) => { t = setTimeout(() => ko(Object.assign(new Error('delai'), { code: 'delai' })), ms); })]).finally(() => clearTimeout(t)); };
// Avant une partie classée, si la vérification n'a pas abouti : points connus à cet instant notés pour le mois à réclamer (jamais
// par-dessus ceux de minuit, ni pour un mois déjà traité ; janvier : le serveur fait foi, rien à noter)
export function noterAvantPartie(save, uid, points, maintenant = Date.now()) {
  const m = recompensesActives() && moisAReclamer(maintenant);
  if (!m || m.source !== 'instant' || dejaTraite(save, m.id)) return false;
  return noterInstant(uid, m.id, points);
}
export async function pointsFinDeMois(m, uid, lire) {
  if (m.source === 'instant') {
    const r = await avecDelai(lire.ladder()); // erreur réseau : levée, réessayé plus tard
    const moi = r?.moi || (Array.isArray(r?.top) ? r.top.find(x => x.moi) : null);
    if (!moi || !Number.isFinite(moi.points)) return { points: null }; // aucune partie classée (classe_ladder : parties > 0)
    const inst = lireInstant(uid, m.id);
    return { points: inst ?? moi.points };
  }
  let r;
  try { r = await avecDelai(lire.mois(m.id)); } catch (e) { if (/recompense_rang_mois|PGRST202|404|not find|does not exist|fonction_inconnue/i.test(`${e?.code || ''} ${e?.message || ''} ${e?.detail || ''}`)) return null; throw e; } // fonction pas encore installée : on attend
  if (!r || r.clos !== true) return null; // fin pas encore fermée au serveur
  return { points: Number.isFinite(r.points) ? r.points : null };
}

// Vérifie et donne la récompense du mois écoulé. Rend { donne } / { aucun } / null (rien à faire ou réessayer plus tard).
// Une seule vérification à la fois ; la recherche d'une classée l'attend (enCours()).
let promesse = null;
export const enCours = () => promesse;
export function verifierRecompense({ save, uid, permis = true, lire, sauver, maintenant = Date.now() }) {
  if (!recompensesActives() || !save || !uid || !permis) return Promise.resolve(null);
  const m = moisAReclamer(maintenant);
  if (!m || dejaTraite(save, m.id)) return Promise.resolve(null);
  if (promesse) return promesse;
  promesse = (async () => {
    try {
      const p = await pointsFinDeMois(m, uid, lire);
      if (!p || dejaTraite(save, m.id)) return null;
      const rang = p.points == null ? null : rangDe(p.points)?.nom || null;
      const d = donner(save, m.id, rang);
      sauver?.(save);
      return d ? { donne: d, mois: m } : { aucun: true, mois: m };
    } catch { return null; } finally { promesse = null; }
  })();
  return promesse;
}

// ---------------------------------------------------------------- Écran (src/ui.js zone du rang, src/main.js remise)
// Chaque texte dans son propre élément : l'anglais (src/data/i18n-en.js) traduit nœud par nœud, nombres remplacés par {n}.
const MOIS_EN_COURS = (maintenant = Date.now()) => prochainMois(maintenant) || moisAReclamer(maintenant);
// Bouton de la zone du rang : « 🎁 Récompenses du 31 décembre ▸ » ; rien après le dernier mois récompensé
export function boutonRecompensesHtml(maintenant = Date.now()) {
  const m = recompensesActives() && MOIS_EN_COURS(maintenant); if (!m) return '';
  return `<button class="zr-recompenses" type="button" data-recompenses><span>🎁</span> <span>Récompenses</span> <span>▸</span></button>`;
}
// Fenêtre : les 8 rangs et leur récompense, le rang du joueur mis en avant, la date de fin du mois
export function ouvrirRecompenses({ points = null, save = null, maintenant = Date.now() } = {}) {
  document.getElementById('recompensesVoile')?.remove();
  const m = MOIS_EN_COURS(maintenant); if (!m) return null;
  const actuel = Number.isFinite(points) ? rangDe(points) : null, fini = maintenant >= m.fin, recu = save && dejaTraite(save, m.id) ? recus(save)[m.id] : null;
  const v = document.createElement('div');
  v.className = 'voile'; v.id = 'recompensesVoile'; v.style.zIndex = 41;
  v.innerHTML = `<div class="panneau tableau-rangs recompenses-rang" role="dialog" aria-modal="true" aria-labelledby="recompensesTitre" style="width:min(440px,100%)">
    <h2 id="recompensesTitre">🎁 Récompenses de fin de mois</h2>
    <p class="rr-date"><b>${fini ? 'Mois terminé' : 'Fin du mois'}</b> <span>·</span> <b>${m.jour} ${m.nom} à 23 h 59</b> <span>(heure de Paris)</span></p>
    <p class="petit"><span>Ton rang à la fin du mois donne une récompense, une seule fois par compte, à ta prochaine visite.</span> <span>Il faut avoir joué au moins une partie classée.</span></p>
    <table>${RANGS.map(r => { const x = RECOMPENSES[r.nom]; return `<tr class="${r === actuel ? 'actuel' : ''}"><td>${r.icone} <b>${r.nom}</b></td><td>${iconeRecompense(x)} <span>${texteRecompense(x)}</span></td><td>${r === actuel ? '<span class="rr-toi">◀ toi</span>' : ''}</td></tr>`; }).join('')}</table>
    <p class="petit rr-etat">${recu ? `<span>✅ Récompense de ${m.nom} reçue</span>` : recu === '' ? `<span>Pas classé à la fin de ${m.nom}</span>` : actuel ? `<span>Ton rang :</span> <b>${actuel.icone} <span>${actuel.nom}</span></b>` : '<span>Joue une partie classée en ligne pour obtenir un rang.</span>'}</p>
    <div class="actions" style="margin-top:12px"><button class="btn" id="recompensesOk" type="button">Fermer</button></div></div><button class="croix-accueil" type="button" aria-label="Fermer" title="Fermer">✕</button>`;
  document.body.appendChild(v);
  v.querySelector('#recompensesOk').onclick = v.querySelector('.croix-accueil').onclick = () => v.remove();
  v.onclick = e => { if (e.target === v) v.remove(); };
  return v;
}
// Message de la remise (une fois) : vraie fenêtre, fermée par le joueur
export function fenetreRemise(d, m, quandFerme) {
  document.getElementById('remiseRangVoile')?.remove();
  const g = RANGS.find(r => r.nom === d.rang);
  const v = document.createElement('div'); v.id = 'remiseRangVoile'; v.className = 'voile'; v.style.zIndex = 45;
  v.innerHTML = `<div class="panneau remise-rang" role="dialog" aria-modal="true" aria-labelledby="remiseRangTitre" style="width:min(420px,100%);text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px">
    <h2 id="remiseRangTitre" style="margin:0">🏆 <span>Fin de ${m.nom}</span></h2>
    <p style="margin:0;font-size:1.1em"><span>Tu as fini</span> <b>${g?.icone || ''} <span>${d.rang}</span></b></p>
    <p class="rr-gain" style="margin:0;font-size:1.4em;font-weight:900;color:#ffd34d">${iconeRecompense(d)} <span>${texteRecompense(d)}</span></p>
    <p class="petit" style="margin:0">${d.boites ? 'À ouvrir dans la boutique' : 'Ajoutés à tes écrous'}</p>
    <button class="btn large" id="remiseRangOk" type="button" style="min-height:44px;min-width:160px">Super !</button></div>`;
  document.body.appendChild(v);
  v.querySelector('#remiseRangOk').onclick = () => { v.remove(); quandFerme?.(); };
  return v;
}
export { RANGS };
