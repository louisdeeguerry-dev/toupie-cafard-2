// Marché noir (27/12/2026, demande de Louis) : dans la boutique, 4 pièces précises vendues en euros, les mêmes pour tous, qui
// changent chaque jour à minuit (heure de Paris). C'est le SERVEUR qui tire l'étal et fixe les prix (docs/supabase/marche-noir.sql,
// marche_du_jour) ; le jeu ne fait que montrer l'étal et envoyer l'id de la pièce choisie (supabase/functions/_partage/achats.js).
// Caché tant que le serveur ne répond pas, que le paiement n'est pas prêt (src/paiement.js) ou avec globalThis.__SANS_MARCHE_NOIR.
// La livraison des pièces payées (src/marcheLivraison.js, via lireLivraisons) marche même caché : une pièce payée arrive toujours.
// Décor : #marcheDecor (vide, derrière le contenu de la carte) est réservé à l'Artiste.
import * as THREE from 'three';
import { PIECE, RARETES, SLOTS, nivMaxPiece, niveauxPiece } from './data/pieces.js';
import { STAT, effetVisible } from './stats.js';
import { creerPieceToupie, chargerModeles, modelesEquipe } from './topMesh.js';
import { son, sfx } from './audio.js';
import { creerPieceLanceur } from './lanceurMesh.js';
import { inspecter } from './inspecteur.js';
import { marcheDuJour, achatsDuServeur, connecte, ouvrirCompte } from './comptes.js';
import { paiementPret, payer, boitesInterditesIci, LIENS_LEGAUX } from './paiement.js';
import { prixLocal } from './pass.js';
import { $, esc } from './outils.js';
import { t, langue } from './i18n.js';

const visible = () => !globalThis.__SANS_MARCHE_NOIR && paiementPret();
const st = { etal: null, deja: [], images: {}, cles: {}, dessin: null, encore: null, chargement: null, minuteur: null, ctx: null, vus: [], anime: {} };

// ---- 27/12 (Louis) : les pièces du jour sont cachées ; un clic (gratuit) en découvre une, un 2e clic ouvre sa fiche d'achat.
// Ce qui est découvert est gardé sur l'appareil pour l'étal du jour (clé = jour + fin + pièces) : un nouvel étal repart caché.
// Une pièce déjà achetée aujourd'hui est découverte d'office. globalThis.__MARCHE_SANS_DECOUVERTE : tout est découvert (comme avant).
const MEMOIRE = 'tc2-marche-decouvert', DUREE = 1000;
const piecesEtal = () => st.etal ? st.etal.pieces.filter(x => PIECE[x.piece]) : [];
// la clé : le jour de l'étal (Paris) et ses pièces ; à minuit le serveur donne un autre jour, et tout redevient caché
const cleEtal = () => (st.etal ? `${st.etal.jour}|${piecesEtal().map(x => x.piece).join(',')}` : '');
function relireVus() {
  try { const o = JSON.parse(localStorage.getItem(MEMOIRE) || 'null'); st.vus = o && o.cle === cleEtal() && Array.isArray(o.ids) ? o.ids : []; } catch { st.vus = []; }
}
function retenirVus() { try { localStorage.setItem(MEMOIRE, JSON.stringify({ cle: cleEtal(), ids: st.vus })); } catch { /* stockage bloqué : gardé jusqu'au rechargement */ } }
const decouverte = id => !!globalThis.__MARCHE_SANS_DECOUVERTE || st.deja.includes(id) || st.vus.includes(id);
const RANGS = Object.keys(RARETES);
// i : la place sur l'étal (0 à 3), la même sur la carte et dans le tiroir 3D. Renvoie true si une pièce vient d'être découverte.
export function decouvrir(i) {
  const x = piecesEtal()[i]; if (!x || decouverte(x.piece)) return false;
  st.vus.push(x.piece); retenirVus();
  const rang = Math.max(0, RANGS.indexOf(x.rarete || PIECE[x.piece].rarete)), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  st.anime[x.piece] = performance.now();
  son('papier', { volume: 0.9, hauteur: 0.85 }); // le voile se déchire
  if (rang >= 2) setTimeout(() => sfx.legendaire(), calme ? 0 : 380); else son('piece', { volume: 0.7, delai: calme ? 0 : 0.38 });
  dessiner();
  setTimeout(() => { delete st.anime[x.piece]; dessiner(); }, (calme ? 300 : DUREE) + 60);
  const b = $('marchePieces')?.querySelector(`[data-case="${i}"]`); b?.focus({ preventScroll: true });
  return true;
}

// « 2,40 € » (français) ; prixLocal le met à la langue
const euros = c => prixLocal(`${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')} €`, true);
function resteTexte() {
  const ms = Math.max(0, Date.parse(st.etal?.fin) - Date.now()), min = Math.ceil(ms / 60000);
  return min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min` : `${min} min`;
}

// 27/12 : lecture seule pour l'étal 3D de la boutique (src/etalNoir.js). null = marché fermé ; sinon les pièces du jour, dans l'ordre de la carte.
// 27/12 : une pièce encore cachée n'est que { cache: true } (rien d'autre ne sort d'ici, le tiroir ne peut rien dévoiler).
export const etatMarche = () => (visible() && st.etal && st.ctx ? piecesEtal().map(x => (!decouverte(x.piece) ? { cache: true } : { id: x.piece, rarete: x.rarete,
  niveau: niveauApres(PIECE[x.piece]), etat: st.deja.includes(x.piece) ? 'deja' : auMax(PIECE[x.piece]) ? 'max' : null })) : null);

// ---- Vignettes 3D : un seul rendu hors écran pour les 4 pièces, puis le contexte est rendu (pas de 2e WebGL qui reste ouvert)
// Une image est gardée tant que sa pièce et le niveau montré n'ont pas changé (clé « id@niveau ») : rouvrir la boutique ne redessine rien.
// Le dessin est réparti : une pièce par image affichée, la carte se met à jour au fur et à mesure (avant : les 4 d'un bloc, ~70 à 470 ms figés).
const cleImage = id => `${id}@${niveauApres(PIECE[id])}`;
const imageSuivante = () => new Promise(ok => { const t = setTimeout(ok, 50); requestAnimationFrame(() => { clearTimeout(t); setTimeout(ok, 0); }); });
function vignettes(ids) {
  if (st.dessin) { st.encore = ids; return st.dessin; } // un dessin en cours : on refera le point à la fin
  st.dessin = dessinerVignettes(ids).finally(() => { st.dessin = null; const i = st.encore; st.encore = null; if (i) vignettes(i); });
  return st.dessin;
}
// 27/12 (« pièce invisible » sur iPhone) : avant, aucune carte d'environnement (les métaux sortaient presque noirs sur la carte noire),
// pas d'attente des modèles (forme de secours gardée), et une image vide (contexte WebGL raté) était gardée. Maintenant : lumières plus
// fortes, métal de la vignette adouci (sans carte de reflets, un métal reste sombre ; une carte PMREM figeait le téléphone ~1,2 s),
// modèles attendus (4 s au plus), liseré clair autour de la pièce, et une image presque vide n'est pas gardée (icône, nouvel essai).
const attendre = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(ok, ms))]);
const liseret = (toile, rendu) => { // la pièce sur fond transparent, cernée d'une lueur claire : une pièce sombre ressort sur la carte noire
  const g = toile.getContext('2d'), n = toile.width; g.clearRect(0, 0, n, n);
  g.shadowColor = 'rgba(255,236,200,.85)'; g.shadowBlur = 7; g.drawImage(rendu, 0, 0, n, n); g.shadowBlur = 3; g.drawImage(rendu, 0, 0, n, n); g.shadowColor = 'transparent';
  const d = g.getImageData(0, 0, n, n).data; let plein = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 40) plein++;
  return plein / (d.length / 16); // part de l'image couverte
};
async function dessinerVignettes(ids) {
  const manque = ids.filter(id => PIECE[id] && st.cles[id] !== cleImage(id));
  if (!manque.length) return;
  let r; const copies = [];
  try {
    await attendre(chargerModeles(manque.flatMap(id => modelesEquipe({ [PIECE[id].slot]: id }))), 4000).catch(() => {});
    await imageSuivante();
    const toile = document.createElement('canvas'); toile.width = toile.height = 256;
    const sortie = document.createElement('canvas'); sortie.width = sortie.height = 256;
    r = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.01, 20);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x605040, 2.2));
    for (const [c, i, x, y, z] of [[0xfff0d8, 2.8, 1, 2, 2], [0x8fc4ff, 1.8, -2, 1, -2], [0xffffff, 1.2, -1.5, 0.5, 2]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); }
    cam.position.set(0, 0.55, 1.9); cam.lookAt(0, 0, 0);
    for (const id of manque) {
      await imageSuivante();
      if (!st.etal?.pieces.some(x => x.piece === id)) continue; // l'étal a changé entre-temps
      const cle = cleImage(id), p = PIECE[id], m = p.slot === 'engrenage' || p.slot === 'ressort' ? creerPieceLanceur(id) : creerPieceToupie(id, niveauApres(p));
      const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3());
      m.position.sub(c);
      m.traverse(o => { if (o.material?.metalness > 0.4) { o.material = o.material.clone(); o.material.metalness = 0.4; o.material.roughness = Math.max(o.material.roughness, 0.4); copies.push(o.material); } });
      const g = new THREE.Group(); g.add(m); g.scale.setScalar(1 / Math.max(d.x, d.y, d.z, 0.001)); g.rotation.set(0.35, 0.6, 0);
      scene.add(g); r.render(scene, cam); scene.remove(g);
      if (liseret(sortie, toile) < 0.01) continue; // image vide (contexte raté) : on garde l'icône et on réessaiera à la prochaine ouverture
      const url = sortie.toDataURL('image/png'), im = new Image(); im.src = url;
      try { await im.decode(); } catch { continue; } // 27/12 : l'image n'entre dans la carte qu'une fois décodée (Safari peignait un vide)
      st.images[id] = url; st.cles[id] = cle;
      dessiner();
    }
  } catch { /* pas de WebGL : les cartes gardent l'icône de l'emplacement */ }
  finally { copies.forEach(x => x.dispose()); r?.dispose(); r?.forceContextLoss?.(); }
}

const niveauDe = p => Math.min(nivMaxPiece(p), st.ctx?.save.collection?.[p.id] || 0);
const niveauApres = p => Math.min(nivMaxPiece(p), niveauDe(p) + 1);
const auMax = p => (st.ctx?.save.collection?.[p.id] || 0) >= nivMaxPiece(p);

// ---- La carte de la boutique
function dessiner() {
  const c = $('carteMarche'); if (!c) return;
  const ok = visible() && st.etal;
  c.classList.toggle('cache', !ok); if (!ok) return;
  $('marcheReste').textContent = resteTexte();
  const zone = $('marchePieces'), garde = document.activeElement?.closest?.('#marchePieces [data-case]')?.dataset.case; // le clavier reste sur la même case
  // 27/12 (vidéo de l'iPhone de Louis : images vides jusqu'au toucher) : les cases ne sont plus toutes recréées à chaque dessin
  // (chaque vignette, toutes les 30 s) ; seule une case dont le contenu change est remplacée, les autres restent telles quelles.
  const cases = piecesEtal().map((x, i) => {
    // Case cachée : AUCUNE information (ni nom, rareté, couleur, image, prix, type, état), pas même dans le texte lu par un lecteur d'écran
    if (!decouverte(x.piece)) return `<button class="mn-piece mn-cache" data-case="${i}" aria-label="Découvrir la pièce ${i + 1}">
      <span class="mn-sceau" aria-hidden="true">?</span><b class="mn-decouvrir">Découvrir</b></button>`;
    const p = PIECE[x.piece], r = RARETES[x.rarete] || RARETES[p.rarete], sl = SLOTS.find(s => s.id === p.slot), img = st.images[p.id];
    const etat = st.deja.includes(p.id) ? '<span class="mn-etat">✅ Achetée</span>' : auMax(p) ? '<span class="mn-etat">Niveau max</span>' : '';
    const t0 = st.anime[p.id], rang = Math.max(0, RANGS.indexOf(x.rarete || p.rarete));
    // Pendant la découverte : le voile gris se déchire en deux, un éclat de la couleur de la rareté (plus fort, avec des rayons, dès l'épique)
    const voile = t0 == null ? '' : `<span class="mn-anim" aria-hidden="true"><span class="mn-eclat"></span>
      ${rang >= 2 ? '<span class="mn-rayons"><i></i><i></i><i></i><i></i></span>' : ''}<span class="mn-pan g"></span><span class="mn-pan d"></span></span>`;
    return `<button class="mn-piece${t0 == null ? '' : ` mn-ouvre r${rang}`}" data-case="${i}" data-piece="${esc(p.id)}" style="--rar:${r.couleur}${t0 == null ? '' : `;--t:-${Math.round(performance.now() - t0)}ms`}">
      ${img ? `<img class="mn-image" src="${img}" alt="">` : `<span class="mn-image mn-icone">${sl?.icone || '⚙️'}</span>`}
      <span class="mn-rar">${esc(r.nom)}</span><b class="mn-nom">${esc(p.nom)}</b>
      ${etat || `<span class="cp-prix mn-prix">${euros(x.centimes)}</span>`}${voile}</button>`;
  });
  const sig = h => h.replace(/;--t:-\d+ms/, ''); // l'instant de l'animation ne compte pas : une case qui s'ouvre n'est pas relancée
  const vieux = [...zone.children];
  if (vieux.length !== cases.length) zone.innerHTML = cases.join('');
  else cases.forEach((h, i) => {
    if (vieux[i].dataset.sig === sig(h)) return;
    const t = document.createElement('template'); t.innerHTML = h.trim(); vieux[i].replaceWith(t.content.firstElementChild);
  });
  [...zone.children].forEach((el, i) => { el.dataset.sig = sig(cases[i]); });
  if (garde != null && !zone.contains(document.activeElement)) zone.querySelector(`[data-case="${garde}"]`)?.focus({ preventScroll: true });
}

export async function majMarche() {
  if (!visible()) { dessiner(); return; }
  if (st.chargement) return st.chargement;
  st.chargement = (async () => {
    const etal = await marcheDuJour();
    st.etal = etal && etal.pieces.length ? etal : null;
    relireVus(); // découvertes de cet étal sur cet appareil (un nouvel étal repart caché)
    if (st.etal && connecte()) { try { st.deja = (await achatsDuServeur())?.marcheJour || []; } catch { st.deja = []; } }
    if (st.etal) vignettes(st.etal.pieces.map(x => x.piece));
    dessiner();
    clearInterval(st.minuteur);
    if (st.etal) st.minuteur = setInterval(() => {
      if (Date.now() >= Date.parse(st.etal.fin)) { clearInterval(st.minuteur); majMarche(); return; } // minuit : nouvel étal
      dessiner(); const r = $('mnReste'); if (r) r.textContent = resteTexte();
    }, 30000);
  })().finally(() => { st.chargement = null; });
  return st.chargement;
}

// ---- La fiche d'une pièce : tout ce que le joueur achète, avant de payer
function fiche(id) {
  const x = st.etal?.pieces.find(e => e.piece === id), p = PIECE[id]; if (!x || !p) return;
  const r = RARETES[x.rarete] || RARETES[p.rarete], sl = SLOTS.find(s => s.id === p.slot), max = nivMaxPiece(p);
  const n = niveauDe(p), apres = niveauApres(p), deja = st.deja.includes(id), plein = auMax(p);
  const niveau = plein ? `Déjà au niveau ${max}, le maximum : un exemplaire de plus ne lui servirait à rien, elle n'est donc pas à vendre pour toi.`
    : n ? `Tu l'as déjà au niveau ${n} : elle passe au niveau ${apres}.` : 'Tu ne l\'as pas encore : tu l\'obtiens au niveau 1.';
  const effets = Object.entries(niveauxPiece(p, apres)).filter(([s, v]) => effetVisible(s, v) != null).map(([s, v]) =>
    `<div class="effet-ligne ${v > 0 ? 'plus' : 'moins'}"><span>${STAT[s]?.icone || ''} ${esc(STAT[s]?.nom || s)}</span><b>${esc(effetVisible(s, v))}</b></div>`).join('')
    || '<div class="petit">Aucun effet : une pièce neutre.</div>';
  const belgique = boitesInterditesIci();
  const bas = deja ? '<div class="mn-refus">✅ Déjà achetée aujourd\'hui : une seule fois par pièce et par jour.</div>'
    : plein ? '' : belgique ? '<div class="petit pays-interdit">🇧🇪 Le marché noir n\'est pas vendu en Belgique pour l\'instant.</div>'
    : `<button class="btn large" id="mnAcheter"><span>💶 Acheter</span> <b>${euros(x.centimes)}</b></button>`;
  const voile = document.createElement('div');
  voile.className = 'achat-voile marche-voile'; voile.id = 'marcheVoile';
  voile.innerHTML = `<div class="panneau achat-paquet marche-fiche" role="dialog" aria-modal="true" aria-labelledby="mnTitre" style="--rar:${r.couleur}">
    <button class="fermer" id="mnFermer" aria-label="Fermer">✕</button>
    <div class="mn-gauche">
    ${st.images[id] ? `<img class="mn-grande" src="${st.images[id]}" alt="">` : `<div class="mn-grande mn-icone">${sl?.icone || '⚙️'}</div>`}
    <button class="lien-chances" id="mnVoir3d">🔍 Voir en 3D</button>
    <div class="mn-rar">${esc(r.nom)} · ${sl?.icone || ''} ${esc(sl?.nom || '')}</div>
    <div class="grand" id="mnTitre">${esc(p.nom)}</div><div class="petit mn-desc">${esc(p.desc || '')}</div></div>
    <div class="mn-droite"><div class="mn-corps">
    <div class="mn-niveau ${plein ? 'plein' : ''}">${niveau}</div>
    ${plein ? '' : `<div class="petit mn-sous">Effets au niveau ${apres} :</div><div class="effets">${effets}</div>`}
    <div class="petit">Cette pièce se trouve aussi dans les boîtes mystère : ici, tu choisis seulement laquelle tu reçois, sans hasard.</div>
    ${LIENS_LEGAUX}</div>
    <div class="mn-pied"><!-- prix et bouton toujours visibles, la fiche défile au-dessus -->
    <div class="ap-lignes"><div><span>Prix</span><b>${euros(x.centimes)}</b></div><div><span>L'étal change dans</span><b id="mnReste">${resteTexte()}</b></div></div>
    ${bas}
    <div class="petit mn-erreur" id="mnErreur" role="status"></div></div></div></div>`;
  const fermerFiche = () => { removeEventListener('keydown', touche); voile.remove(); };
  function touche(e) { if (e.key === 'Escape' && !voile.classList.contains('cache') && !$('accordVoile')) fermerFiche(); }
  voile.onclick = e => { if (e.target === voile) fermerFiche(); };
  addEventListener('keydown', touche);
  document.body.appendChild(voile);
  voile.querySelector('#mnFermer').onclick = fermerFiche;
  // L'inspecteur (pièce à faire tourner, onglets de niveaux) passe par-dessus ; la fiche revient quand il se ferme
  voile.querySelector('#mnVoir3d').onclick = () => {
    voile.classList.add('cache'); inspecter(id, { save: st.ctx.save });
    const insp = $('inspecteur'), obs = new MutationObserver(() => { if (insp.classList.contains('cache')) { obs.disconnect(); voile.classList.remove('cache'); } });
    obs.observe(insp, { attributes: true, attributeFilter: ['class'] });
  };
  const b = voile.querySelector('#mnAcheter');
  if (b) b.onclick = async () => {
    const err = voile.querySelector('#mnErreur'); err.textContent = '';
    if (!connecte()) { fermerFiche(); ouvrirCompte(null, 'Crée un compte (ou connecte-toi) pour acheter : la pièce est livrée sur ton compte, sur tous tes appareils.'); return; }
    b.disabled = true;
    try {
      const parti = await payer('marche', { nom: `${t('Marché noir')}${langue === 'en' ? ':' : ' :'} ${t(p.nom)} (${t(r.nom).toLowerCase()})`, prix: euros(x.centimes) }, id);
      if (!parti) b.disabled = false;
    } catch (e) {
      const M = { marche_deja: 'Déjà achetée aujourd\'hui : une seule fois par pièce et par jour.', marche_niveau_max: 'Cette pièce est déjà au niveau maximum sur ton compte.',
        marche_absente: 'Cette pièce n\'est plus sur l\'étal : il a changé à minuit.', marche_en_cours: 'Un paiement pour cette pièce est déjà ouvert. Termine-le ou réessaie dans quelques minutes.',
        marche_ferme: 'Le marché noir est fermé pour l\'instant. Réessaie plus tard.', pays_interdit: 'Le marché noir n\'est pas vendu en Belgique pour l\'instant.' };
      err.textContent = M[e?.code] || 'Paiement indisponible pour l\'instant. Réessaie plus tard.';
      if (e?.code === 'marche_deja' && !st.deja.includes(id)) { st.deja.push(id); dessiner(); }
      if (e?.code === 'marche_absente') majMarche();
      b.disabled = ['marche_deja', 'marche_niveau_max', 'marche_absente', 'pays_interdit'].includes(e?.code);
    }
  };
  (b || voile.querySelector('#mnFermer')).focus({ preventScroll: true });
}

// ctx : { save } (la sauvegarde du joueur, pour son niveau actuel). Appelé une fois au démarrage par main.js.
export function demarrerMarche(ctx) {
  st.ctx = ctx;
  // 1er clic sur une case cachée : elle se découvre (gratuit) ; clic sur une pièce découverte (animation finie) : sa fiche d'achat
  $('marchePieces')?.addEventListener('click', e => { const b = e.target.closest('[data-case]'); if (!b) return;
    const id = b.dataset.piece; if (!id) { decouvrir(+b.dataset.case); return; } if (st.anime[id] == null) fiche(id); });
  document.addEventListener('marche-decouvrir', e => decouvrir(e.detail)); // le tiroir 3D (src/etalNoir.js)
  // À chaque ouverture de la boutique : l'étal et les niveaux sont relus (un achat livré, une boîte ouverte entre-temps)
  const bm = $('boutiqueMeta');
  if (bm) new MutationObserver(() => { if (!bm.classList.contains('cache')) majMarche(); }).observe(bm, { attributes: true, attributeFilter: ['class'] });
  majMarche();
}
