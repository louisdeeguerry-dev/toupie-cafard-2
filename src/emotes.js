// Émoticônes en partie (17/12, Louis : « à la manière de Clash Royale, un chat où on ne peut envoyer QUE des émoticônes liées
// à la toupie, sans pouvoir trop les spammer »). Dessins : assets/emotes/src/*.svg (Inkscape), exportés en PNG (outils/emotes).
// Bouton 💬 en bas à gauche → grille de 8 émoticônes. Anti-spam : 2,5 s entre deux envois, et au plus 3 envois sur 12 s
// (sinon le bouton se bloque 8 s). En ligne (salon à plusieurs ou défi à 2) l'émoticône part à tous ; chacun voit une bulle
// « nom + émoticône » qui s'affiche 2,6 s. On ignore aussi un joueur qui en recevrait plus de 4 en 10 s (anti-spam côté réception).
import { $ } from './outils.js';
import { partie, relaisEmote } from './match.js';
import { salon, ecoute } from './multi.js';
import { son } from './audio.js';

// 17/12 soir (Louis : 5 ou 6, ANIMÉES, simples) : les 6 de départ (dessins animés : outils/emotes/dessiner-emotes-animees.mjs). Ancienne liste fixe : globalThis.__EMOTES_V1
export const EMOTES = globalThis.__EMOTES_V1 ? [
  { id: 'gg', nom: 'GG' }, { id: 'haha', nom: 'Haha' }, { id: 'wow', nom: 'Wow' }, { id: 'feu', nom: 'En feu' },
  { id: 'ecrase', nom: 'Écrasé !' }, { id: 'etourdie', nom: 'Étourdie' }, { id: 'grrr', nom: 'Grrr' }, { id: 'ouin', nom: 'Ouin' },
] : [
  { id: 'salut', nom: 'Salut' }, { id: 'haha', nom: 'Haha' }, { id: 'ouin', nom: 'Ouin' }, { id: 'grrr', nom: 'Grrr' }, { id: 'bravo', nom: 'Bravo' }, { id: 'wow', nom: 'Wow' },
];
const ESPACE = 2500, FENETRE = 12000, MAX_FENETRE = 3, BLOCAGE = 8000;
const image = id => globalThis.__EMOTES_V1 ? `assets/emotes/${id}.png` : `assets/emotes/${id}.svg`;
let envois = [], bloqueJusqua = 0;
const recus = new Map();

function autoriseEnvoi(t = performance.now()) {
  envois = envois.filter(x => t - x < FENETRE);
  if (t < bloqueJusqua) return false;
  if (envois.length && t - envois[envois.length - 1] < ESPACE) return false;
  if (envois.length >= MAX_FENETRE) { bloqueJusqua = t + BLOCAGE; return false; }
  return true;
}

export function afficherEmote(nom, id, moi = false) {
  if (!EMOTES.some(e => e.id === id)) return;
  const flux = $('emotesFlux');
  const b = document.createElement('div');
  b.className = 'emote-bulle' + (moi ? ' moi' : '');
  b.innerHTML = `<img src="${image(id)}" alt=""><span></span>`;
  b.querySelector('span').textContent = nom;
  flux.appendChild(b);
  while (flux.children.length > 4) flux.firstChild.remove();
  son('toc', { volume: 0.35, hauteur: 1.5 });
  setTimeout(() => b.classList.add('part'), 2300);
  setTimeout(() => b.remove(), 2700);
}

function envoyer(id) {
  const t = performance.now();
  if (!autoriseEnvoi(t)) { majBouton(); return; }
  envois.push(t);
  afficherEmote(partie.moi?.nom || partie.pseudo || 'Toi', id, true);
  if (salon.net && salon.lance) salon.net.envoyer('tous', { type: 'emote', e: id });
  else if (partie.ami) partie.ami.envoyer({ type: 'emote', e: id });
  fermerGrille(); majBouton();
}

// Réception (salon : multi.js → ecoute.emote ; défi à 2 : match.js messageAmi → recevoirEmote)
export function recevoirEmote(nom, id, de = nom) {
  const t = performance.now(), l = (recus.get(de) || []).filter(x => t - x < 10000);
  if (l.length >= 4) return;
  l.push(t); recus.set(de, l);
  afficherEmote(nom, id);
}
relaisEmote.f = (nom, id) => recevoirEmote(nom, id, 'ami');
ecoute.emote = (de, id) => recevoirEmote(partie.joueurs?.find(j => j.id === de)?.nom || salon.joueurs.find(j => j.id === de)?.profil?.pseudo || 'Joueur', id, de);

function majBouton() {
  const t = performance.now(), b = $('btnEmote');
  const attente = Math.max(bloqueJusqua - t, envois.length ? ESPACE - (t - envois[envois.length - 1]) : 0);
  b.classList.toggle('attente', attente > 0);
  if (attente > 0) setTimeout(majBouton, Math.min(attente + 30, 1000));
}
const fermerGrille = () => $('emotesGrille').classList.add('cache');

export function initEmotes() {
  const g = $('emotesGrille');
  g.innerHTML = EMOTES.map(e => `<button class="emote-choix" data-e="${e.id}" title="${e.nom}"><img src="${image(e.id)}" alt="${e.nom}"></button>`).join('');
  g.addEventListener('click', ev => { const b = ev.target.closest('[data-e]'); if (b) envoyer(b.dataset.e); });
  $('btnEmote').addEventListener('click', ev => { ev.stopPropagation(); if ($('btnEmote').classList.contains('attente')) return; g.classList.toggle('cache'); });
  document.addEventListener('pointerdown', ev => { if (!ev.target.closest('#emotesGrille, #btnEmote')) fermerGrille(); });
}
