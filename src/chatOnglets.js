// 30/12 (Louis : « le chat général, et après un chat par personne à qui on a envoyé un message privé […] on met une petite croix. Dès qu'on renvoie un
// message, ça recrée un chat. Un petit truc en transparence, ou même en partie on peut parler ») : onglets et place de la fenêtre de chat.
// Le chat lui-même (serveur, messages, règles, signalements) reste dans src/communaute.js : même composant dans la page et dans la fenêtre.
// Ancien affichage (chat dans la page Communauté seulement) : globalThis.__CHAT_AVANT_30_12 = true
export const CHAT_AVANT = !!globalThis.__CHAT_AVANT_30_12;

// ---- Conversations fermées par la croix : retenues sur l'appareil, par compte et par ami. Rien n'est effacé sur le serveur, ni pour l'ami.
// { i, h } : numéro et heure (serveur) du dernier message au moment de la fermeture ; n : non lus à ce moment (0, sauf réseau coupé).
const CLE = 'tc2-chat-fermes'; let secours = {};
const tout = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return secours; } };
export const marque = (uid, ami) => tout()[uid]?.[ami.toLowerCase()] || null;
export function fermerConversation(uid, ami, m) {
  const x = tout(); (x[uid] ||= {})[ami.toLowerCase()] = m; secours = x;
  try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { /* cette fois seulement */ }
}
export const apresFermeture = (m, f) => !f || (f.i ? m.i > f.i : m.h > f.h); // message à montrer ?
export const ongletVisible = (c, f) => !!c.h && (!f || c.h > f.h || (c.n || 0) > (f.n || 0)); // un message plus récent que la fermeture ramène l'onglet

// ---- Place à l'écran : jamais sur un bouton. On garde la place préférée si elle est libre, sinon la place libre la plus proche.
const vu = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth ? r : null; };
export function obstacles(chat) { // boutons réellement touchables (ceux qu'un voile recouvre ne comptent pas)
  const R = [];
  for (const e of document.querySelectorAll('button, a[href], input, select, textarea, .offre, [role="button"]')) {
    if (chat.some(c => c.contains(e))) continue; const r = vu(e); if (!r) continue;
    const x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 2), y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 2), dessus = document.elementsFromPoint(x, y).find(o => !chat.some(c => c.contains(o)));
    if (dessus && (e === dessus || e.contains(dessus))) R.push(r);
  }
  return R;
}
const touche = (x, y, w, h, R) => R.some(r => x < r.right + 4 && x + w > r.left - 4 && y < r.bottom + 4 && y + h > r.top - 4);
export function placeLibre(tailles, pref, R) { // tailles : de la meilleure à la plus petite
  for (const [w, h] of tailles) {
    let mieux = null, d0 = Infinity; const xm = innerWidth - w - 6, ym = innerHeight - h - 6;
    const px = Math.max(6, Math.min(pref.x, xm)), py = Math.min(pref.y, ym); if (py >= 6 && !touche(px, py, w, h, R)) return { x: px, y: py, w, h };
    for (let y = 6; y <= ym; y += 6) for (let x = 6; x <= xm; x += 6) { const d = Math.hypot(x - pref.x, y - pref.y); if (d < d0 && !touche(x, y, w, h, R)) { d0 = d; mieux = { x, y, w, h }; } }
    if (mieux) return mieux;
  }
  return null;
}
