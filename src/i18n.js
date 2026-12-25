// Langue du jeu (13/12, Louis). Le jeu est écrit en français ; dans une autre langue, chaque texte affiché (nœuds de texte,
// title, placeholder) est traduit au vol par un MutationObserver, d'après un dictionnaire « texte français → traduction ».
// Les nombres sont remplacés par {n} pour trouver la clé ; les phrases composées (« A · B », « A → B », « A — B ») sont
// traduites morceau par morceau. En français, rien n'est observé : aucun coût.
const CLE = 'tc2-langue';
export const LANGUES = { fr: 'Français', en: 'English' };
export const langue = (() => {
  try { const l = localStorage.getItem(CLE); if (l && LANGUES[l]) return l; } catch { /* stockage bloqué */ }
  return /^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en';
})();
export function changerLangue(l) { try { localStorage.setItem(CLE, l); } catch { /* rien */ } location.reload(); }

const NUM = /[−+-]?\d+(?:[  \u202f]\d{3})*(?:[.,]\d+)?/g;
let DICO = null;
const cache = new Map();
// Phrases qui contiennent un nom propre (bot, joueur, stat) : traduites par motif
const PATRONS = [
  [/^⚔️ DUEL contre (.+)$/, m => `⚔️ DUEL against ${m[1]}`],
  [/^⚔️ Duel contre (.+)$/, m => `⚔️ Duel against ${m[1]}`],
  [/^✕ Duel contre (.+)$/, m => `✕ Duel against ${m[1]}`],
  [/^contre (.+) · ([−+-]?\d+) PV(?: pour lui)?$/, m => `against ${m[1]} · ${m[2]} HP`],
  [/^⏳ Lancer prêt — en attente de (.+)…$/, m => `⏳ Launch ready — waiting for ${m[1]}…`],
  [/^Bannir (.+) : cette amélioration ne sortira plus de toute la partie \((\d+) seul bannissement par partie\)$/, m => `Ban ${tr(m[1])}: this upgrade won't appear again this game (${m[2]} ban per game)`],
  [/^✈️ Chez (.+?) \((.+)\)$/, m => `✈️ At ${m[1]}'s (${tr(m[2])})`],
  [/^Terrain : (.+) \(celui de (.+)\)$/, m => `Arena: ${tr(m[1])} (${m[2]}'s)`],
];
const SEPARATEURS = [' — ', ' · ', ' → ', '\n', ' : '];
// 25/12 : src/icones.js remplace chaque emoji par une image, ce qui coupe « ⚙️ Paramètres » en une image + « Paramètres ».
// Si le texte seul n'est pas dans le dictionnaire, on cherche la clé qui a le même texte avec un emoji devant ou derrière
// (la traduction garde ce même emoji au même endroit : on le retire aussi).
const BORD = /^(?:\p{Extended_Pictographic}\uFE0F?\s*)+|(?:\s*\p{Extended_Pictographic}\uFE0F?)+$/gu;
let nus = null;
function sansIcone(t) {
  if (!nus) {
    nus = new Map();
    for (const [k, v] of Object.entries(DICO)) {
      const kn = k.replace(BORD, ''); if (kn === k || !kn || nus.has(kn)) continue;
      const debut = k.slice(0, k.indexOf(kn)), fin = k.slice(k.indexOf(kn) + kn.length);
      if (v.startsWith(debut) && v.endsWith(fin)) nus.set(kn, v.slice(debut.length, v.length - fin.length || undefined));
    }
  }
  let r = nus.get(t);
  if (r == null) { const nums = t.match(NUM); if (nums) { const k = nus.get(t.replace(NUM, '{n}')); if (k != null) { let i = 0; r = k.replace(/\{n\}/g, () => nums[i++] ?? ''); } } }
  return r ?? null;
}
function tr(t, prof = 0) {
  if (!DICO || !t) return t;
  if (cache.has(t)) return cache.get(t);
  let r = DICO[t];
  if (r == null) { // nombres → {n}
    const nums = t.match(NUM);
    if (nums) { const k = DICO[t.replace(NUM, '{n}')]; if (k != null) { let i = 0; r = k.replace(/\{n\}/g, () => nums[i++] ?? ''); } }
  }
  if (r == null) r = sansIcone(t); // 25/12 : texte coupé de son emoji par src/icones.js
  if (r == null) for (const [re, f] of PATRONS) { const m = t.match(re); if (m) { r = f(m); break; } }
  if (r == null && prof < 3) for (const sep of SEPARATEURS) { // phrase composée : morceau par morceau
    if (!t.includes(sep)) continue;
    const parts = t.split(sep), trad = parts.map(p => { const s = p.trim(); if (!s) return p; const x = tr(s, prof + 1); return p.replace(s, x); });
    // tous les morceaux doivent être traduits (sinon on garde le français entier : mieux qu'un mélange des deux langues)
    if (trad.every((x, i) => x !== parts[i] || !/[A-Za-zÀ-ÿ]/.test(parts[i]))) { r = trad.join(sep === ' : ' ? ': ' : sep); break; }
  }
  if (r == null) r = t;
  if (cache.size < 5000) cache.set(t, r);
  return r;
}
export const t = s => (DICO ? tr(s) : s);

const posees = new WeakMap(); // nœud → dernier texte traduit posé (pour ignorer nos propres modifications)
function traduireNoeud(n) {
  if (posees.get(n) === n.data) return;
  if (n.parentElement?.closest('[translate="no"]')) return; // 25/12 : pseudos de joueurs (classement) : jamais traduits
  const brut = n.data, s = brut.trim(); if (!s || !/[A-Za-zÀ-ÿ]/.test(s)) return;
  const x = tr(s); if (x === s) return;
  const nouveau = brut.replace(s, x); posees.set(n, nouveau); n.data = nouveau;
}
const ATTRS = ['title', 'placeholder', 'aria-label'];
function traduireElement(e) {
  if (e.closest?.('script, style, textarea')) return;
  for (const a of ATTRS) { const v = e.getAttribute?.(a); if (v && /[A-Za-zÀ-ÿ]/.test(v)) { const x = tr(v.trim()); if (x !== v.trim()) e.setAttribute(a, x); } }
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n; while ((n = w.nextNode())) {
    if (n.nodeType === 3) { if (!n.parentElement?.closest('script, style, textarea')) traduireNoeud(n); }
    else for (const a of ATTRS) { const v = n.getAttribute(a); if (v && /[A-Za-zÀ-ÿ]/.test(v)) { const x = tr(v.trim()); if (x !== v.trim()) n.setAttribute(a, x); } }
  }
}
// 23/12 : une seule fois (appelée aussi par src/comptes.js, avant l'écran de compte, puis par main.js)
let langueDemarree = null;
export function demarrerLangue() { return (langueDemarree ??= demarrerLangueUneFois()); }
async function demarrerLangueUneFois() {
  if (langue === 'fr') return;
  DICO = (await import(`./data/i18n-${langue}.js`)).default;
  document.documentElement.lang = langue;
  traduireElement(document.body);
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'characterData') traduireNoeud(m.target);
      else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v) { const x = tr(v.trim()); if (x !== v.trim()) m.target.setAttribute(m.attributeName, x); } }
      else m.addedNodes.forEach(n => n.nodeType === 3 ? traduireNoeud(n) : n.nodeType === 1 && traduireElement(n));
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
// Sélecteur dans les Réglages
export function brancherSelecteurLangue() {
  const s = document.getElementById('pLangue'); if (!s) return;
  s.innerHTML = Object.entries(LANGUES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  s.value = langue; s.onchange = () => changerLangue(s.value);
}
