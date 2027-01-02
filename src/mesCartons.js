// 2/01 (Louis : « on devrait toujours avoir un petit truc avec le nombre de cartons à ouvrir, et pas qu'on doive le chercher en bas de la
// boutique ») : bouton « 📦 Mes cartons » à l'accueil, stock à ouvrir en haut de la boutique, cartons en écrous et en euros séparés.
// Rien n'est recopié : le bloc #bmStock est déplacé tel quel, l'ouverture, l'achat et le paiement sont ceux de src/main.js.
// Avant : globalThis.__MES_CARTONS_AVANT_02_01 = true. Essai : outils/mes-cartons-ecran.mjs.
import { premierePlace, bulle } from './communaute.js';
export const MES_CARTONS = !globalThis.__MES_CARTONS_AVANT_02_01;
const $ = id => document.getElementById(id);

// La boutique : à faire avant que l'atelier remplisse les textes (les id restent les mêmes)
if (MES_CARTONS && $('bmStock') && $('produitsMeta')) {
  document.documentElement.classList.add('mes-cartons');
  const P = $('produitsMeta'), titre = (id, x) => { const h = document.createElement('h3'); h.className = 'bm-rangee'; h.id = id; h.textContent = x; return h; };
  document.querySelector('#boutiqueMeta .bm-tete').after($('bmStock'));
  P.before(titre('rangeeEcrous', '🔩 Cartons en écrous'));
  const E = document.createElement('div'); E.id = 'cartonsEuros'; E.className = 'cache';
  const rang = P.cloneNode(true); rang.id = 'produitsEuros'; // mêmes cartes, mêmes contenus : seul le prix change
  for (const c of rang.querySelectorAll('[data-produit]')) { c.querySelector('.cp-euros').remove(); const p = c.querySelector('.cp-prix'); p.removeAttribute('id'); p.dataset.prixEuros = c.dataset.produit; }
  E.append(titre('rangeeEuros', '💶 Cartons en euros'), rang); P.after(E);
}

// Accueil. ouvrir() : ouvre les cartons ; aller() : la boutique, rangée en écrous
let quoi = null;
export function brancherMesCartons(q) {
  const menu = document.querySelector('#menu .menu-centre'); if (!MES_CARTONS || !menu) return; quoi = q;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'mesCartons'; b.className = 'btn second'; b.title = 'Ouvrir mes cartons';
  b.innerHTML = '<span>📦</span> <span class="lib">Mes cartons</span><b class="badge cache" translate="no"></b>'; $('compteInvite').before(b);
  b.addEventListener('click', () => { if (quoi.libre() && !globalThis.__tutoActif?.()) (quoi.nombre() > 0 ? quoi.ouvrir : quoi.aller)(); });
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(placer); for (const e of [b, menu.parentElement, menu.querySelector('.dock-accueil'), $('compteInvite'), $('boutonCommunaute'), $('zoneRang'), $('navProfil'), $('barreHaut'), $('discordAccueil'), $('boutonNotes')]) if (e) ro.observe(e); }
  const c = $('boutonCommunaute'); if (c) new MutationObserver(placer).observe(c, { attributes: true, attributeFilter: ['style', 'class'] }); // Communauté change de place : on la suit
  addEventListener('resize', placer); addEventListener('tc2-page', () => majMesCartons(quoi.nombre()));
  majMesCartons(quoi.nombre());
}
export function majMesCartons(n) { // appelé à chaque affichage des écrans (src/ui.js)
  const b = $('mesCartons'); if (!b) return; b.classList.toggle('cache', !!globalThis.__tutoActif?.()); const p = b.querySelector('.badge');
  b.classList.toggle('plein', n > 0); p.textContent = n > 0 ? n : ''; p.classList.toggle('cache', !(n > 0)); placer();
}
// Ordinateur : en haut, après « Communauté ». Téléphone : dans l'étagère du bas, au-dessus des modes (en haut, il couvrirait la toupie).
const LARGE = matchMedia('(min-width: 721px) and (orientation: landscape)');
const placer = () => {
  const b = $('mesCartons'), dock = document.querySelector('#menu .dock-accueil'); if (!b) return;
  const serre = !LARGE.matches && innerHeight < 700 && $('zoneRang')?.getClientRects().length > 0; b.classList.toggle('rond', serre); // très petit téléphone en classé : l'étagère est pleine, un rond à une place libre
  if (!LARGE.matches && !serre && dock && document.documentElement.classList.contains('ui2')) { if (b.parentElement !== dock) { dock.prepend(b); b.style.left = b.style.top = ''; } return; }
  if (b.parentElement === dock) $('compteInvite').before(b);
  const avant = b.style.left + b.style.top; premierePlace(b); if (b.style.left + b.style.top !== avant) bulle();
}; // 💬 reprend sa place à côté de Communauté
