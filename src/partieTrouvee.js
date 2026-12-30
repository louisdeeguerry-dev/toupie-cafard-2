// Écran « Partie trouvée » : Accepter ou Refuser (30/12/2026, docs/supabase/partie-trouvee.sql). Appelé par src/classe.js, qui parle au serveur.
// Les 10 s sont comptées par le serveur ; les boutons apparaissent au plus tard 1,5 s après l'ouverture, animation finie ou non, et restent
// inactifs 0,4 s (un clic parti pour la page du dessous ne répond pas à la place du joueur). Écran au-dessus de tout, où que soit le joueur :
// pendant qu'il est ouvert, ni clic ni touche n'atteint la page. Animation : src/partieTrouvee3d.js (Artiste), préparée pendant la recherche.
// Jamais de nombre de joueurs ni de réponses : l'ordinateur complète peut-être la partie, on ne le fait pas passer pour des joueurs.
import { $ } from './outils.js';
import { parametres } from './parametres.js';

const BOUTONS_AU_PLUS = 1500, INACTIFS = 400;
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!parametres.moinsAnime;
let voulue = null; // toupie à préparer (null : recherche finie)
export function preparerTrouvee(toupie) { voulue = toupie; import('./partieTrouvee3d.js').then(m => { if (voulue === toupie) return m.preparerPartieTrouvee({ toupie, reduire: calme() }); }).catch(() => {}); }
export function oublierTrouvee() { if (!voulue) return; voulue = null; import('./partieTrouvee3d.js').then(m => { if (!voulue) m.oublierPartieTrouvee(); }).catch(() => {}); }
export const passageTrouvee = () => !!E?.passage; // la toupie passe : les autres scènes 3D s'arrêtent (main.js, boucle)
let E = null, ctx = null; // écran ouvert ; son à part : audio.js se coupe quand l'onglet est caché, or c'est là qu'il faut prévenir

// Au clic sur « Jouer » : le navigateur n'autorise le son qu'après un geste du joueur
export function preparerSon() { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch { ctx = null; } }
export function rendreSon() { const c = ctx; ctx = null; if (c) setTimeout(() => c.close().catch(() => {}), 1500); }
function sonner() {
  const v = Math.max(0, Math.min(1, (parametres.effets ?? 100) / 100)); if (!ctx || !v) return;
  try {
    const t = ctx.currentTime + 0.03;
    [659, 880, 1319].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), d = t + i * 0.13; o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, d); g.gain.linearRampToValueAtTime(0.22 * v, d + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, d + 0.6); o.connect(g).connect(ctx.destination); o.start(d); o.stop(d + 0.65); });
    globalThis.__partieTrouveeSons = (globalThis.__partieTrouveeSons || 0) + 1; // compteur lu par l'essai d'écran
  } catch { /* silence */ }
}
// Titre de l'onglet, seulement quand le joueur est ailleurs
function titre() {
  if (!E) return; const cache = document.visibilityState !== 'visible';
  if (cache && !E.repondu && E.titre == null) { E.titre = document.title; document.title = document.documentElement.lang === 'en' ? 'Game found!' : 'Partie trouvée !'; }
  else if ((!cache || E.repondu) && E.titre != null) { document.title = E.titre; E.titre = null; }
}
document.addEventListener('visibilitychange', titre);

// p : { proposition, numero, reste (s), repondu } ; repondre(oui) : appelé une seule fois
export function ouvrirTrouvee(p, { toupie, repondre }) {
  if (E?.id === p.proposition) { E.fin = Math.min(E.fin, performance.now() + p.reste * 1000 + 400); if (p.repondu) attendre(); return; } // (seulement plus court : le temps ne remonte pas)
  fermerTrouvee();
  const reduire = calme(), avant = document.activeElement;
  avant?.blur?.(); // le clavier du téléphone se ferme, le champ garde son texte
  const e = E = { id: p.proposition, fin: performance.now() + p.reste * 1000, repondre, repondu: false, titre: null, avant, passage: true, actif: false };
  const el = $('partieTrouvee');
  $('ptNumero').textContent = p.numero ? `Partie n° ${p.numero}` : ''; $('ptEtat').textContent = ''; $('ptBoutons').classList.remove('cache'); $('ptTemps').parentElement.classList.remove('cache');
  $('ptAccepter').disabled = $('ptRefuser').disabled = true;
  el.classList.remove('cache', 'pret'); titre(); el.focus({ preventScroll: true });
  const cache = document.visibilityState !== 'visible'; if (cache) sonner(); // onglet visible : le son est joué par l'animation, au bon instant
  const pret = () => {
    if (E !== e) return; e.passage = false; if (el.classList.contains('pret')) return; el.classList.add('pret');
    e.reveil = setTimeout(() => { // (en train d'écrire : aucun bouton choisi d'avance, une touche Entrée en retard n'accepte rien)
      if (E !== e || e.repondu || performance.now() >= e.fin) return; e.actif = true; $('ptAccepter').disabled = $('ptRefuser').disabled = false; if (!e.avant?.matches?.('input, textarea')) $('ptAccepter').focus({ preventScroll: true });
    }, INACTIFS);
  };
  e.attente = setTimeout(pret, reduire ? 0 : BOUTONS_AU_PLUS);
  import('./partieTrouvee3d.js').then(m => { if (E !== e) return; e.anim = m.jouerPartieTrouvee($('ptScene'), { toupie, reduire }); return e.anim?.fini; }).then(pret, () => { if (E !== e) return; el.style.background = '#1a0c28f2'; if (!cache) sonner(); pret(); }); // animation absente : fond uni et son simple
  e.horloge = setInterval(battre, 200); battre();
  if (p.repondu) attendre();
}
function battre() {
  const e = E; if (!e) return; const s = Math.max(0, (e.fin - performance.now()) / 1000);
  $('ptTemps').textContent = Math.ceil(s); $('ptBarre').style.transform = `scaleX(${Math.min(1, s / 10)})`;
  if (!s && !e.repondu && !e.fini) { e.fini = true; e.actif = false; $('ptAccepter').disabled = $('ptRefuser').disabled = true; $('ptEtat').textContent = 'Temps écoulé'; }
}
function attendre() { // accepté : rien d'autre à dire que l'attente ; seul face à l'ordinateur, la partie part avant qu'on la lise
  if (!E) return; E.repondu = true; titre();
  $('ptBoutons').classList.add('cache'); $('ptTemps').parentElement.classList.add('cache');
  clearTimeout(E.texte); E.texte = setTimeout(() => { if (E?.repondu && !$('ptEtat').textContent) $('ptEtat').textContent = 'En attente des autres joueurs…'; }, 500);
}
export const texteTrouvee = t => { if (E) $('ptEtat').textContent = t; };
export const trouveeOuverte = () => E?.id ?? null;
export function fermerTrouvee() {
  const e = E; if (!e) return; e.repondu = true; titre(); E = null;
  clearInterval(e.horloge); clearTimeout(e.attente); clearTimeout(e.reveil); clearTimeout(e.texte); try { e.anim?.arreter(); } catch { /* animation */ }
  $('ptScene').replaceChildren(); $('partieTrouvee').classList.add('cache'); $('partieTrouvee').style.background = ''; if (e.avant?.isConnected) e.avant.focus?.({ preventScroll: true });
}
function choisir(oui) { const e = E; if (!e || e.repondu || !e.actif) return; e.actif = false; $('ptAccepter').disabled = $('ptRefuser').disabled = true; if (oui) attendre(); e.repondre(oui); }
$('ptAccepter')?.addEventListener('click', () => choisir(true));
$('ptRefuser')?.addEventListener('click', () => choisir(false));
// Écran ouvert : le clavier ne commande que lui (Entrée n'achète rien dessous, Échap ne ferme pas la page) ; Tab passe d'un bouton à l'autre
for (const n of ['keydown', 'keyup', 'keypress']) addEventListener(n, ev => {
  if (!E) return; ev.stopImmediatePropagation(); const b = [$('ptAccepter'), $('ptRefuser')], i = b.indexOf(document.activeElement);
  if (ev.key === 'Tab') { ev.preventDefault(); if (n === 'keydown' && E.actif) b[i === 0 ? 1 : 0].focus({ preventScroll: true }); return; }
  if (i < 0 || !E.actif || ev.repeat || !['Enter', ' '].includes(ev.key)) ev.preventDefault();
}, true);
