// Marché noir (27/12/2026, demande de Louis) : dans la boutique, 4 pièces précises vendues en euros, les mêmes pour tous, qui
// changent chaque jour à minuit (heure de Paris). C'est le SERVEUR qui tire l'étal et fixe les prix (docs/supabase/marche-noir.sql,
// marche_du_jour) ; le jeu ne fait que montrer l'étal et envoyer l'id de la pièce choisie (supabase/functions/_partage/achats.js).
// Caché tant que le serveur ne répond pas, que le paiement n'est pas prêt (src/paiement.js) ou avec globalThis.__SANS_MARCHE_NOIR.
// La livraison des pièces payées (src/marcheLivraison.js, via lireLivraisons) marche même caché : une pièce payée arrive toujours.
// Décor : #marcheDecor (vide, derrière le contenu de la carte) est réservé à l'Artiste.
import * as THREE from 'three';
import { PIECE, RARETES, SLOTS, nivMaxPiece, niveauxPiece } from './data/pieces.js';
import { STAT, effetVisible } from './stats.js';
import { creerPieceToupie } from './topMesh.js';
import { creerPieceLanceur } from './lanceurMesh.js';
import { inspecter } from './inspecteur.js';
import { marcheDuJour, achatsDuServeur, connecte, ouvrirCompte } from './comptes.js';
import { paiementPret, payer, boitesInterditesIci, LIENS_LEGAUX } from './paiement.js';
import { prixLocal } from './pass.js';
import { $, esc } from './outils.js';
import { t, langue } from './i18n.js';

const visible = () => !globalThis.__SANS_MARCHE_NOIR && paiementPret();
const st = { etal: null, deja: [], images: {}, cles: {}, dessin: null, encore: null, chargement: null, minuteur: null, ctx: null };

// « 2,40 € » (français) ; prixLocal le met à la langue
const euros = c => prixLocal(`${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')} €`, true);
function resteTexte() {
  const ms = Math.max(0, Date.parse(st.etal?.fin) - Date.now()), min = Math.ceil(ms / 60000);
  return min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min` : `${min} min`;
}

// 27/12 : lecture seule pour l'étal 3D de la boutique (src/etalNoir.js). null = marché fermé ; sinon les pièces du jour, dans l'ordre de la carte.
export const etatMarche = () => (visible() && st.etal && st.ctx ? st.etal.pieces.filter(x => PIECE[x.piece]).map(x => ({ id: x.piece, rarete: x.rarete,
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
async function dessinerVignettes(ids) {
  const manque = ids.filter(id => PIECE[id] && st.cles[id] !== cleImage(id));
  if (!manque.length) return;
  let r;
  try {
    await imageSuivante();
    const toile = document.createElement('canvas'); toile.width = toile.height = 256;
    r = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.01, 20);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x403020, 1.3));
    const cle = new THREE.DirectionalLight(0xfff0d8, 2.4); cle.position.set(1, 2, 2); scene.add(cle);
    const contre = new THREE.DirectionalLight(0x8fc4ff, 1.6); contre.position.set(-2, 1, -2); scene.add(contre);
    cam.position.set(0, 0.55, 1.9); cam.lookAt(0, 0, 0);
    for (const id of manque) {
      await imageSuivante();
      if (!st.etal?.pieces.some(x => x.piece === id)) continue; // l'étal a changé entre-temps
      const cle = cleImage(id), p = PIECE[id], m = p.slot === 'engrenage' || p.slot === 'ressort' ? creerPieceLanceur(id) : creerPieceToupie(id, niveauApres(p));
      const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3());
      m.position.sub(c);
      const g = new THREE.Group(); g.add(m); g.scale.setScalar(1 / Math.max(d.x, d.y, d.z, 0.001)); g.rotation.set(0.35, 0.6, 0);
      scene.add(g); r.render(scene, cam); st.images[id] = toile.toDataURL('image/png'); st.cles[id] = cle; scene.remove(g);
      dessiner();
    }
  } catch { /* pas de WebGL : les cartes gardent l'icône de l'emplacement */ }
  finally { r?.dispose(); r?.forceContextLoss?.(); }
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
  $('marchePieces').innerHTML = st.etal.pieces.filter(x => PIECE[x.piece]).map(x => {
    const p = PIECE[x.piece], r = RARETES[x.rarete] || RARETES[p.rarete], sl = SLOTS.find(s => s.id === p.slot), img = st.images[p.id];
    const etat = st.deja.includes(p.id) ? '<span class="mn-etat">✅ Achetée</span>' : auMax(p) ? '<span class="mn-etat">Niveau max</span>' : '';
    return `<button class="mn-piece" data-piece="${esc(p.id)}" style="--rar:${r.couleur}">
      ${img ? `<img class="mn-image" src="${img}" alt="">` : `<span class="mn-image mn-icone">${sl?.icone || '⚙️'}</span>`}
      <span class="mn-rar">${esc(r.nom)}</span><b class="mn-nom">${esc(p.nom)}</b>
      ${etat || `<span class="cp-prix mn-prix">${euros(x.centimes)}</span>`}</button>`;
  }).join('');
}

export async function majMarche() {
  if (!visible()) { dessiner(); return; }
  if (st.chargement) return st.chargement;
  st.chargement = (async () => {
    const etal = await marcheDuJour();
    st.etal = etal && etal.pieces.length ? etal : null;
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
  $('marchePieces')?.addEventListener('click', e => { const b = e.target.closest('[data-piece]'); if (b) fiche(b.dataset.piece); });
  // À chaque ouverture de la boutique : l'étal et les niveaux sont relus (un achat livré, une boîte ouverte entre-temps)
  const bm = $('boutiqueMeta');
  if (bm) new MutationObserver(() => { if (!bm.classList.contains('cache')) majMarche(); }).observe(bm, { attributes: true, attributeFilter: ['class'] });
  majMarche();
}
