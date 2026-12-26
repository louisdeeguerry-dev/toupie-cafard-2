// 26/12 (Louis : « ajouter un bouton pour actualiser aussi la version du jeu et faire une actualisation automatique a la fin de chaque partie »)
// La version = l'empreinte globale ?v= de <script src="src/main.js?v=…"> (outils/versionner.mjs : elle change dès qu'un module change).
// On relit index.html sans cache : empreinte différente → nouvelle version. Ce qui doit être à l'abri avant de recharger : main.js.
export const ACTUALISATION = !globalThis.__SANS_ACTUALISATION;
const CLE_FAIT = 'tc2-actualise-', CLE_MOT = 'tc2-mis-a-jour';
const session = (f, defaut = null) => { try { return f(sessionStorage); } catch { return defaut; } };

export function versionActuelle() {
  const s = document.querySelector('script[type="module"][src*="src/main.js"]');
  try { return new URL(s.src).searchParams.get('v'); } catch { return null; }
}
// Empreinte en ligne ; lève une erreur hors ligne ou si la page est illisible (jamais de page blanche : on ne recharge pas)
export async function versionEnLigne() {
  const u = new URL(location.href); u.hash = ''; u.searchParams.set('actualiser', Date.now());
  const r = await fetch(u, { cache: 'no-store' });
  if (!r.ok) throw new Error('http ' + r.status);
  const m = (await r.text()).match(/<script type="module" src="src\/main\.js\?v=([0-9a-f]+)"/);
  if (!m) throw new Error('illisible');
  return m[1];
}
// Automatique : la nouvelle empreinte, ou null (même version, ou déjà rechargé une fois pour elle : anti-boucle)
export async function nouvelleVersionAuto() {
  const v = versionActuelle(); if (!v) return null;
  const e = await versionEnLigne();
  return e === v || session(s => s.getItem(CLE_FAIT + e)) ? null : e;
}
// Paiement en cours de retour (?achats=1&paiement=…) : pas de rechargement automatique (paiement.js lit d'abord l'adresse)
export const retourDePaiement = () => /[?&](achats|paiement)=/.test(location.search);
export function recharger(empreinte = null) {
  session(s => { if (empreinte) s.setItem(CLE_FAIT + empreinte, '1'); s.setItem(CLE_MOT, '1'); });
  location.reload();
}
// Après le rechargement : « ✨ Jeu mis à jour »
export function motApresMiseAJour(bandeau) {
  if (!session(s => s.getItem(CLE_MOT))) return;
  session(s => s.removeItem(CLE_MOT));
  setTimeout(() => bandeau('✨ Jeu mis à jour', '', 2500), 1200);
}
