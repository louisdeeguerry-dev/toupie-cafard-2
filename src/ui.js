// Interface : atelier, boîte mystère, recherche de partie, HUD, bilan + boutique, fin de partie.
import { marquerNouveau, sauver } from './save.js';
import { SLOTS, PIECES, PIECE, RARETES, estDepart, pieceVisible, tirerBoite, niveauxPiece, multiplicateurNiveau, NIVEAU_PIECE_MAX, nivMaxPiece, GARANTIE_LEGENDAIRE } from './data/pieces.js';
import { TERRAINS, TERRAIN } from './data/terrains.js';
import { BUREAUX } from './data/bureaux.js';
import { SKINS, FAMILLES, NB_SKINS, nomSkin } from './skins.js';
import { MULTI_PERMANENT, enDemi, STAT_ACHATS, PRIORITE, MANCHE_PRIORITE } from './data/boutique.js';
import { PARTIE, GOBELINS_MINI } from './config.js';
import { partRecue } from './combat.js';
import { CHOC, BORDS } from './physics.js';
import { CONCRET, STYLES, styleToupie, FEU_REF, forceFeu, plusCoupLames } from './stats.js';
import { STATS, STAT, GROUPES, niveauxToupie, calculer, bornerPhysique, detteStat, tempsRotation, effet, effetVisible, BORNES, nb, auDela100, concretAvantApres, statsRecherche, piecesRecherche } from './stats.js';
import { partie, etape, decoupe, lancersDansEtape, prixAmelio, acheter, prioriteDispo, lancerDansEtape, relancerOffres, prixRelance, bannir, peutBannir, interetsPrevus, apercuInterets, niveauxAchat, mesStats as mesStatsUI } from './match.js';
import { ECONOMIE, RARETE_OFFRE, PARTIE as REGLES_PARTIE, MULT_CHANCE_AU_DELA } from './config.js';
import { PIECE as PIECES_PAR_ID } from './data/pieces.js';
import { TYPES } from './data/cafards.js';
import { PRODUITS } from './magasin3d.js';
import { MODES, MONNAIE, PRIX_BOITE, rangDe, RANGS, xpPourNiveau, acheterBoite, statsClassee } from './progression.js';
import { son, sfx } from './audio.js';
import { inspecter } from './inspecteur.js';
import { rendreBanque } from './emotes.js';
const UI2 = document.documentElement.classList.contains('ui2'); // 24/12 : nouvelle interface (index.html)
import { connecte } from './comptes.js'; // 27/12 : zone du rang à l'accueil (connecté ou non)
import { classeEnLigne, pointsServeur, lireLadder } from './classe.js';
import { boutonRecompensesHtml } from './recompensesRang.js'; // 29/12 : récompenses de fin de mois (bouton de la zone du rang)
// 29/12 : « Récompenses » et concours côte à côte (une seule rangée : la zone du rang ne grandit pas, le bouton du concours reste visible sur PC 1000×650)
const boutonsZoneRang = () => { const a = boutonRecompensesHtml(), b = boutonConcoursHtml(); return a && b ? `<div class="zr-boutons">${a}${b}</div>` : a + b; };
import { boutonConcoursHtml, finSaisonHtml, phraseSaisonHtml, verifierSaison } from './concours.js'; // 27/12 : concours des 100 € (bouton de la zone du rang) // 24/12 : rang du classé gardé par le serveur

import { $, esc } from './outils.js';
import { partieEnLigne, surFond } from './horlogeFond.js';
import { choisirAugmente, relancerAugmente } from './match.js';
import { AUGMENTE, TIER, NB_AUGMENTES, TEMPS_AUGMENTE } from './data/augmentes.js';
import { augmentesDe, etatAugmente } from './augmentes.js';
import { majMesCartons } from './mesCartons.js';

const INFO_INTERETS_AVANT = !!globalThis.__INFO_INTERETS_AVANT;
const interetsUI = INFO_INTERETS_AVANT ? null : (() => {
  const bulle = document.createElement('section');
  bulle.id = 'infoInterets'; bulle.className = 'cache'; bulle.setAttribute('aria-label', 'Intérêts de la tirelire');
  bulle.innerHTML = '<header><strong>Intérêts de la tirelire</strong><button type="button" aria-label="Fermer les intérêts">✕</button></header><output aria-live="polite"></output><p></p><p class="detail"></p>';
  document.body.appendChild(bulle);
  const argent = $('argent'), [echeance, detail] = bulle.querySelectorAll('p'), montant = bulle.querySelector('output');
  argent.dataset.interets = 'hud'; argent.tabIndex = 0; argent.setAttribute('role', 'button');
  argent.setAttribute('aria-controls', bulle.id); argent.setAttribute('aria-expanded', 'false');
  const format = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 });
  let ancre, epinglee = false, appui, attenteSurvol, clicDejaTraite;
  const cible = el => el?.closest?.('[data-interets]');
  function annulerAppui() { if (appui) clearTimeout(appui.delai); appui = null; }
  function fermer(refocus = false) {
    annulerAppui(); clearTimeout(attenteSurvol);
    if (!ancre) return;
    const avant = ancre;
    ancre = null; epinglee = false;
    avant.setAttribute('aria-expanded', 'false'); bulle.classList.add('cache');
    if (refocus && avant.isConnected) avant.focus({ preventScroll: true });
  }
  function placer() {
    if (!ancre) return;
    const v = window.visualViewport, marge = 8, a = ancre.getBoundingClientRect(), b = bulle.getBoundingClientRect();
    const gauche = v?.offsetLeft || 0, haut = v?.offsetTop || 0, largeur = v?.width || innerWidth, hauteur = v?.height || innerHeight;
    const commandes = matchMedia('(max-width: 720px)').matches && ancre.closest('.cote-boutique');
    const dessous = (commandes ? commandes.getBoundingClientRect().bottom : a.bottom) + marge;
    const dessus = a.top - b.height - marge;
    const prefereDessous = ancre === argent || commandes;
    const placeDessous = dessous + b.height <= haut + hauteur - marge;
    const y = prefereDessous && placeDessous ? dessous : dessus >= haut + marge ? dessus : a.bottom + marge;
    bulle.style.left = `${Math.max(gauche + marge, Math.min(gauche + largeur - b.width - marge, a.right - b.width))}px`;
    bulle.style.top = `${Math.max(haut + marge, Math.min(haut + hauteur - b.height - marge, y))}px`;
  }
  function actualiser() {
    if (!ancre) return;
    if (!ancre.isConnected) {
      const suite = $('bilanContenu').querySelector('[data-interets]');
      if (!suite || !epinglee) { fermer(); return; }
      ancre = suite;
      ancre.setAttribute('aria-expanded', 'true');
    }
    if (ancre.getClientRects().length === 0) { fermer(); return; }
    const a = apercuInterets();
    const dejaVerse = !ECONOMIE.interetsAuPret && ancre !== argent;
    const chiffre = dejaVerse ? 'Déjà versés' : `+${format.format(a.montant)} 💰`;
    if (montant.textContent !== chiffre) montant.textContent = chiffre;
    echeance.textContent = dejaVerse ? 'Intérêts de la manche terminée.'
      : ECONOMIE.interetsAuPret ? 'Au prochain Prêt, si tu gardes ce solde.' : 'En fin de manche, à solde constant.';
    detail.textContent = `${format.format(a.taux * 100)} % par manche · ${format.format(a.argent)} 💰 gardés${a.report > 0 ? ` · ${format.format(a.report)} 💰 reportés` : ''}`;
    placer();
  }
  function ouvrir(el, fixe) {
    clearTimeout(attenteSurvol);
    if (ancre && ancre !== el) ancre.setAttribute('aria-expanded', 'false');
    ancre = el; epinglee = fixe;
    ancre.setAttribute('aria-expanded', 'true'); bulle.classList.remove('cache');
    actualiser();
  }
  function basculer(el) {
    if (ancre === el && epinglee) fermer();
    else ouvrir(el, true);
  }
  document.addEventListener('pointerdown', e => {
    const el = cible(e.target);
    if (el && e.isPrimary && e.button === 0) {
      annulerAppui(); clicDejaTraite = null;
      appui = { id: e.pointerId, x: e.clientX, y: e.clientY, delai: setTimeout(() => {
        clicDejaTraite = el; ouvrir(el, true);
      }, 450) };
      return;
    }
    if (!ancre || bulle.contains(e.target) || el || e.target.closest?.('[data-a], #relancer, #btnPriorite')) return;
    const annulerTir = epinglee && e.target.tagName === 'CANVAS';
    fermer();
    if (annulerTir) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('pointermove', e => {
    if (appui?.id === e.pointerId && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 10) annulerAppui();
  });
  for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, e => {
    if (appui?.id === e.pointerId) annulerAppui();
  }, true);
  document.addEventListener('contextmenu', e => { if (cible(e.target)) e.preventDefault(); });
  document.addEventListener('click', e => {
    const el = cible(e.target); if (!el) return;
    e.preventDefault(); e.stopPropagation();
    if (clicDejaTraite === el) { clicDejaTraite = null; return; }
    basculer(el);
  }, true);
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = cible(e.target);
    if (bulle.contains(e.target)) clearTimeout(attenteSurvol);
    if (el?.dataset.interets === 'boutique' && !epinglee && cible(e.relatedTarget) !== el) ouvrir(el, false);
  });
  document.addEventListener('pointerout', e => {
    if (e.pointerType !== 'mouse' || !ancre || epinglee || !(ancre.contains(e.target) || bulle.contains(e.target))
      || ancre.contains(e.relatedTarget) || bulle.contains(e.relatedTarget)) return;
    clearTimeout(attenteSurvol); attenteSurvol = setTimeout(fermer, 120);
  });
  document.addEventListener('keydown', e => {
    const el = cible(e.target), quitter = e.key === 'Escape' && ancre;
    if (!quitter && !(el && (e.key === 'Enter' || e.key === ' '))) return;
    e.preventDefault(); e.stopPropagation();
    if (quitter) fermer(bulle.contains(document.activeElement));
    else if (!e.repeat) basculer(el);
  }, true);
  bulle.querySelector('button').onclick = () => fermer(true);
  addEventListener('resize', placer);
  addEventListener('scroll', placer, true);
  window.visualViewport?.addEventListener('resize', placer);
  window.visualViewport?.addEventListener('scroll', placer);
  return { actualiser, cacherDepuis(id) { if (ancre && $(id).contains(ancre)) fermer(); } };
})();

export function montrer(id, oui = true) {
  $(id).classList.toggle('cache', !oui);
  if (!oui && (id === 'hud' || id === 'bilan')) interetsUI?.cacherDepuis(id);
  if (id === 'hud') $('nav')?.classList.toggle('cache', oui); // la barre de navigation disparaît en partie
  if (id === 'hud') $('quitter').classList.toggle('cache', !oui); // le bouton Abandonner / Quitter suit le HUD
}
export { son };

// Effets d'une pièce en unités réelles (« 💥 +7 % de chance de critique »)
function modsHtml(niveaux) { // 21/12 : effets arrondis à rien masqués (effetVisible) ; ancien : __FICHE_PIECE_AVANT
  const txt = (k, v) => globalThis.__FICHE_PIECE_AVANT ? effet(k, v) : effetVisible(k, v);
  return Object.entries(niveaux).filter(([k, v]) => STAT[k] && txt(k, v) != null).map(([k, v]) => // stat inconnue (retirée) : ignorée au lieu de planter
    `<span class="mod ${v > 0 ? 'plus' : 'moins'}" title="${STAT[k].nom}">${STAT[k].icone} ${esc(txt(k, v))}</span>`).join('');
}

let aBannir = null; // bannissement en attente de confirmation (2e clic), hors de la boutique qui se redessine
// 7/12 (Louis : « trop d'informations, il faut que ça aille vite ») : la carte ne montre que les STATS ; l'histoire de la pièce
// s'ouvre en touchant ℹ️ (et reste dans la loupe 🔍).
function carteHtml(p, k = 1) {
  const r = RARETES[p.rarete];
  return `<div class="rar" style="color:${r.couleur}">${r.nom}</div><div class="nom"><b>${esc(p.nom)}</b>${k > 1 ? ` <span class="niv-badge">niv ${k}</span>` : ''}<button class="info-piece" title="L'histoire de la pièce">ℹ️</button></div>
    <div class="mods">${modsHtml(niveauxPiece(p, k))}</div><div class="desc cache">${esc(p.desc)}</div>`;
}

// Tableau de TOUTES les stats (celles du jeu 1), avec niveau et valeur réelle ; « apres » = aperçu d'un changement
// Les stats en barres qui se remplissent (0 = vide, à fond = très haut). Survol : la valeur réelle et le niveau.
// Pouvoirs (stats spéciales) : vides tant qu'on ne les a pas.
// Barres : 1 % = le pire assortiment de pièces possible pour cette stat, 100 % = le meilleur assortiment au niveau max
// (calculés sur toutes les combinaisons, voir BORNES). Les pouvoirs (stats spéciales) sont vides tant qu'on ne les a pas.
// 8/12 (Louis : « aucune stat ne doit avoir de max ») : AU-DELÀ du meilleur assortiment (achats en partie), la barre n'est plus
// bloquée : l'échelle s'agrandit (la barre reste entière), un trait marque l'ancien maximum et la barre brille (classe « deborde »).
const calcul = niv => bornerPhysique(calculer(niv)); // 29/12 : la valeur que la physique lit vraiment (points négatifs compris)
const pctStat = (st, n) => {
  const { min, max } = BORNES[st.id];
  if (st.special) return max > 0 ? Math.max(0, n / max) : 0;
  return max > min ? Math.max(0.01, 0.01 + 0.99 * (n - min) / (max - min)) : 0.5;
};
const echelle = (...p) => Math.max(100, ...p); // en % : 100 tant qu'on ne dépasse pas le meilleur assortiment
const repere = S => S > 100 ? `<s class="ancien-max" style="left:${100 * 100 / S}%"></s>` : '';
// Infobulle INSTANTANÉE sur les barres de stats (3/12, Louis) : survol à la souris, appui sur téléphone
(() => {
  const b = document.createElement('div'); b.id = 'infobulle'; b.className = 'cache'; document.body.appendChild(b);
  const montrerInfo = (el, x, y) => {
    const [tete, ...reste] = el.dataset.info.split('\n');
    b.innerHTML = `<b>${esc(tete)}</b>${reste.length ? `<div>${esc(reste.join(' '))}</div>` : ''}`; b.classList.remove('cache');
    const r = b.getBoundingClientRect(), px = Math.min(innerWidth - r.width - 8, Math.max(8, x + 14)), py = y + 16 + r.height > innerHeight ? y - r.height - 10 : y + 16;
    b.style.left = px + 'px'; b.style.top = py + 'px';
  };
  document.addEventListener('pointermove', e => { const el = e.target.closest?.('.sb[data-info]'); if (el && e.pointerType === 'mouse') montrerInfo(el, e.clientX, e.clientY); else if (e.pointerType === 'mouse') b.classList.add('cache'); });
  document.addEventListener('pointerdown', e => { const el = e.target.closest?.('.sb[data-info]'); if (el && e.pointerType !== 'mouse') montrerInfo(el, e.clientX, e.clientY); else if (e.pointerType !== 'mouse') b.classList.add('cache'); });
})();
// 17/12 soir (Louis : icônes maison 3D néon partout) : stats qui ont leur icône Blender (outils/blender/icones/icones_stats.py).
// Seulement dans la liste des stats (ailleurs, ces emojis ont d'autres sens). Anciens emojis : globalThis.__ICONES_STATS_EMOJI = true
const STATS_MAISON = new Set(['endurance', 'diametre', 'poids', 'lames', 'equilibre', 'puissance', 'prime', 'combo', 'chance', 'tirelire',
  'glisse', 'inertie', 'rebond', 'critique', 'blocage', 'feu', 'arc', 'toile', 'laser', 'souffle', 'tornade', 'elan', 'precision', 'multi', 'nid', 'vitalite', 'veine']); // lot 2 (17/12 soir) : les 27 stats
const iconeStat = st => (STATS_MAISON.has(st.id) && !globalThis.__ICONES_STATS_EMOJI ? `<img class="ico ico-maison" src="assets/icones-maison/stats/128/${st.id}.png" alt="${st.icone}" draggable="false">` : st.icone);
export function tableauStats(niv, nivApres = null, valeurs = false) {
  const v = calcul(niv), w = nivApres ? calcul(nivApres) : null;
  const x = w || v, t = tempsRotation(x), vir = n => String(Math.round(n * 10) / 10).replace('.', ',');
  const alerte = t < 4 ? `<div class="alerte">⚠️ Toupie très instable : ${vir(t)} s de rotation seulement.</div>` : '';
  // 4/12 (modèle « tours par minute ») : vitesse de départ, perte par seconde, seuil de chute et Endurance calculée
  const rpm = `<div class="rpm-resume" title="${esc('Rotation sans contact\nDépart ' + Math.round(x.tours) + ' tr/min, perd ' + vir(x.perte * 100) + ' % de sa vitesse de départ par seconde, tombe sous ' + Math.round(x.seuilChute * 100) + ' % : Endurance = (100 − ' + Math.round(x.seuilChute * 100) + ') ÷ ' + vir(x.perte * 100) + ' = ' + vir(t) + ' s.')}">🌀 <b>${Math.round(x.tours)}</b> tr/min · −${vir(x.perte * 100)} %/s · chute à ${Math.round(x.seuilChute * 100)} % · 🔋 <b>${vir(t)} s</b></div>`;
  return alerte + rpm + GROUPES.map(g => `<div class="groupe g-${g.id}"><h3>${g.icone} ${g.nom}</h3>` + STATS.filter(st => st.groupe === g.id).map(st => {
    const a = niv[st.id] || 0, b = nivApres ? nivApres[st.id] || 0 : a;
    const pa0 = pctStat(st, a) * 100, pb0 = pctStat(st, b) * 100, S = echelle(pa0, pb0), pa = pa0 * 100 / S, pb = pb0 * 100 / S, lo = Math.min(pa, pb), hi = Math.max(pa, pb);
    const dette = detteStat(st.id, nivApres || niv), titre = `${st.nom} : ${st.fmt(w || v)} (total : ${b > 0 ? '+' : ''}${nb(b)} points)\n${dette ? `Au minimum : encore ${nb(dette, 1)} points pour remonter.\n` : ''}${st.desc}`; // 29/12 : vrai total, même négatif
    const neg = dette > 0 || (st.id === 'precision' && (w || v).parfait <= 0); // 8/12 : Précision négative = aucun lancer parfait
    return `<div class="sb ${st.special && !a && !b ? 'vide' : ''} ${neg ? 'negatif' : ''}" data-stat="${st.id}" data-info="${esc(titre)}">
      <span class="ic">${iconeStat(st)}</span><span class="n">${st.nom}</span>
      <span class="barre-stat ${S > 100 ? 'deborde' : ''}"><i style="width:${lo}%"></i>${repere(S)}${hi > lo ? `<b class="${pb > pa ? 'plus' : 'moins'}" style="left:${lo}%;width:${hi - lo}%"></b>` : ''}</span>${valeurs ? `<span class="val">${esc(valCourte(st, w || v))}</span>` : ''}</div>`;
  }).join('') + '</div>').join('');
}

// 3/12 (Louis) : valeur COURTE écrite à droite de la barre (la phrase complète reste dans l'infobulle)
// 9/12 (relecture critique) : chaque valeur courte dit ce qu'elle mesure ; une valeur qui BAISSE en bien porte un mot (« perd », « chute à », « choc »)
const pcC = x => `${nb(x * 100)} %`, sgPc = x => `${x >= 0 ? '+' : '−'}${nb(Math.abs(x) * 100)} %`;
const COURT = {
  endurance: s => `perd ${nb(s.perte * 100)} %/s`, puissance: s => `${Math.round(s.tours).toLocaleString('fr-FR')} tr/min`, glisse: s => s.perteDepl < 0 ? `−${pcC(-s.perteDepl)}/s : accélère` : `perd ${pcC(s.perteDepl)}/s`,
  lames: s => !globalThis.__MULTIPLICATIONS_27_12 ? `${s.lames >= 1 ? '+' : '−'}${nb(Math.abs(plusCoupLames(s).gobelin), 2)} dégâts` /* 27/12 : par coup sur un gobelin */ : `${sgPc(s.lames - 1)} dégâts`, inertie: s => s.inertie <= 1 ? `−${pcC(1 - partRecue(s))} reçus` : `+${pcC(partRecue(s) - 1)} reçus`, // 9/12 : % de réduction des dégâts reçus equilibre: s => `chute à ${pcC(s.seuilChute)}`,
  deploie: s => s.deploie ? `+${nb(s.deploie * 100)} cm` : '—', // 27/12 : portée des Lames déployables (lancer normal à fond)
  amplification: s => !s.amplification ? '—' : globalThis.__MULTIPLICATIONS_27_12 ? `+${pcC(s.amplification)}` : `+${nb(s.amplification, 2)} ${s.amplification >= 2 ? 'dégâts' : 'dégât'}`, // 27/12 (valeurs fixes : dégâts ajoutés, contre un gobelin)
  pouce: s => s.pouce > 0 ? (globalThis.__POUCE_AVANT_27_12 ? `${pcC(s.pouce)} du lancer` : globalThis.__POUCE_ELAN_LANCER_27_12 ? `${pcC(s.pouce)} de l'élan` : `+${nb(CONCRET.pouce.v(s))} cm/s`) : '—', // 26/12 ; 27/12 : « 30 % de l'élan de base » est coupé dans le panneau 📊 : la vitesse ajoutée, le % est dans l'infobulle
  rebond: s => `garde ${pcC(s.vitesseBord)}`, precision: s => `zone ${pcC(Math.max(0, s.parfait))}`, // 8/12 : vitesse gardée sur un bord normal
  critique: s => s.crit ? (s.critMult > 2 ? `crit ×${nb(s.critMult, 2)}` /* 18/12 : au-delà de 100 % */ : `${pcC(s.crit)} chance`) : '—', blocage: s => s.blocage ? `${s.blocage < 1 ? nb(Math.min(99.9, s.blocage * 100)) + ' %' : '100 %'} bloqués` : '—', // 16/12 nuit : jamais « 100 % » affiché tant qu'un coup peut passer (99,96 % s'arrondissait à 100)
  feu: s => s.feu ? globalThis.__FEU_AVANT_26_12 ? `brûle ${pcC(s.feu)}` : globalThis.__FEU_FIXE_26_12 ? `${nb(s.feuDuree)} s` : `${nb(FEU_REF.gobelin * forceFeu(s), 1)} dégâts/s, ${nb(s.feuDuree)} s` : '—', arc: s => s.arc ? `${pcC(s.arc)} dégâts` : '—', laser: s => s.laser ? `${pcC(s.laser)} dégâts` : '—',
  toile: s => s.toile ? `force ×${nb(s.toile * (globalThis.__TOILE_AVANT_26_12 ? 1 : Math.max(0, s.lames)))}` : '—', souffle: s => s.souffle ? `+${pcC(s.souffle)}` : '—', tornade: s => s.tornade ? `${nb((s.tornadeRayon - 0.046) * 100)} cm` : '—',
  pouces: s => `${s.pouces || 1} par lancer`,
  multi: s => `${s.toupies} toupie${s.toupies > 1 ? 's' : ''}`, nid: s => `${nb(Math.max(GOBELINS_MINI, 10 + (s.nid || 0)))} gobelin${10 + (s.nid || 0) >= 2 ? 's' : ''}`, prime: s => !globalThis.__MULTIPLICATIONS_27_12 ? `${s.primePlus < 0 ? '−' : '+'}${nb(Math.abs(s.primePlus), 2)} 💰` /* 27/12 : valeurs fixes ; 29/12 : jamais « +−0,74 » */ : `${sgPc(s.prime - 1)} 💰`,
  combo: s => !globalThis.__MULTIPLICATIONS_27_12 ? `+${nb(s.comboPlus, 2)} 💰/cafard` /* 27/12 */ : `+${pcC(s.comboBonus)}/cafard`, tirelire: s => `${pcC(s.tauxInteret)}/manche`,
  chance: s => s.chanceDore ? `${pcC(s.chanceDore)} dorés` : '—', veine: s => `${valCourteBrute('veine', s)} rares`,
};
const valCourteBrute = (id, v) => { const m = (STAT[id]?.fmt(v) || '').match(/\d[\d\s ,.]*\s?%/); return m ? m[0].trim() : '—'; };
export const valCourte = (st, v) => { if (COURT[st.id]) return COURT[st.id](v); const t = st.fmt(v); const m = t.match(/[−+×]?\d[\d\s ,.]*(\s?(%|s\b|cm\/s|cm|g\b|tr\/min))?/); return (m ? m[0].trim() : t).replace(/(\d)\.(\d)/g, '$1,$2'); }; // 7/12 : virgule française partout
// Tableau de duel : une ligne par stat, ta barre (côté feu) et celle de l'adversaire (côté acier), chiffres à droite des barres
export function tableauDuel(nivA, nivB, nomA, nomB) {
  const va = calcul(nivA), vb = calcul(nivB);
  const barre = (st, n, v, cls, mieux, S = echelle(pctStat(st, n) * 100)) => `<span class="barre-stat ${cls} ${S > 100 ? 'deborde' : ''}"><i style="width:${pctStat(st, n) * 100 * 100 / S}%"></i>${repere(S)}</span><span class="val ${mieux ? 'mieux' : ''}">${esc(valCourte(st, v))}</span>`;
  return `<div class="duo-tete"><span></span><span class="moi">🔥 ${esc(nomA)}</span><span class="lui">⚙️ ${esc(nomB)}</span></div>` +
    GROUPES.map(g => `<div class="groupe g-${g.id}"><h3>${g.icone} ${g.nom}</h3>` + STATS.filter(st => st.groupe === g.id).map(st => {
      const a = nivA[st.id] || 0, b = nivB[st.id] || 0;
      if (st.special && !a && !b) return '';
      const info = `${st.nom}\nToi : ${st.fmt(va)}\n${nomB} : ${st.fmt(vb)}\n${st.desc}`;
      return `<div class="sb duo" data-info="${esc(info)}"><span class="ic">${st.icone}</span><span class="n">${st.nom}</span>${barre(st, a, va, 'moi', a > b)}${barre(st, b, vb, 'lui', b > a)}</div>`;
    }).join('') + '</div>').join('');
}

// ---------------------------------------------------------------- Atelier
const nivMax = (save, id) => Math.min(nivMaxPiece(PIECE[id]), save.collection[id] || 0);
const nivDe = (save, id) => Math.min(nivMax(save, id), save.niveauxPieces[id] || 1) || 1;

// onSelection(onglet, slot) : prévient la vue 3D (vue éclatée, zoom) ; onEquipe(slot) : une pièce vient de changer
// Ce que font les bords de chaque terrain, en chiffres (valeurs lues dans physics.js : ce qui est affiché est ce qui se passe)
const pc = x => Math.round(x * 100);
function statsBords(id) {
  const st = id === 'rebond' ? [['🤸', 'La toupie ACCÉLÈRE à chaque bande (+5 %, davantage avec ta stat Rebond)', 'plus'], ['🔄', 'Perte de rotation au rebond (réduite par ta stat Rebond)', 'moins'], ['⬛', 'Arène carrée', '']]
    : id === 'collant' ? [['🐌', `Vitesse −${100 - pc(BORDS.collantVitesse)} % au contact`, 'moins'], ['🔄', `−${pc(BORDS.collantRotation)} % de rotation par contact`, 'moins'], ['🏓', 'Ta stat Rebond limite ces deux pertes', 'plus']]
    : id === 'cuve' ? [['🥣', 'Pente vers le centre : les toupies se rejoignent', ''], ['↩️', 'Bords ordinaires (stat Rebond)', '']]
    : [['↩️', 'Vitesse gardée au rebond = ta stat Rebond (75 % de base)', ''], ['🔄', `−${String(BORDS.neutreRotation * 100).replace('.', ',')} % de rotation par rebond (moins avec ta stat Rebond)`, 'moins']];
  return `<span class="bords">${st.map(([i, t, c]) => `<span class="pastille ${c}">${i} ${t}</span>`).join('')}</span>`;
}
export function creerAtelier(save, { onChange, onJouer, onBoite, onSelection = () => {}, onEquipe = () => {}, onBureau = () => {}, onAller = () => {} }) {
  // 26/12 (Louis, étape 2 : atelier plus clair) : pièce équipée marquée et en tête, panneau « Montage » toujours visible,
  // stats plus compactes. Ancien atelier : globalThis.__ATELIER_AVANT
  const clair = () => !globalThis.__ATELIER_AVANT;
  const marqueEq = '<span class="marque-equipee">✓ Équipée</span>';
  const enTete = (liste, de = x => x) => clair() ? [...liste].sort((a, b) => (save.equipe[de(b).slot] === de(b).id) - (save.equipe[de(a).slot] === de(a).id)) : liste;
  function rendreMontage() {
    const m = $('montage'); if (!m) return;
    const eq = save.equipe, T = TERRAIN[save.terrain] || TERRAIN.aucun;
    const bouton = (id, icone, nom, rar, titre, on) => `<button class="mt ${on ? 'on' : ''}" data-aller="${id}" style="--rar:${rar}" title="${esc(titre)}" aria-label="${esc(titre)}"><span class="mi">${icone}</span><span class="mn">${esc(nom)}</span></button>`;
    m.innerHTML = '<div class="montage-tete">🧩 Montage</div><div class="montage-liste">' + SLOTS.map(s => { const p = PIECE[eq[s.id]];
      return bouton(s.id, s.icone, p.nom, RARETES[p.rarete].couleur, s.nom + ' : ' + p.nom, s.id === slotChoisi); }).join('')
      + bouton('terrain', T?.icone || '🏟️', T?.nom || 'Terrain', '#3d2e22', 'Terrain : ' + (T?.nom || ''), onglet === 'terrain') + '</div>';
  }
  let onglet = 'toupie', slotChoisi = null, apercu = null; // apercu : { id, niv }
  // Recherche (3/12, Louis) : taper une stat (« endurance ») ou cliquer sur une barre de stat → toutes les pièces qui la modifient
  let recherche = '';
  const sansAccent = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  // Toujours les 5 niveaux : ceux pas encore débloqués sont grisés (un exemplaire de plus = un niveau de plus)
  function chipsNiveaux(p) {
    const k = nivDe(save, p.id), max = nivMax(save, p.id);
    return estDepart(p.id) ? `<div class="petit">Pièce de départ</div>` : `<div class="chips">Niveau : ${Array.from({ length: nivMaxPiece(p) }, (_, i) => i + 1).map(n => n <= max
        ? `<span class="chip ${n === k ? 'on' : ''}" data-piece="${p.id}" data-niv="${n}" title="Tout ×${multiplicateurNiveau(n)}">${n}</span>`
        : `<span class="chip verrou" title="Niveau ${n} : il faut ${n} exemplaires de cette pièce (boîtes mystère)">🔒${n}</span>`).join('')}
      <span class="petit" title="${save.collection[p.id]} exemplaire${save.collection[p.id] > 1 ? 's' : ''} ; niveau ${k} : tout ×${multiplicateurNiveau(k)}">×${multiplicateurNiveau(k)}</span></div>`;
  }
  function resultatsRecherche() {
    const q = sansAccent(recherche);
    const avant = globalThis.__RECHERCHE_AVANT; // 18/12 (étape 6) : recherche corrigée → statsRecherche / piecesRecherche (stats.js)
    const stats = avant ? STATS.filter(st => sansAccent(st.nom).includes(q) || st.id.includes(q)) : statsRecherche(recherche);
    const ids = new Set(stats.map(st => st.id));
    const trouve = (avant ? PIECES.map(p => {
      const n = niveauxPiece(p, 1), cle = Object.keys(n).find(k => ids.has(k));
      return cle ? { p, v: n[cle], st: STAT[cle] } : sansAccent(p.nom).includes(q) ? { p, v: 0, st: null } : null;
    }).filter(Boolean) : piecesRecherche(recherche, PIECES.filter(p => pieceVisible(p, save)))).sort((a, b) => b.v - a.v)
      // 4/12 (Louis) : rangé par type de pièce. Dans un emplacement ouvert (ex. Couronne), seules les pièces de cet emplacement ;
      // sinon, toutes, groupées par emplacement de l'onglet en cours (Toupie : base, couronne, pointe, âme ; Lanceur : engrenage, ressort)
      .filter(r => slotChoisi ? r.p.slot === slotChoisi : SLOTS.find(sl => sl.id === r.p.slot)?.groupe === onglet);
    const possedees = trouve.filter(r => save.collection[r.p.id]), manquent = trouve.length - possedees.length;
    const slotsVus = SLOTS.filter(sl => trouve.some(r => r.p.slot === sl.id));
    const ou = slotChoisi ? SLOTS.find(sl => sl.id === slotChoisi) : null;
    const tete = `<button class="retour-menu retour-recherche">← Retour</button><h3>🔎 ${esc(stats.length === 1 ? stats[0].icone + ' ' + stats[0].nom : recherche)}${ou ? ` · ${ou.icone} ${esc(ou.nom)}` : ''}</h3>
      <div class="petit">${possedees.length} pièce${possedees.length > 1 ? 's' : ''} trouvée${possedees.length > 1 ? 's' : ''} dans ta collection${manquent ? ` · ${manquent} encore à trouver (en gris)` : ''} — bonus d'abord, puis malus. Clique sur une pièce pour l'équiper.</div>`;
    const carte = ({ p, v, st }) => {
      const a = !!save.collection[p.id], k = a ? nivDe(save, p.id) : 1;
      const badge = st ? `<span class="res-stat ${v > 0 ? 'plus' : 'moins'}">${st.icone} ${v > 0 ? 'bonus' : 'malus'}</span>` : '';
      return `<div class="carte ${a ? '' : 'manquante'} ${save.equipe[p.slot] === p.id ? 'equipee' : ''}" ${a ? `data-piece="${p.id}" data-niv="${k}"` : ''} style="--rar:${RARETES[p.rarete].couleur}">
        <div class="petit">${SLOTS.find(s => s.id === p.slot).icone} ${SLOTS.find(s => s.id === p.slot).nom}${badge}${a ? '' : ' · 🔒 pas encore trouvée'}${clair() && save.equipe[p.slot] === p.id ? marqueEq : ''}</div>${carteHtml(p, k)}${a ? chipsNiveaux(p) : ''}
        <button class="loupe" data-inspecter="${p.id}" title="Voir la pièce en grand">🔍</button></div>`;
    };
    if (!trouve.length) return tete + `<p class="petit">Aucune pièce ${ou ? `de type ${esc(ou.nom.toLowerCase())} ` : ''}ne correspond.</p>`;
    return tete + slotsVus.map(sl => `${slotChoisi ? '' : `<h4 class="res-groupe">${sl.icone} ${esc(sl.nom)}</h4>`}${enTete(trouve.filter(r => r.p.slot === sl.id), r => r.p).map(carte).join('')}`).join('');
  }

  function rendre() {
    const eq = save.equipe;
    $('atelier').classList.toggle('atelier-clair', clair()); rendreMontage();
    document.querySelectorAll('#onglets [data-onglet]').forEach(b => b.classList.toggle('on', b.dataset.onglet === onglet));
    document.querySelectorAll('#onglets [data-onglet]').forEach(b => { // 13/12 : point rouge sur l'onglet qui contient une pièce pas encore vue
      let d = b.querySelector('.point-rouge'); if (!d) { d = document.createElement('b'); d.className = 'point-rouge'; b.style.position = 'relative'; b.appendChild(d); }
      d.classList.toggle('cache', !(save.nouveau || []).some(id => SLOTS.find(s => s.id === PIECE[id]?.slot)?.groupe === b.dataset.onglet)); d.style.top = '4px'; d.style.right = '6px'; });
    montrer('zonePieces', onglet !== 'terrain' && onglet !== 'skins' && onglet !== 'emotes'); montrer('zoneEmotes', onglet === 'emotes'); if (onglet === 'emotes') rendreBanque(save, sauver); // 17/12 soir : banque d'émoticônes
    montrer('zoneTerrain', onglet === 'terrain');
    montrer('zoneSkins', onglet === 'skins');
    $('consigne').textContent = recherche.trim() && onglet !== 'terrain' && onglet !== 'skins' ? 'Recherche : clique sur une pièce pour l\'équiper' : onglet === 'terrain' ? 'Ton terrain pour les duels' : onglet === 'skins' ? 'Le skin porté par chaque pièce de ce build' : slotChoisi ? '' : 'Choisis une pièce à changer';
    if (onglet === 'skins') rendreSkins(save, eq);
    if (onglet === 'emotes') $('consigne').textContent = 'Tes émoticônes pour les parties';
    // Une pièce ouverte : la liste des pièces remplace les emplacements, jusqu'au bouton Retour
    montrer('slots', !slotChoisi);
    montrer('onglets', !slotChoisi);
    document.getElementById('atelier').classList.toggle('piece-ouverte', !!slotChoisi);
    for (const o of ['toupie', 'lanceur', 'terrain', 'skins']) document.getElementById('atelier').classList.toggle('onglet-' + o, onglet === o); // couleur de l'onglet
    $('slots').innerHTML = SLOTS.filter(s => s.groupe === onglet).map(s => {
        const p = PIECE[eq[s.id]], k = nivDe(save, p.id);
        const aVoir = (save.nouveau || []).some(id => PIECE[id]?.slot === s.id);
        return `<button class="slot g-${s.groupe} ${s.id === slotChoisi ? 'choisi' : ''}" data-slot="${s.id}" style="--rar:${RARETES[p.rarete].couleur}">
          ${aVoir ? '<b class="point-rouge"></b>' : ''}<div class="lib">${s.icone} ${s.nom}</div><div class="nom" style="color:${RARETES[p.rarete].couleur}">${clair() ? '<span class="coche-eq" title="Équipée">✓</span>' : ''}${esc(p.nom)}${k > 1 ? ` <span class="niv-badge">niv ${k}</span>` : ''}</div>${save.skins?.[p.id]?.includes(save.skinsChoisis?.[p.id])
            ? `<span class="skin-puce on" data-skin-slot="${p.id}" title="Skin porté : à changer dans l'onglet ✨ Skins">✨ ${esc(nomSkin(p.id, save.skinsChoisis[p.id]))}</span>` : ''}</button>`;
      }).join('');
    if (recherche.trim() && onglet !== 'terrain' && onglet !== 'skins') {
      montrer('slots', false); $('choix').innerHTML = resultatsRecherche(); rendreStats(); return;
    }
    const possedees = enTete(PIECES.filter(p => p.slot === slotChoisi && save.collection[p.id]));
    const slot = SLOTS.find(s => s.id === slotChoisi);
    const total = PIECES.filter(p => p.slot === slotChoisi && pieceVisible(p, save)).length;
    $('choix').innerHTML = !slot ? '' : `<button class="retour-menu retour-piece">← Retour</button>
      <h3>${slot.icone} ${slot.nom}</h3><div class="petit">${esc(slot.desc)} — ${possedees.length}/${total} trouvées</div>` + possedees.map(p => {
      const k = nivDe(save, p.id), chips = chipsNiveaux(p);
      return `<div class="carte ${eq[slotChoisi] === p.id ? 'equipee' : ''}" data-piece="${p.id}" data-niv="${k}" style="--rar:${RARETES[p.rarete].couleur}">${save.nouveau?.includes(p.id) ? '<b class="tag-nouveau">NOUVEAU</b>' : ''}${clair() && eq[slotChoisi] === p.id ? marqueEq : ''}${carteHtml(p, k)}${chips}
        <button class="loupe" data-inspecter="${p.id}" title="Voir la pièce en grand">🔍</button></div>`;
    }).join('');
    if (slot && save.nouveau?.some(id => PIECE[id]?.slot === slotChoisi)) { save.nouveau = save.nouveau.filter(id => PIECE[id]?.slot !== slotChoisi); sauver(save); } // vues : le point rouge s'éteint au prochain affichage
    rendreStats();
    $('bilanCollection').textContent = `${PIECES.filter(p => save.collection[p.id]).length}/${PIECES.filter(p => pieceVisible(p, save)).length} pièces`; // 28/12 : seules les pièces connues comptent (une sauvegarde peut en garder d'une version plus récente);
    // Boutique (7/12) : solde, prix (grisés s'il manque des écrous), stock à ouvrir, jauge de la garantie
    const nb = n => n.toLocaleString('fr-FR');
    $('soldeEcrous').textContent = `${nb(save.ecrous)} ${MONNAIE.icone}`;
    for (const [id, el] of [['paquet', 'prixPaquet'], ['carton', 'prixCarton']]) { const p = PRODUITS[id], manque = p.prix - save.ecrous;
      $(el).textContent = manque > 0 ? `Il manque ${nb(manque)} ${MONNAIE.icone}` : `${nb(p.prix)} ${MONNAIE.icone}`;
      $(el).closest('.carte-produit').classList.toggle('trop-cher', manque > 0); }
    $('stockBoites').textContent = save.boites || 'Aucune';
    $('stockTexte').textContent = save.boites ? `boîte${save.boites > 1 ? 's' : ''} à ouvrir` : 'boîte en stock';
    $('ouvrirBoite').textContent = save.boites > 1 ? `📦 Ouvrir (${Math.min(5, save.boites)})` : '📦 Ouvrir';
    $('bmStock').classList.toggle('vide', save.boites <= 0);
    const reste = GARANTIE_LEGENDAIRE - save.boitesSansLegendaire;
    $('garantie').innerHTML = `✨ Légendaire garanti ${reste <= 1 ? '<b>à la prochaine boîte</b>' : `dans <b>${reste}</b> boîtes au plus`}`;
    $('jaugeGarantie').style.width = `${Math.round(100 * save.boitesSansLegendaire / GARANTIE_LEGENDAIRE)}%`;
    const terr = TERRAINS.filter(t => t.rarete && !save.terrains.includes(t.id)).length;
    $('garantieDetail').textContent = `Pièce légendaire, coffre d'écrous${terr ? ` ou terrain de duel (${terr} à trouver)` : ''}.`;
    $('ouvrirBoite').disabled = save.boites <= 0;
    $('acheterBoite').textContent = `+1 📦 ${PRIX_BOITE} ${MONNAIE.icone}`;
    $('acheterBoite').disabled = save.ecrous < PRIX_BOITE;
    const rang = rangDe(save.rangPoints), suivant = RANGS[RANGS.indexOf(rang) + 1];
    const xpMax = xpPourNiveau(save.niveau);
    if ($('navProfil')) $('navProfil').innerHTML = `<span title="Niveau">⭐ ${save.niveau}</span><span title="${MONNAIE.nom}">${MONNAIE.icone} ${save.ecrous}</span>${save.boites ? `<span title="Boîtes à ouvrir">📦 ${save.boites}</span>` : ''}`;
    // Accueil ALLÉGÉ (2/12, Louis) : niveau + XP + écrous sur une ligne ; le rang seulement en Partie classée ;
    // les boîtes à ouvrir → pastille sur l'onglet Boutique, la collection → onglet Collection, parties/victoires → retirées de l'accueil
    $('profil').innerHTML = `
      <div class="ligne"><span>⭐ Niveau <b>${save.niveau}</b></span><span>${MONNAIE.icone} <b>${save.ecrous}</b> ${MONNAIE.nom}</span></div>
      <div class="barre xp" title="${save.xp}/${xpMax} XP — chaque niveau offre une boîte mystère"><i style="width:${(save.xp / xpMax) * 100}%"></i></div>
      ${save.mode === 'classee' && classeEnLigne() ? (RANG_ACCUEIL ? '' : ligneRangServeur(save)) : save.mode === 'classee' ? `<div class="ligne petit"><span>${rang.icone} Rang <b>${rang.nom}</b> · ${save.rangPoints} pts</span><span>${suivant ? `prochain rang : ${suivant.icone} ${suivant.nom} (${suivant.min} pts)` : 'rang maximum'}</span></div>` : ''}`;
    const navB = document.querySelector('[data-nav="boutiqueMeta"]');
    if (navB) { let b = navB.querySelector('.badge'); if (!b) { b = document.createElement('b'); b.className = 'badge'; navB.appendChild(b); } b.textContent = save.boites ? String(save.boites) : ''; b.classList.toggle('cache', !save.boites); }
    majMesCartons(save.boites); // 2/01
    const navA = document.querySelector('[data-nav="atelier"]'); // 13/12 : point rouge tant qu'une pièce obtenue n'a pas été vue
    if (navA) { let b = navA.querySelector('.point-rouge'); if (!b) { b = document.createElement('b'); b.className = 'point-rouge'; navA.appendChild(b); } b.classList.toggle('cache', !save.nouveau?.length); }
    $('modes').innerHTML = Object.entries(MODES).map(([id, m]) =>
      `<button class="mode ${save.mode === id ? 'choisi' : ''}" data-mode="${id}" title="${esc(m.desc)}">${UI2 ? `<i>${m.icone}</i><span>${m.nom.replace(/^Partie (.)/, (_, c) => c.toUpperCase())}</span>` : `${m.icone} ${m.nom}`}</button>`).join('');
    // 24/12 : accueil « la vitrine » : plaque du présentoir (build équipé ; le rang en partie classée)
    $('boutonLadder')?.classList.toggle('cache', !(save.mode === 'classee' && classeEnLigne())); // 25/12 : classement du classé
    majZoneRang(save); // 27/12 : rang et statistiques du classé
    if (UI2 && $('accueilBuild')) { $('accueilBuild').textContent = save.builds?.[save.buildActif]?.nom || ''; $('accueilRang').textContent = save.mode === 'classee' && classeEnLigne() ? (RANG_ACCUEIL ? '' : texteRangServeur()) : save.mode === 'classee' ? `${rang.icone} ${rang.nom} · ${save.rangPoints} pts` : ''; }
    $('terrains').innerHTML = TERRAINS.map(t => {
      const verrou = t.rarete && !save.terrains.includes(t.id), r = t.rarete && RARETES[t.rarete];
      return `<button class="terrain ${save.terrain === t.id ? 'choisi' : ''}" data-terrain="${t.id}" ${verrou ? 'disabled' : ''} title="${esc(t.desc)}">
        <span class="ic">${t.icone}</span><span><b>${t.nom}</b>${r ? ` <span class="rar" style="color:${r.couleur}">${r.nom}</span>` : ''}<br>
        ${t.id === 'aucun' ? `<span class="cout-terrain gratuit">💰 tu gardes tes ${PARTIE.argentSansTerrain} 💰 de départ</span>` : `<span class="cout-terrain">💸 coûte ${PARTIE.argentSansTerrain - PARTIE.argentAvecTerrain} 💰 de départ à chaque partie</span>`}
        <span class="petit">${verrou ? '🔒 lot légendaire des boîtes mystère' : esc(t.desc)}</span>${statsBords(t.id)}</span></button>`;
    }).join('');
    $('bureaux').innerHTML = BUREAUX.map(b => { const verrou = !(save.bureaux || ['bois']).includes(b.id);
      return `<button class="terrain ${(save.bureau || 'bois') === b.id ? 'choisi' : ''}" data-bureau="${b.id}" ${verrou ? 'disabled' : ''} title="${esc(b.desc)}">
        <span class="ic">${b.icone}</span><span><b>${b.nom}</b>${b.delire ? ' <span class="rar" style="color:#ff5ad6">Délirant</span>' : ''}<br><span class="petit">${verrou ? '🔒 bureau mythique, très rare dans les boîtes mystère' : esc(b.desc)}</span></span></button>`; }).join('');
    const avec = save.terrain !== 'aucun';
    // 9/12 (Louis) : bien signaler qu'un terrain fait perdre l'argent de départ
    $('terrainInfo').innerHTML = `<div class="depart-terrain ${avec ? 'avec' : ''}">${avec
      ? `💸 Terrain équipé : tu commences chaque partie avec <b>${PARTIE.argentAvecTerrain} 💰</b> au lieu de ${PARTIE.argentSansTerrain} 💰.`
      : `💰 Sans terrain : tu commences chaque partie avec <b>${PARTIE.argentSansTerrain} 💰</b>. Équiper un terrain coûte cet argent de départ.`}</div>
      Contre les gobelins, le bureau est toujours neutre.
      Si ton adversaire a aussi un terrain, c'est la <b>priorité de terrain</b> qui décide : des points achetés en partie à partir de la manche ${MANCHE_PRIORITE}, secrets pour l'adversaire. Le plus de points impose son terrain ; à égalité, bureau neutre. Les terrains sont des lots légendaires des boîtes mystère (même chance pour chacun, jamais en double).`;
  }

  function rendreStats() {
    const base = { ...save.equipe }, nivs = { ...save.niveauxPieces };
    const niv = niveauxToupie(base, {}, nivs);
    let apres = null;
    if (apercu) apres = niveauxToupie({ ...base, [PIECE[apercu.id].slot]: apercu.id }, {}, { ...nivs, [apercu.id]: apercu.niv });
    $('stats').innerHTML = $('statsGauche').innerHTML = tableauStats(niv, apres);
    // 17/12 soir (Louis : « que l'espace soit un peu plus comblé, sans trop d'informations ») : plaque sous la toupie (nom du build,
    // style et 3 chiffres clés). Ancien : globalThis.__SANS_PLAQUE
    const pl = $('plaqueBuild');
    if (pl && !globalThis.__SANS_PLAQUE) { const x = calcul(apres || niv), stl = STYLES[styleToupie(apres || niv)];
      const nom = save.builds?.[save.buildActif || 0]?.nom || 'Ma toupie';
      pl.innerHTML = `<div class="pb-nom">${esc(nom)}</div><div class="pb-style">${stl.icone} ${stl.nom}</div><div class="pb-chiffres">` +
        `<div><b>${Math.round(x.tours).toLocaleString('fr-FR')}</b><span>tr/min</span></div><div><b>${nb(tempsRotation(x))} s</b><span>de rotation</span></div><div><b>${nb(x.rayon * 200)} cm</b><span>de diamètre</span></div></div>`;
      pl.classList.remove('cache'); }
    if (recherche.trim()) { const q = sansAccent(recherche), ids = new Set(statsRecherche(recherche).map(st => st.id)); for (const el of document.querySelectorAll('#stats .sb[data-stat], #statsGauche .sb[data-stat]')) el.classList.toggle('cherche', globalThis.__RECHERCHE_AVANT ? sansAccent(STAT[el.dataset.stat]?.nom || '').includes(q) : ids.has(el.dataset.stat)); }
  }

  function equiper(id, k) {
    const slot = PIECE[id].slot;
    save.equipe[slot] = id;
    if (k) save.niveauxPieces[id] = k;
    apercu = null;
    son('achat', { volume: 0.55 }); son('toc', { volume: 0.5, hauteur: 1.6 });
    rendre(); onChange(); onEquipe(slot);
  }

  $('onglets').addEventListener('click', e => {
    const b = e.target.closest('[data-onglet]');
    if (!b || b.dataset.onglet === onglet) return;
    onglet = b.dataset.onglet; slotChoisi = null; apercu = null;
    son('choix', { volume: 0.5 }); son('toc', { volume: 0.3, hauteur: 0.8 });
    rendre(); onSelection(onglet === 'skins' ? 'ensemble' : onglet, null);
  });
  $('slots').addEventListener('click', e => {
    const sk = e.target.closest('[data-skin-slot]');
    if (sk) { // le skin porté : on va le changer dans l'onglet Skins
      e.stopPropagation(); onglet = 'skins'; slotChoisi = null; apercu = null;
      son('choix', { volume: 0.5 }); rendre(); onSelection('ensemble', null); return;
    }
    const b = e.target.closest('[data-slot]');
    if (!b) return;
    // Cliquer sur la pièce déjà ouverte la referme (retour à la vue d'ensemble)
    slotChoisi = slotChoisi === b.dataset.slot ? null : b.dataset.slot; apercu = null;
    son('choix', { volume: 0.5 }); son('toc', { volume: 0.45, hauteur: slotChoisi ? 1.25 : 0.9 });
    rendre(); onSelection(onglet, slotChoisi);
  });
  $('montage')?.addEventListener('click', e => { // 26/12 : un appui sur une pièce du montage = on va à cette pièce
    const b = e.target.closest('[data-aller]'); if (!b) return;
    const id = b.dataset.aller; recherche = ''; $('recherchePieces').value = ''; apercu = null;
    if (id === 'terrain') { onglet = 'terrain'; slotChoisi = null; } else { onglet = SLOTS.find(s => s.id === id).groupe; slotChoisi = id; }
    son('choix', { volume: 0.5 }); son('toc', { volume: 0.45, hauteur: 1.25 });
    rendre(); onSelection(onglet, slotChoisi); onAller();
  });
  const chercher = q => { recherche = q; $('recherchePieces').value = q; apercu = null; rendre(); }; // (4/12 : on reste dans l'emplacement ouvert)
  $('recherchePieces').addEventListener('input', e => { recherche = e.target.value; rendre(); });
  for (const id of ['stats', 'statsGauche']) $(id).addEventListener('click', e => {
    const b = e.target.closest('.sb[data-stat]');
    if (!b) return;
    const nom = STAT[b.dataset.stat]?.nom || '';
    son('choix', { volume: 0.4 }); chercher(sansAccent(recherche) === sansAccent(nom) ? '' : nom); // re-cliquer la même stat efface la recherche
  });
  $('choix').addEventListener('click', e => {
    const info = e.target.closest('.info-piece'); // ℹ️ : montre / cache l'histoire de la pièce, sans l'équiper
    if (info) { e.stopPropagation(); info.closest('.carte, .col-carte, div')?.parentElement?.querySelector('.desc')?.classList.toggle('cache'); son('toc', { volume: 0.35 }); return; }
    if (e.target.closest('.retour-recherche')) { son('toc', { volume: 0.45, hauteur: 0.9 }); return chercher(''); }
    const loupe = e.target.closest('[data-inspecter]');
    if (loupe) return inspecter(loupe.dataset.inspecter, { save, onEquiper: (id, k) => equiper(id, k) });
    if (e.target.closest('.retour-piece')) { // on referme : la pièce revient, on revoit tous les emplacements
      slotChoisi = null; apercu = null;
      son('toc', { volume: 0.45, hauteur: 0.9 });
      rendre(); onSelection(onglet, null);
      return;
    }
    const chip = e.target.closest('.chip');
    if (chip) return equiper(chip.dataset.piece, +chip.dataset.niv);
    const b = e.target.closest('.carte[data-piece]');
    if (b) equiper(b.dataset.piece);
  });
  $('choix').addEventListener('pointerover', e => {
    const b = e.target.closest('[data-niv]');
    const ap = b ? { id: b.dataset.piece, niv: +b.dataset.niv } : null;
    if (JSON.stringify(ap) !== JSON.stringify(apercu)) { apercu = ap; rendreStats(); }
  });
  $('choix').addEventListener('pointerleave', () => { apercu = null; rendreStats(); });
  $('modes').addEventListener('click', e => {
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    save.mode = b.dataset.mode; son('choix', { volume: 0.5 }); rendre(); onChange();
  });
  $('terrains').addEventListener('click', e => {
    const b = e.target.closest('[data-terrain]');
    if (!b || b.disabled) return;
    const avant = save.terrain; save.terrain = b.dataset.terrain; son('choix', { volume: 0.5 }); son('toc', { volume: 0.4, hauteur: 0.7 }); rendre(); onChange(); onEquipe('terrain');
    if (avant === 'aucun' && save.terrain !== 'aucun') bandeau('💸 Terrain équipé', `Tu commenceras tes parties avec ${PARTIE.argentAvecTerrain} 💰 au lieu de ${PARTIE.argentSansTerrain} 💰`, 2600);
    else if (avant !== 'aucun' && save.terrain === 'aucun') bandeau('💰 Sans terrain', `Tu retrouves tes ${PARTIE.argentSansTerrain} 💰 de départ`, 2000);
  });
  $('zoneSkins').addEventListener('click', e => {
    const c = e.target.closest('[data-skin-piece]');
    if (!c) return;
    save.skinsChoisis ||= {};
    if (c.dataset.fam) save.skinsChoisis[c.dataset.skinPiece] = c.dataset.fam; else delete save.skinsChoisis[c.dataset.skinPiece];
    son('choix', { volume: 0.5 }); dispatchEvent(new Event('tc2-skins')); rendre();
  });
  $('bureaux').addEventListener('click', e => {
    const b = e.target.closest('[data-bureau]');
    if (!b || b.disabled) return;
    save.bureau = b.dataset.bureau; son('choix', { volume: 0.5 }); rendre(); onChange(); onBureau(save.bureau);
  });
  $('jouer').addEventListener('click', onJouer);
  $('ouvrirBoite').addEventListener('click', onBoite);
  $('acheterBoite').addEventListener('click', () => {
    if (acheterBoite(save)) { son('piece'); rendre(); onChange(); } else son('refus');
  });
  rendre();
  return { rendre, etat: () => ({ onglet, slot: slotChoisi }) };
}

// ---------------------------------------------------------------- Collection : tout ce qu'on possède (et ce qui manque)
let collectionBranchee = false, colFiltre = 'tout', colOnglet = 'tout', colSave = null;
const ORDRE_RARETE = Object.keys(RARETES);
// Bonus et malus d'une pièce en petites pastilles (icône de la stat + valeur au niveau 1)
const pastilles = p => Object.entries(niveauxPiece(p, 1)).filter(([, v]) => v).sort((a, b) => b[1] - a[1])
  .map(([s, v]) => `<span class="pastille ${v > 0 ? 'plus' : 'moins'}" title="${esc(STAT[s]?.nom || s)}">${STAT[s]?.icone || ''}${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}</span>`).join('');
const barre = (n, t) => `<span class="col-barre"><i style="width:${t ? Math.round(100 * n / t) : 0}%"></i></span><span class="col-compte">${n}/${t}</span>`;
// Skin mythique d'une pièce : nom, famille, et bouton pour le porter ou non (purement visuel)
function skinCarte(p) {
  if (!SKINS[p.id]) return '';
  const a = colSave.skins?.[p.id] || [], n = Object.keys(FAMILLES).length;
  if (!a.length) return `<span class="skin-manque" title="Un doublon de cette pièce au niveau 5 donne un skin aléatoire">✨ ${(colSave.collection[p.id] || 0) >= nivMaxPiece(p) ? `0/${n} skins` : `🔒 skins au niveau ${nivMaxPiece(p)}`}</span>`;
  return `<span class="skin-ok">✨ <b>${a.length}/${n}</b> ${a.map(f => FAMILLES[f].icone).join('')}</span>`;
}
// Atelier, onglet ✨ Skins : pour chaque pièce du build, le skin porté (choix parmi les familles gagnées)
function rendreSkins(save, eq) {
  const n = Object.keys(FAMILLES).length;
  $('zoneSkins').innerHTML = `<p class="petit">Un skin se gagne avec un <b>doublon d'une pièce déjà au niveau 5</b> (5 exemplaires) dans une boîte mystère : un skin aléatoire de cette pièce, parmi ${n} familles. Purement visuel ; 4 pièces de toupie de la même famille = set (aura et feu d'artifice).</p>`
    + SLOTS.map(s => {
      const p = PIECE[eq[s.id]], a = save.skins?.[p.id] || [], porte = save.skinsChoisis?.[p.id], ex = save.collection[p.id] || 0;
      const nm = nivMaxPiece(p), chips = !SKINS[p.id] ? `<span class="petit">Cette pièce n'a pas de skin</span>` /* 27/12 : 7 pièces des Lames déployables, sans skin */ : ex < nm ? `<span class="petit">🔒 Pièce au niveau ${nm} requise (${Math.min(ex, nm)}/${nm} exemplaires)</span>`
        : `<button class="chip-skin ${a.includes(porte) ? '' : 'on'}" data-skin-piece="${p.id}" data-fam="">Aucun</button>` + Object.entries(FAMILLES).map(([f, F]) => a.includes(f)
          ? `<button class="chip-skin ${porte === f ? 'on' : ''}" data-skin-piece="${p.id}" data-fam="${f}" title="${esc(nomSkin(p.id, f))}">${F.icone} ${esc(nomSkin(p.id, f))}</button>`
          : `<span class="chip-skin verrou" title="${F.nom} : pas encore gagné">🔒 ${F.icone}</span>`).join('');
      return `<div class="ligne-skin g-${s.groupe}"><div class="lib">${s.icone} ${s.nom} · <b>${esc(p.nom)}</b> ${SKINS[p.id] ? `<span class="petit">${a.length}/${n}</span>` : ''}</div><div class="chips-skin">${chips}</div></div>`;
    }).join('');
}
export function rendreCollection(save) {
  colSave = save;
  if (!collectionBranchee) {
    collectionBranchee = true;
    $('collectionContenu').addEventListener('click', e => {
      const sk = e.target.closest('[data-skin]');
      if (sk) return; // (les skins se choisissent dans l'atelier, onglet ✨ Skins)
      const c = e.target.closest('[data-inspecter]');
      if (c) inspecter(c.dataset.inspecter, { save: colSave });
    });
    $('collectionOutils').addEventListener('click', e => {
      const b = e.target.closest('[data-filtre],[data-onglet]');
      if (!b) return;
      if (b.dataset.filtre) colFiltre = b.dataset.filtre; else colOnglet = b.dataset.onglet;
      rendreCollection(colSave);
    });
  }
  const aMoi = p => !!save.collection[p.id], LISTE = PIECES.filter(p => pieceVisible(p, save)); // 28/12 : sans les pièces retirées du tirage que le joueur n'a pas
  const possede = LISTE.filter(aMoi).length, terrainsR = TERRAINS.filter(t => t.rarete);
  $('collectionTotal').innerHTML = `${barre(possede, LISTE.length)} pièces · <b>${save.terrains.length}/${terrainsR.length}</b> terrains · ✨ <b>${Object.values(save.skins || {}).reduce((t, a) => t + (a?.length || 0), 0)}/${NB_SKINS}</b> skins`;
  const onglets = [{ id: 'tout', icone: '📚', nom: 'Tout' }, ...SLOTS, { id: 'terrains', icone: '🏟️', nom: 'Terrains' }];
  $('collectionOutils').innerHTML = `<div class="col-onglets">${onglets.map(o => {
      const liste = o.id === 'tout' ? LISTE : LISTE.filter(p => p.slot === o.id);
      const c = o.id === 'terrains' ? `${save.terrains.length}/${terrainsR.length}` : `${liste.filter(aMoi).length}/${liste.length}`;
      return `<button class="${colOnglet === o.id ? 'on' : ''}" data-onglet="${o.id}">${o.icone} <span>${o.nom}</span> <small>${c}</small></button>`;
    }).join('')}</div>
    <div class="col-filtres">${[['tout', 'Toutes'], ['moi', 'Possédées'], ['manque', 'À trouver']].map(([f, n]) => `<button class="${colFiltre === f ? 'on' : ''}" data-filtre="${f}">${n}</button>`).join('')}</div>`;
  const garder = p => colFiltre === 'tout' || (colFiltre === 'moi') === aMoi(p);
  const carte = p => {
    const n = save.collection[p.id] || 0, r = RARETES[p.rarete];
    if (!n) return `<div class="col-carte manque" style="--rar:${r.couleur}" title="Se trouve dans les boîtes mystère">
      <span class="rar">${r.nom}</span><b>???</b><span class="petit">à trouver</span></div>`;
    const niv = estDepart(p.id) ? '<span class="petit">Pièce de départ</span>'
      : `<span class="col-niv" title="Niveau maximum débloqué (1 exemplaire = 1 niveau)">${'★'.repeat(Math.min(nivMaxPiece(p), n))}${'☆'.repeat(Math.max(0, nivMaxPiece(p) - n))}</span>`;
    return `<div class="col-carte" data-inspecter="${p.id}" style="--rar:${r.couleur}" title="${esc(p.desc)}">
      <span class="rar">${r.nom}</span><b>${esc(p.nom)}</b>${niv}
      <div class="col-pastilles">${pastilles(p) || '<span class="petit">Sans bonus ni malus</span>'}</div>
      <span class="petit col-desc">${esc(p.desc)}</span>${n > 1 ? `<span class="col-ex">×${n}</span>` : ''}${skinCarte(p)}</div>`;
  };
  const groupes = SLOTS.filter(sl => colOnglet === 'tout' || colOnglet === sl.id).map(sl => {
    const toutes = LISTE.filter(p => p.slot === sl.id).sort((a, b) => ORDRE_RARETE.indexOf(a.rarete) - ORDRE_RARETE.indexOf(b.rarete));
    const vues = toutes.filter(garder);
    if (!vues.length) return '';
    return `<div class="col-groupe"><h3>${sl.icone} ${sl.nom} ${barre(toutes.filter(aMoi).length, toutes.length)}</h3>
      <div class="petit col-sous">${esc(sl.desc)}</div><div class="col-grille">${vues.map(carte).join('')}</div></div>`;
  });
  if (colOnglet === 'tout' || colOnglet === 'terrains') {
    const vus = terrainsR.filter(t => colFiltre === 'tout' || (colFiltre === 'moi') === save.terrains.includes(t.id));
    if (vus.length) groupes.push(`<div class="col-groupe"><h3>🏟️ Terrains de duel ${barre(save.terrains.length, terrainsR.length)}</h3><div class="col-grille">` + vus.map(t => {
      const ok = save.terrains.includes(t.id);
      return `<div class="col-carte ${ok ? '' : 'manque'}" style="--rar:${RARETES.legendaire.couleur}" title="${esc(t.desc)}"><span class="rar">Légendaire</span>
        <b>${ok ? t.icone + ' ' + esc(t.nom) : '???'}</b><span class="petit">${ok ? esc(t.desc) : 'à trouver · 📦 boîtes mystère'}</span></div>`;
    }).join('') + '</div></div>');
  }
  $('collectionContenu').innerHTML = groupes.join('') || '<p class="petit">Rien ici pour ce filtre.</p>';
}

// ---------------------------------------------------------------- Boîte mystère
export function ouvrirBoite(save, { onFini }) {
  if (save.boites <= 0) return;
  montrer('boite');
  const carton = $('carton');
  carton.className = 'jouet secoue';
  carton.style.removeProperty('--lueur');
  $('pieceSortie').textContent = '';
  $('revelation').innerHTML = '';
  $('boiteAide').textContent = 'Clique sur la boîte pour l\'ouvrir (4 clics)';
  son('choix');
  // Le lot est tiré dès le départ : la couleur de la lumière (3e clic) annonce déjà sa rareté
  save.boites--;
  const lot = tirerBoite(save.terrains, { garantie: save.boitesSansLegendaire >= GARANTIE_LEGENDAIRE - 1 });
  save.boitesSansLegendaire = lot.rarete === 'legendaire' ? 0 : save.boitesSansLegendaire + 1;
  const rar = RARETES[lot.type === 'piece' ? lot.piece.rarete : lot.type === 'terrain' ? lot.terrain.rarete : 'legendaire'];
  const icone = lot.type === 'piece' ? SLOTS.find(s => s.id === lot.piece.slot).icone : lot.type === 'terrain' ? lot.terrain.icone : lot.coffre.icone;
  let clics = 0;
  const textes = ['Encore !', 'Ça s\'ouvre…', 'Dernier clic !'];
  carton.onclick = () => {
    clics++;
    carton.className = 'jouet ' + [1, 2, 3, 4].slice(0, clics).map(i => 'etape' + i).join(' '); // les étapes se cumulent
    if (clics === 3) carton.style.setProperty('--lueur', rar.couleur);
    if (clics < 4) { $('boiteAide').textContent = textes[clics - 1]; son('toc', { volume: 0.5, hauteur: 0.8 + clics * 0.2 }); son('choix', { volume: 0.4, hauteur: 0.8 + clics * 0.15 }); return; }
    carton.onclick = null;
    $('pieceSortie').textContent = icone;
    sfx.legendaire();
    revelerLot();
  };
  const revelerLot = () => {
    son('boite');
    $('boiteAide').textContent = '';
    if (lot.type === 'coffre') {
      const c = lot.coffre, r = RARETES.legendaire;
      save.ecrous += c.ecrous;
      return setTimeout(() => {
        $('revelation').innerHTML = `<div class="panneau revelation" style="border-color:${r.couleur};box-shadow:0 0 40px ${r.couleur}66">
          <div class="rar" style="color:${r.couleur};font-weight:900">${r.nom}</div>
          <div class="grand">${c.icone} ${esc(c.nom)}</div><div class="desc">+${c.ecrous} ${MONNAIE.icone} ${MONNAIE.nom} — ${esc(c.desc)}</div>
          <div class="actions" style="margin-top:14px"><button class="btn" id="boiteGarder">Super !</button></div></div>`;
        $('boiteGarder').onclick = () => { montrer('boite', false); onFini(c, false); };
      }, 1100);
    }
    if (lot.type === 'terrain') {
      const t = lot.terrain, r = RARETES[t.rarete];
      save.terrains.push(t.id);
      return setTimeout(() => {
        $('revelation').innerHTML = `<div class="panneau revelation" style="border-color:${r.couleur};box-shadow:0 0 40px ${r.couleur}66">
          <div class="petit">🏟️ Terrain de duel · NOUVEAU !</div>
          <div class="rar" style="color:${r.couleur};font-weight:900">${r.nom}</div>
          <div class="grand">${t.icone} ${esc(t.nom)}</div><div class="desc">${esc(t.desc)}</div>
          <div class="petit" style="margin-top:6px">Choisir un terrain coûte ton argent de départ en partie.</div>
          <div class="actions" style="margin-top:14px">
            <button class="btn second" id="boiteGarder">Garder</button><button class="btn" id="boiteEquiper">Choisir ce terrain</button>
          </div></div>`;
        $('boiteGarder').onclick = () => { montrer('boite', false); onFini(t, false); };
        $('boiteEquiper').onclick = () => { save.terrain = t.id; montrer('boite', false); onFini(t, true); };
      }, 1100);
    }
    const p = lot.piece;
    const neuve = !save.collection[p.id];
    save.collection[p.id] = (save.collection[p.id] || 0) + 1; marquerNouveau(save, p.id);
    setTimeout(() => {
      const r = RARETES[p.rarete], sl = SLOTS.find(s => s.id === p.slot);
      $('revelation').innerHTML = `<div class="panneau revelation" style="border-color:${r.couleur};box-shadow:0 0 40px ${r.couleur}66">
        <div class="petit">${sl.icone} ${sl.nom} ${neuve ? '· NOUVELLE !' : `· doublon : niveau ${Math.min(nivMaxPiece(p), save.collection[p.id])} débloqué !`}</div>
        <div class="rar" style="color:${r.couleur};font-weight:900">${r.nom}</div>
        <div class="grand">${esc(p.nom)}</div><div class="desc">${esc(p.desc)}</div>
        <div class="mods" style="justify-content:center">${modsHtml(p.niveaux)}</div>
        <div class="actions" style="margin-top:14px">
          <button class="btn second" id="boiteGarder">Garder</button><button class="btn" id="boiteEquiper">Équiper</button>
        </div></div>`;
      $('boiteGarder').onclick = () => { montrer('boite', false); onFini(p, false); };
      $('boiteEquiper').onclick = () => { save.equipe[p.slot] = p.id; montrer('boite', false); onFini(p, true); };
    }, 1100);
  };
}

// ---------------------------------------------------------------- Recherche de partie
export function rechercher(noms, mode, onPret) {
  montrer('recherche');
  $('rechercheTest')?.classList.toggle('cache', !globalThis.__BOTS_VISIBLES);
  $('rechercheTitre').textContent = `${MODES[mode].icone} ${MODES[mode].nom} — ${globalThis.__BOTS_VISIBLES ? 'recherche de joueurs' : 'recherche d\'adversaires'}…`;
  const ol = $('rechercheListe');
  ol.innerHTML = '';
  let i = 0;
  const tick = () => {
    if (i < noms.length) {
      const li = document.createElement('li');
      li.textContent = noms[i] + (globalThis.__BOTS_VISIBLES && i > 0 ? ' 🤖' : ''); // 24/12 : plus de 🤖
      if (i === 0) { const moi = document.createElement('span'); moi.textContent = ' (toi)'; li.appendChild(moi); } // (25/12 : à part, pour la traduction)
      ol.appendChild(li);
      son('toc', { volume: 0.3, hauteur: 1.4 });
      i++;
      setTimeout(tick, 160 + Math.random() * 180);
    } else {
      $('rechercheTitre').textContent = 'Adversaires trouvés ! Ta toupie est verrouillée jusqu\'à la fin.';
      setTimeout(() => { montrer('recherche', false); onPret(); }, 900);
    }
  };
  setTimeout(tick, 300);
}

// ---------------------------------------------------------------- HUD
let bandeauT = null;
// Verdict du duel : grand, plein écran, coloré ; il s'efface tout seul quand la boutique arrive
// 7/12 (Louis : « animation épique, toupie winner ») : affiché pendant le gros plan sur la gagnante (duree ms), puis les PV
export function verdict(gagne, sous, duree = 1000) {
  const v = $('verdict');
  v.className = gagne == null ? 'egalite' : gagne ? 'gagne' : 'perdu';
  v.innerHTML = `<b>${gagne == null ? '🤝 ÉGALITÉ' : gagne ? '🏆 VICTOIRE !' : '💥 DÉFAITE'}</b><small>${esc(sous)}</small>`;
  void v.offsetWidth; v.classList.add('visible');
  clearTimeout(verdict.t); verdict.t = setTimeout(() => v.classList.remove('visible'), duree);
}
export function bandeau(titre, sous = '', duree = 1800) {
  const b = $('bandeau');
  b.innerHTML = `${esc(titre)}${sous ? `<small>${esc(sous)}</small>` : ''}`;
  b.classList.add('visible');
  clearTimeout(bandeauT);
  bandeauT = setTimeout(() => b.classList.remove('visible'), duree);
}

// Le compteur d'argent défile jusqu'à sa nouvelle valeur (au lieu de sauter)
let argentAffiche = null, argentAnim = 0;
function compteurArgent(cible) {
  if (argentAffiche === null || Math.abs(cible - argentAffiche) > 200) argentAffiche = cible;
  cancelAnimationFrame(argentAnim);
  const depart = argentAffiche, t0 = performance.now();
  const pas = () => {
    const k = Math.min(1, (performance.now() - t0) / 450);
    argentAffiche = depart + (cible - depart) * (1 - (1 - k) ** 3);
    $('argent').textContent = `💰 ${Math.round(argentAffiche)}`;
    if (k < 1) argentAnim = requestAnimationFrame(pas); else argentAffiche = cible;
  };
  pas();
}
export function majHud() {
  if (!partie.joueurs) return;
  const moi = partie.moi, etroit = window.innerWidth < 720;
  // Points de vie en % (30/11) : ❤️ 145 / 200
  $('vies').textContent = etroit ? `❤️ ${Math.max(0, Math.round(moi.vies))}` : `❤️ ${Math.max(0, Math.round(moi.vies))} / ${moi.pvMax || PARTIE.pv} PV`;
  $('numeroPartie').textContent = partie.numero ? `n° ${partie.numero}` : ''; // 30/12 : pour vérifier entre amis qu'on est dans la même partie
  $('argent').style.display = partie.entrainement ? 'none' : '';
  $('vies').style.display = partie.entrainement ? 'none' : '';
  $('salon').style.display = partie.entrainement ? 'none' : '';
  if (partie.entrainement) $('manches').innerHTML = `<span>🎯 Entraînement · ${partie.entrainement.lancers} lancer${partie.entrainement.lancers > 1 ? 's' : ''}</span>`;
  compteurArgent(partie.argent);
  interetsUI?.actualiser();
  const mm = partie.mancheAffichee ?? partie.manche, D = decoupe(mm), et = D.etape, debut = D.debut;
  const types = [...Array(D.lancers).fill('cafards'), 'duel']; // 3 lancers + duel, puis 2 + duel en fin de partie
  if (!partie.entrainement) $('manches').innerHTML = `<span class="petit">${etroit ? 'É' : 'Étape '}${et}</span>` + types.map((t, i) => {
    const m = debut + i, cls = m < mm ? 'fait' : m === mm ? 'cours' : '';
    return `<i class="${cls}" title="${t === 'duel' ? 'Duel' : 'Gobelins'}">${t === 'duel' ? '⚔️' : '🧌'}</i>`;
  }).join('');
  $('salon').innerHTML = [...partie.joueurs].sort((a, b) => (b.elimine ? -1 : b.vies) - (a.elimine ? -1 : a.vies)).map(j =>
    `<div class="${j === moi ? 'moi' : ''} ${j === partie.adversaire ? 'adv' : ''} ${j.elimine ? 'out' : ''}"><span>${esc(j.nom)}</span><span>${j.elimine ? j.place + 'e' : '❤️' + Math.round(j.vies)}</span></div>`
  ).join('');
  if (partie.entrainement) {
    $('objectif').textContent = '🎯 Vise le mannequin : il ne bouge pas et ne meurt jamais';
    $('lancers').classList.add('cache');
  } else if (partie.type === 'cafards') {
    $('objectif').textContent = `🧌 Lancer ${Math.min(lancerDansEtape(), lancersDansEtape()) /* 16/12 : pendant le choix d'augmente la manche a déjà avancé (« 4/3 ») */}/${lancersDansEtape()} · ${partie.tues} écrasé${partie.tues > 1 ? 's' : ''}`;
    $('objectif').style.color = '';
    $('lancers').textContent = `💰 +${partie.gainsManche}`;
    $('lancers').classList.remove('cache');
  } else {
    $('objectif').textContent = `⚔️ Duel contre ${partie.adversaire ? partie.adversaire.nom : '?'}`;
    $('objectif').style.color = '';
    $('lancers').classList.add('cache');
  }
  if (!$('panneauStats').classList.contains('cache')) rendrePanneauStats();
}

export function aide(texte) { $('aide').textContent = texte; }
let contexteDuelT;
export function contexteDuel(texte) {
  const el = $('contexteDuel');
  el.textContent = texte;
  el.classList.remove('cache');
  clearTimeout(contexteDuelT);
  contexteDuelT = setTimeout(() => el.classList.add('cache'), 2600);
}
let interfaceDuel = false;
export function placerInterfaceDuel(active) {
  if (active === interfaceDuel) return;
  interfaceDuel = active;
  const hud = $('hud'), commandes = $('duelInterface'), jauge = $('jauge'), barres = $('duelHud');
  hud.classList.toggle('duel-compact', active);
  if (active) {
    commandes.prepend(barres);
    $('contexteDuel').before(jauge);
  } else {
    $('contexteDuel').classList.add('cache');
    hud.after(jauge);
    $('fin').after(barres);
  }
}
let dernierMinuteur = null;
export function minuteur(texte, urgent = false) {
  const cle = texte + urgent;
  if (cle === dernierMinuteur) return;
  dernierMinuteur = cle;
  $('minuteur').textContent = texte;
  $('minuteur').classList.toggle('urgent', urgent);
}

// Panneau « 📊 Stats » en partie : toutes les stats de ta toupie (pièces + améliorations achetées)
function rendrePanneauStats() {
  const p = partie.moi, adv = partie.type === 'duel' && partie.adversaire?.equipe ? partie.adversaire : null;
  $('panneauStatsContenu').style.width = adv ? 'min(760px,100%)' : 'min(560px,100%)';
  $('panneauStatsContenu').innerHTML = `<div class="ligne"><h2>📊 Ta toupie</h2><button class="pastille" id="fermerStats">✖</button></div>
    <div class="petit">${SLOTS.map(s => `${s.icone} ${esc(PIECE[p.equipe[s.id]].nom)}${p.nivPieces[p.equipe[s.id]] > 1 ? ' niv ' + p.nivPieces[p.equipe[s.id]] : ''}`).join(' · ')} — verrouillée pour la partie</div>
    <div class="petit">🏟️ Terrain de duel : ${TERRAIN[p.terrain].icone} ${TERRAIN[p.terrain].nom}${p.terrain !== 'aucun' ? ` · priorité ${p.niveaux.priorite || 0} pt (secret)` : ''}</div>
    <div id="statsDirect" class="direct"></div>
    ${adv ? `<div class="petit">⚔️ ${esc(adv.nom)} : ${SLOTS.map(s => `${s.icone} ${esc(PIECE[adv.equipe[s.id]]?.nom || '?')}`).join(' · ')}</div>
    <div class="stats duel-stats">${tableauDuel(niveauxToupie(p.equipe, p.niveaux, p.nivPieces), niveauxToupie(adv.equipe, adv.niveaux || {}, adv.nivPieces || {}), p.nom || 'Toi', adv.nom)}</div>`
    : `<div class="stats avec-valeurs">${tableauStats(niveauxToupie(p.equipe, p.niveaux, p.nivPieces), null, true)}</div>`}`;
  $('fermerStats').onclick = () => montrer('panneauStats', false);
  // EN DIRECT (3/12, Louis) : rotation, vitesse, PV et argent de ta toupie pendant le lancer ou le duel, rafraîchis 5 fois/s
  clearInterval(rendrePanneauStats.t);
  const direct = () => {
    const el = $('statsDirect'); if (!el || $('panneauStats').classList.contains('cache')) return clearInterval(rendrePanneauStats.t);
    const ts = (partie.mesToupies || []).filter(t => t.lancee && !t.tombe);
    el.innerHTML = `<b>⏱️ En direct</b> · ❤️ ${Math.round(p.vies)} PV · 💰 ${Math.floor(partie.argent)}` + (ts.length ? ts.map((t, i) =>
      `<div>${ts.length > 1 ? `Toupie ${i + 1} : ` : ''}🌀 <b>${Math.round(t.rotation)}</b> tr/min (départ ${Math.round(t.rotationMax)}, chute à ${Math.round(t.s.seuilChute * t.rotationMax)}, −${String(Math.round(t.s.perte * 1000) / 10).replace('.', ',')} %/s) · 🔋 <b>${String(Math.round(tempsRotation(t.s, t.rotation, t.rotationMax) * 10) / 10).replace('.', ',')} s</b> · 🏃 ${Math.round(Math.hypot(t.vx, t.vz) * 100)} cm/s</div>`).join('')
      : '<div class="petit">Aucune toupie en jeu : lance pour voir sa rotation et sa vitesse en direct.</div>');
  };
  direct(); rendrePanneauStats.t = setInterval(direct, 200);
}
export function basculerStats() {
  const ouvert = $('panneauStats').classList.contains('cache');
  montrer('panneauStats', ouvert);
  if (ouvert) rendrePanneauStats();
}

// ---------------------------------------------------------------- Bilan + boutique (épurée)
// Une ligne de résultat, les 6 offres en grandes cartes, et à côté : argent, intérêts, relance, Prêt.
let dernieresOffres = null;
export function afficherBilan(bilan, onPret) {
  if (!partie.active && !globalThis.__BOUTIQUE_APRES_QUITTER) return; // 17/12 soir (Louis) : partie quittée entre-temps → pas de boutique au menu
  let resultat;
  if (bilan.type === 'cafards') {
    resultat = `🧌 Lancer ${bilan.lancer}/${bilan.sur || 3} : <b>${bilan.tues}</b> gobelin${bilan.tues > 1 ? 's' : ''} écrasé${bilan.tues > 1 ? 's' : ''} · +${bilan.gains} 💰`;
  } else {
    // 7/12 (Louis : simplifier) : une ligne courte ; l'explication reste dans l'infobulle
    resultat = bilan.gagne == null ? `<span title="Les deux toupies sont tombées en même temps">⚔️ <b>Égalité</b> contre ${esc(bilan.adversaire)} · −${bilan.degats} PV chacun</span>`
      : bilan.gagne ? `<span title="PV perdus = le % de vie qui restait à ta toupie">⚔️ <b class="plus">Victoire</b> contre ${esc(bilan.adversaire)} · −${bilan.degats} PV pour lui</span>`
      : `<span title="PV perdus = le % de vie qui restait à sa toupie">⚔️ <b class="moins">Défaite</b> contre ${esc(bilan.adversaire)} · −${bilan.degats} PV</span>`;
  }
  if (bilan.elimines?.length) resultat += ` · 💀 ${bilan.elimines.map(esc).join(', ')}`;
  // augmentes : ce qu'elles ont fait pendant la manche
  const NOTES_AUG = { sursis: '⏳ Sursis : dégâts annulés !', esquive: '⏳ Sursis : aucun PV perdu !', double: '⏳ Sursis : ce duel perdu coûte double', revanche: '😠 Revanche servie : PV en plus pour l\'adversaire !', plafond: '🧊 Dégâts plafonnés par ton augmente', 'mise-perdue': '💸 Mise perdue : PV en plus', bouclier: '🛟 Dégâts réduits par ton augmente', vampire: '🧛 PV récupérés (Vampire)' };
  // 15/12 (Louis : moins d'infos) : les notes d'augmentes tiennent sur UNE ligne d'icônes courtes ; la phrase est dans l'infobulle
  const NOTES_COURT = { sursis: '⏳ Sursis', esquive: '⏳ 0 PV perdu', double: '⏳ ×2', revanche: '😠 Revanche', plafond: '🧊 Plafond', 'mise-perdue': '💸 Mise perdue', bouclier: '🛟 Protégé', vampire: '🧛 Vampire' };
  const notes = [...new Set(bilan.notesAug || [])].filter(n => NOTES_AUG[n]);
  if (notes.length) resultat += `<br>${notes.map(n => `<span class="aug-note" title="${esc(NOTES_AUG[n])}${n === 'esquive' ? ' (le prochain duel perdu coûtera double)' : ''}">${NOTES_COURT[n] || NOTES_AUG[n]}</span>`).join(' · ')}`;
  if (bilan.phenix?.includes(partie.moi.nom)) resultat += '<br><span class="aug-note">🐦‍🔥 Phénix : tu reviens avec des PV !</span>';
  for (const id of bilan.missionsAug || []) resultat += `<br><span class="aug-note">${AUGMENTE[id]?.icone || '🎯'} Mission réussie : ${esc(AUGMENTE[id]?.nom || id)} !</span>`;
  if (bilan.argentAug) resultat += ` · <span title="Argent rapporté par tes augmentes">+${bilan.argentAug} 💰</span>`;
  const ap = bilan.apercu, adv = bilan.adversaireSuivant;
  const st = adv ? STYLES[styleToupie(niveauxToupie(adv.equipe, adv.niveaux, adv.nivPieces))] : null;
  // 15/12 (Louis : « moins d'informations ») : une ligne courte ; le détail est dans l'infobulle (souris ou doigt appuyé)
  const suite = adv ? `<span title="${esc(st.nom)} · il craint : ${esc(st.contre)} · Défaite : PV perdus = % de vie restant au gagnant, au moins ${PARTIE.degatsMin}${PARTIE.multDegats(etape()) > 1 ? ', × 2' : ''}">Prochain : ⚔️ <b>${esc(adv.nom)}</b> ${st.icone}</span>`
    : bilan.prochaine === 'duel' ? '<span title="Adversaire tiré au sort quand tous les joueurs sont prêts">Prochain : ⚔️ duel</span>'
    : ap ? `<span title="${ap.capacite} gobelins${ap.evolution?.length ? ` · nouveaux : ${ap.evolution.map(t => TYPES[t].nom).join(', ')}` : ''}">Prochain : 🧌 ${ap.lancer}/${ap.sur || 3}${ap.evolution?.length ? ' 🧬' : ''}</span>` : '';

  const carte = o => {
    const { id: idOffre, rarete = 'commune', cible = null } = typeof o === 'string' ? { id: o } : o;
    // 18/12 (étape 4) : offre de Chance au-delà de 100 % → l'effet montré est celui de la stat CIBLE (ses points ×3,5)
    const id = cible || idOffre, a = STAT_ACHATS.find(x => x.id === idOffre), ac = STAT_ACHATS.find(x => x.id === id), R = RARETE_OFFRE[rarete];
    const p = partie.moi, prix = prixAmelio(idOffre, rarete, cible), k = niveauxAchat(idOffre, rarete, cible) || 1;
    const niv = niveauxToupie(p.equipe, p.niveaux, p.nivPieces);
    let avant = STAT[id].fmt(calcul(niv)); const apres = STAT[id].fmt(calcul({ ...niv, [id]: (niv[id] || 0) + k }));
    if (avant === '—') avant = 'pas encore';
    // 7/12 (Louis : « trop d'informations ») : valeurs courtes (comme les barres de stats) ; la phrase complète en infobulle
    const vAv = calcul(niv), vAp = calcul({ ...niv, [id]: (niv[id] || 0) + k });
    const court = (texte, q) => texte === 'pas encore' ? texte : valCourte(STAT[id], q === 'avant' ? vAv : vAp);
    // 29/12 : total négatif et stat au minimum avant ET après l'achat : on montre la dette qui se rembourse, pas « 6 tr/min → 6 tr/min »
    const total = niv[id] || 0, reste = detteStat(id, niv), endette = reste > k ? { a: nb(total, 1), b: nb(total + k, 1), reste: nb(reste - k, 1) } : null;
    const manque = prix != null && prix > partie.argent ? prix - partie.argent : 0;
    const conseil = (partie.conseils || []).includes(idOffre);
    const fmtK = String(k).replace('.', ',');
    // 18/12 (Louis : « une fois à 100 %, qu'est-ce qu'elles deviennent ? ») : la stat de l'offre est au bout → ce que donne un point de plus
    const fin = cible ? null : auDela100(idOffre, vAv), xC = nb(MULT_CHANCE_AU_DELA, 1);
    const ligneFin = cible ? `<span class="au-dela" title="Chance à 100 % : cette offre donne ses points ×${xC} à ${esc(ac.nom)} (stat tirée au hasard), au prix d'un achat de Chance, compté pour la Chance : le prix de ${esc(ac.nom)} ne monte pas">🎲 100 % → ×${xC} sur ${ac.icone} <b>${esc(ac.nom)}</b>${cible === 'nid' ? ` (+${fmtK} gobelin)` : ''}</span>`
      : fin ? `<span class="au-dela" title="${esc(STAT[idOffre].nom)} à 100 % : ${esc(fin)}">🔝 100 % : ${esc(fin.split(' : ').pop())}</span>` : '';
    return `<div class="offre-bloc"><button class="offre rarete-${rarete} ${conseil ? 'conseil' : ''}" style="--rar:${R.couleur}" data-a="${idOffre}" data-r="${rarete}"${partie.pouvoirTuto === idOffre ? ' data-tuto="pouvoir"' : ''}${cible ? ` data-c="${cible}"` : ''} ${prix == null || prix > partie.argent ? 'disabled' : ''} title="${esc(a.desc)}${!cible && enDemi(idOffre) ? ` · demi-achat : +${fmtK} points` /* 31/12 : stats chères, par moitié */ : k > 1 ? ` (lot de +${fmtK} points)` : ''}${manque ? ` · il manque ${manque} 💰` : ''}">
      ${cible ? `<span class="badge-rarete">${R.nom} ×${xC}</span>` /* 18/12 : Chance au-delà de 100 % */ : rarete === 'commune' ? '' : `<span class="badge-rarete">${R.nom}${R.mult > 1 ? ` ×${String(R.mult).replace('.', ',')}` : ''}</span>`}
      ${conseil ? '<span class="badge-conseil">conseillé</span>' : ''}
      <span class="ic">${a.icone}</span><b>${esc(a.nom)}</b>
      <span class="effet" title="${endette ? `${endette.a} → ${endette.b}` : `${esc(avant)} → ${esc(apres)}`}">${endette ? endette.a : esc(court(avant, 'avant'))} → <span class="plus">${endette ? `${endette.b} points` : esc(court(apres, 'apres'))}</span></span>${endette ? `<span class="concret">🎮 au minimum : encore ${endette.reste} points pour remonter</span>` : (c => c ? `<span class="concret" title="En jeu, avec ta toupie : ${esc(concretAvantApres(id, vAv, vAp))}">🎮 ${esc(c)}</span>` : '')(concretAvantApres(id, vAv, vAp, true)) /* 18/12 (étape 4 bis) : ce que ça change en jeu */}${ligneFin}
      <span class="px">${prix == null ? 'MAX' : prix + ' 💰'}</span></button>${peutBannir() && partie.offres && !(idOffre === 'multi' && MULTI_PERMANENT) ? `<span class="bannir" data-bannir="${idOffre}" role="button" title="Bannir ${esc(a.nom)} : cette amélioration ne sortira plus de toute la partie (1 seul bannissement par partie)">🚫</span>` : ''}</div>`;
  };

  // 15/12 (Louis) : AUGMENTE à choisir avant les duels 1 à 3 (avant la boutique : on achète en sachant ce qu'on a pris)
  let resteAug = TEMPS_AUGMENTE;
  const carteAug = id => { const a = AUGMENTE[id], t = TIER[a.tier];
    return `<button class="aug-carte" style="--tier:${t.couleur}" data-aug="${id}"><span class="aug-ic">${a.icone}</span><b>${esc(a.nom)}</b><span class="aug-desc">${esc(a.desc)}</span></button>`; };
  const rendreAugmente = () => {
    const o = partie.offreAug, t = TIER[o.tier], sc = partie.scenarioAug;
    $('bilanContenu').innerHTML = `
      <div class="resume">${resultat}</div>
      <div class="aug-choix" style="--tier:${t.couleur}">
        <h3>${t.icone} Augmente ${sc?.tuto ? '' : `${o.rang + 1}/${NB_AUGMENTES} `}· <span class="aug-tier" title="${t.rarete} — la même rareté pour tous les joueurs">${t.nom}</span></h3>
        <div class="aug-cartes">${o.offres.map(carteAug).join('')}</div>
        <div class="aug-bas${sc?.tuto ? ' cache' : ''}"><button class="btn second" id="relancerAug" ${o.relance ? '' : 'disabled'}>🎲 ${o.relance ? 'Relancer (gratuit, 1 fois)' : 'Déjà relancé'}</button>
          <span class="petit" title="Raretés des 3 augmentes de cette partie (Partie ${sc?.lettre || '?'})">${sc && !sc.tuto ? sc.suite.map((x, i) => i < o.rang ? TIER[x].icone : i === o.rang ? `<b>${TIER[x].icone}</b>` : '❔').join(' ') : ''} · <span id="chronoAug"></span></span></div>
        <div class="barre-temps"><i id="barreTempsAug"></i></div>
      </div>`;
    $('relancerAug').onclick = e => { e.stopPropagation(); if (relancerAugmente()) rendre(); };
    majChronoAug();
  };
  const majChronoAug = () => { const c = $('chronoAug'), b = $('barreTempsAug');
    if (c) c.textContent = `${Math.ceil(resteAug)} s pour choisir`; if (b) b.style.width = `${(resteAug / TEMPS_AUGMENTE) * 100}%`; };
  const mesAugmentes = () => { const l = augmentesDe(partie.moi); if (!l.length) return '';
    return `<div class="mes-aug">${l.map(a => `<span class="mes-aug-1" style="--tier:${TIER[a.tier].couleur}" title="${esc(a.nom)} : ${esc(a.desc)}">${a.icone}<small>${esc(etatAugmente(partie.moi, a.id))}</small></span>`).join('')}</div>`; };
  const rendre = () => {
    if (partie.offreAug) return rendreAugmente();
    const offres = partie.offres || STAT_ACHATS.map(a => a.id);
    const avecMulti = MULTI_PERMANENT && partie.offres && !partie.tuto; // 29/12 (Louis) : Multi-lancer toujours en vente, à gauche des 4 offres (pas dans le tutoriel)
    if (offres.some(o => o.rarete === 'legendaire') && partie.offres !== dernieresOffres) sfx.legendaire();
    dernieresOffres = partie.offres;
    const prixR = prixRelance();
    window.__relanceImpossible = () => !!partie.tuto && !partie.offreAug && prixRelance() > partie.argent; // 25/12 : l'étape « Relancer » du tutoriel ne bloque jamais
    const argent = INFO_INTERETS_AVANT
      ? `<div class="argent-gros" tabindex="0" role="button">💰 ${partie.argent}<span class="bulle-interets">+${nb(interetsPrevus())} 💰 d'intérêts en appuyant sur Prêt<br><small>sur l'argent qu'il te reste après tes achats</small><br><small>${nb(mesStatsUI().tauxInteret * 100)} % de l'argent gardé, sans plafond</small></span></div>`
      : `<div class="argent-gros" tabindex="0" role="button" data-interets="boutique" aria-controls="infoInterets" aria-expanded="false">💰 ${partie.argent}</div>`;
    $('bilanContenu').innerHTML = `
      <div class="resume">${resultat}</div>
      <div class="boutique${avecMulti ? ' avec-multi' : ''}">
        <div class="offres">${offres.map(carte).join('')}</div>
        ${avecMulti ? `<div class="offre-multi">${carte({ id: 'multi', rarete: 'mythique' })}</div>` : ''}
        <div class="cote-boutique">
          ${argent}
          ${mesAugmentes()}
          <button class="btn second" id="relancer" ${partie.argent < prixR ? 'disabled' : ''}>🎲 Relancer · ${prixR} 💰</button>
          <button class="btn" id="pret">Prêt ▶ <span id="chronoBoutique"></span></button>
          <div class="barre-temps"><i id="barreTempsBoutique"></i></div>
          ${partie.bannies?.length ? `<div class="petit">🚫 Banni pour la partie : ${partie.bannies.map(id => STAT_ACHATS.find(x => x.id === id)?.nom || id).join(', ')}</div>` : ''}
          ${prioriteHtml()}
          <div class="petit">${suite}</div>
        </div>
      </div>`;
    interetsUI?.actualiser();
    $('pret').onclick = () => { if (fini) return; fini = true; clearInterval(chrono); montrer('bilan', false); onPret(); };
    majChrono();
    $('relancer').onclick = e => { e.stopPropagation(); if (relancerOffres()) { rendre(); majHud(); window.__tuto?.('relance'); } };
    const bp = $('btnPriorite');
    if (bp) bp.onclick = e => { e.stopPropagation(); if (acheter('priorite')) { rendre(); majHud(); } };
  };
  // Priorité de terrain : toujours achetable (si on a un terrain), petit bouton sous Relancer / Prêt
  const prioriteHtml = () => {
    const n = partie.moi.niveaux.priorite || 0, prix = prixAmelio('priorite');
    const sansTerrain = partie.moi.terrain === 'aucun';
    if (sansTerrain) return ''; // pas de terrain de duel : le bouton ne servirait à rien
    return `<button class="btn second petit-btn" id="btnPriorite" ${sansTerrain || prix == null || prix > partie.argent ? 'disabled' : ''}
      title="${esc(PRIORITE.desc)}${sansTerrain ? ' (il faut avoir choisi un terrain de duel dans l\'atelier)' : ''}">
      🏟️ Priorité de terrain · ${prix == null ? 'MAX' : prix + ' 💰'}<br><span class="petit">${sansTerrain ? 'pas de terrain choisi' : PRIORITE.fmt(n)}</span></button>`;
  };
  $('bilanContenu').onclick = e => {
    if (INFO_INTERETS_AVANT) {
      const ag = e.target.closest('.argent-gros'); if (ag) { ag.classList.toggle('ouvert'); return; }
    }
    const ca = e.target.closest('[data-aug]');
    if (ca && partie.offreAug) { choisirAugmente(ca.dataset.aug); rendre(); majHud(); return; }
    // Bannir : 1er clic = demande de confirmation, 2e clic = banni pour toute la partie
    const ban = e.target.closest('[data-bannir]');
    if (ban) {
      // (état gardé en mémoire et pas dans le DOM : la boutique peut se redessiner entre les deux clics)
      const id = ban.dataset.bannir;
      if (aBannir?.id !== id || Date.now() - aBannir.t > 3000) {
        aBannir = { id, t: Date.now() };
        ban.classList.add('confirmer'); ban.textContent = '🚫 Bannir ?';
        setTimeout(() => { if (ban.isConnected) { ban.classList.remove('confirmer'); ban.textContent = '🚫'; } }, 3000);
        return;
      }
      aBannir = null;
      if (bannir(id)) { rendre(); window.__tuto?.('bannir'); }
      return;
    }
    const b = e.target.closest('[data-a]');
    // Acheter relance automatiquement les offres (gratuit)
    if (b && acheter(b.dataset.a, b.dataset.r, b.dataset.c || null)) {
      window.__tuto?.('achat');
      const a = STAT_ACHATS.find(x => x.id === (b.dataset.c || b.dataset.a)); // 18/12 : Chance au-delà de 100 % → c'est la stat tirée qui est améliorée
      rendre(); majHud();
      // Confirmation visible de l'achat (les offres viennent d'être relancées)
      const t = document.createElement('div');
      t.className = 'achat-ok'; t.textContent = `✅ ${a.icone} ${a.nom} amélioré !`;
      $('bilanContenu').appendChild(t);
      setTimeout(() => t.remove(), 1300);
    }
  };
  // Temps limité pour la boutique : au bout du temps, on passe à la suite comme si on avait cliqué « Prêt »
  let fini = false, reste = partie.tuto ? 999 : REGLES_PARTIE.tempsBoutique; // tutoriel : pas de chrono pressant
  const majChrono = () => {
    const c = $('chronoBoutique'), b = $('barreTempsBoutique');
    if (c) c.textContent = partie.tuto ? "" : `(${Math.ceil(reste)} s)`; // tutoriel : pas de chrono affiché
    if (b) { b.style.width = `${(reste / REGLES_PARTIE.tempsBoutique) * 100}%`; b.classList.toggle('urgent', reste <= 5); }
  };
  // 31/12 : partie en ligne : vrai temps écoulé (fenêtre cachée, ce minuteur ralentit et les autres attendraient)
  let vu = performance.now(); const passe = () => { const n = performance.now(), d = (n - vu) / 1000; vu = n; return partieEnLigne() ? d : 0.25; };
  const tour = () => {
    if ($('bilan').classList.contains('cache') || !partie.active) { clearInterval(chrono); finFond(); return; } // partie quittée
    const pas = passe();
    if (partie.offreAug) { if (partie.scenarioAug?.tuto) return; resteAug -= pas; majChronoAug(); if (resteAug <= 0) { choisirAugmente(null); rendre(); majHud(); } return; } // le temps de boutique attend le choix
    reste = Math.max(0, reste - pas);
    majChrono();
    if (reste <= 0) $('pret')?.click();
  };
  const chrono = setInterval(tour, 250), finFond = surFond(() => { if (performance.now() - vu > 240) tour(); });
  rendre();
  montrer('bilan');
  $('bilan').firstElementChild.scrollTop = 0;
}

// ---------------------------------------------------------------- Fin
// 24/12 : classé en ligne : rang du serveur (dernier chiffre reçu) ; l'ancien rang local devient le « meilleur rang solo »
function texteRangServeur() { const p = pointsServeur(); if (p == null) return 'Rang : à gagner en ligne'; const g = rangDe(p); return `${g.icone} ${g.nom} · ${p} pts`; }
// 27/12 (Louis : « le rang et les statistiques quand on clique sur Classée ») : zone visible sans rien ouvrir, en partie classée
// seulement : rang + points + barre vers le rang suivant, % victoires / défaites, place moyenne, parties comptées (save.classeStats,
// progression.js compterClassee), boutons Rangs et Classement ; sans compte : le dire et proposer de se connecter.
// Remplace la ligne du rang (ancienne interface) et le rang sous le nom du build (vitrine). Ancien affichage : globalThis.__RANG_ACCUEIL_AVANT
const RANG_ACCUEIL = !globalThis.__RANG_ACCUEIL_AVANT;
function zoneRangHtml(save) {
  const liens = `<span class="zr-liens"><button class="lien-rangs" data-rangs>Rangs ▸</button><button class="lien-rangs" data-ladder>Classement ▸</button></span>`;
  if (!connecte()) return `<div class="zr-haut"><span class="zr-texte">Connecte-toi pour avoir un rang classé</span>${liens}</div><button class="btn second zr-connexion" data-compte-classe>Se connecter</button>${finSaisonHtml()}${boutonsZoneRang()}`;
  const p = pointsServeur(), g = p != null ? rangDe(p) : null, i = g ? RANGS.indexOf(g) : -1, suite = i >= 0 ? RANGS[i + 1] : null;
  const haut = g ? `<span class="zr-rang"><i>${g.icone}</i><b>${g.nom}</b></span><span class="zr-pts">${p} pts</span>` : `<span class="zr-texte">Rang : à gagner en ligne</span>`;
  const barre = !g ? '' : suite
    ? `<div class="zr-barre"><i style="width:${Math.max(0, Math.min(100, ((p - g.min) / (suite.min - g.min)) * 100))}%"></i><span><span>encore ${suite.min - p} pts pour</span> <b>${suite.icone} <span>${suite.nom}</span></b></span></div>`
    : `<div class="zr-barre"><i style="width:100%"></i><span>Rang maximum</span></div>`;
  const s = statsClassee(save);
  const stats = s ? `<div class="zr-stats"><span><b>${s.victoires} %</b><small>victoires</small></span><span><b>${s.defaites} %</b><small>défaites</small></span><span><b>${String(s.place).replace('.', ',')} sur 8</b><small>place moyenne</small></span><span><b>${s.parties}</b><small>${s.parties > 1 ? 'parties' : 'partie'}</small></span></div>`
    : `<div class="zr-stats zr-vide"><span>Joue ta première partie classée</span></div>`;
  return `${phraseSaisonHtml()}<div class="zr-haut">${haut}${liens}</div>${barre}${stats}${finSaisonHtml()}${boutonsZoneRang()}`;
}
function majZoneRang(save) {
  const menu = $('menu'); if (!menu) return;
  let z = $('zoneRang');
  const voir = RANG_ACCUEIL && save.mode === 'classee' && classeEnLigne();
  if (!voir) { z?.classList.add('cache'); return; }
  if (!z) { z = document.createElement('div'); z.id = 'zoneRang'; z.className = 'zone-rang'; (menu.querySelector('.dock-accueil') || $('profil')?.parentElement || menu).prepend(z); }
  z.innerHTML = zoneRangHtml(save); z.classList.remove('cache');
  if (connecte()) verifierSaison(() => majZoneRang(save)); // 28/12 : nouvelle saison (fin de mois) : points relus, phrase une fois
  const dock = menu.querySelector('.dock-accueil'); // hauteur du dock pour placer le nom du build et Discord au-dessus (téléphone)
  if (dock && !dock.__suivi && window.ResizeObserver) { dock.__suivi = new ResizeObserver(() => menu.style.setProperty('--haut-dock', dock.offsetHeight + 'px')); dock.__suivi.observe(dock); }
  if (dock) menu.style.setProperty('--haut-dock', dock.offsetHeight + 'px');
}
function ligneRangServeur(save) {
  const solo = rangDe(save.meilleurRang || save.rangPoints || 0);
  return `<div class="ligne petit"><span>${texteRangServeur()} <button class="lien-rangs" data-rangs>Rangs ▸</button> <button class="lien-rangs" data-ladder>Classement ▸</button></span><span>Meilleur rang solo : ${solo.icone} ${solo.nom}</span></div>`;
}
// 25/12 (Louis) : tableau des rangs du classé en ligne : seuils, rang actuel, boîte reçue (✅) ou à venir (🎁)
export function panneauRangs(save) {
  document.getElementById('rangsVoile')?.remove();
  const p = pointsServeur(), actuel = p != null ? rangDe(p) : null, recus = save.boitesRang || [];
  const v = document.createElement('div');
  v.className = 'voile'; v.id = 'rangsVoile'; v.style.zIndex = 40;
  v.innerHTML = `<div class="panneau tableau-rangs" style="width:min(440px,100%)">
    <h2>🏆 Rangs du classé</h2><p class="petit">${p != null ? `Tes points : <b>${p}</b>` : 'Joue une partie classée en ligne pour obtenir un rang.'} · une boîte mystère par rang atteint, une seule fois.</p>
    <table>${RANGS.map((r, i) => `<tr class="${r === actuel ? 'actuel' : ''}"><td>${r.icone} <b>${r.nom}</b></td><td>${r.min} pts</td><td>${i === 0 ? '—' : recus.includes(r.nom) ? '✅ boîte reçue' : '🎁 boîte à gagner'}</td></tr>`).join('')}</table>
    <div class="actions" style="margin-top:12px"><button class="btn second" data-ladder>🏅 Classement</button><button class="btn" id="rangsOk">Fermer</button></div></div>`;
  document.body.appendChild(v);
  v.querySelector('#rangsOk').onclick = () => v.remove();
  v.querySelector('[data-ladder]').addEventListener('click', () => v.remove());
  v.onclick = e => { if (e.target === v) v.remove(); };
}
// 25/12 (Louis : « ajoute un ladder aussi dans l'onglet classé ») : les 100 meilleurs du classé en ligne (place, pseudo, rang, points),
// ma ligne en évidence, ma place en bas si je suis plus loin ; le serveur ne donne ni identifiant ni e-mail (classe_ladder)
export async function panneauLadder() {
  document.getElementById('ladderVoile')?.remove();
  const v = document.createElement('div');
  v.className = 'voile'; v.id = 'ladderVoile'; v.style.zIndex = 41;
  v.innerHTML = `<div class="panneau ladder" style="width:min(540px,100%)">
    <h2>🏅 Meilleurs joueurs</h2><p class="petit">Les 100 meilleurs joueurs, par points.</p>
    <div class="ladder-corps"><p class="petit ladder-info">Chargement…</p></div>
    <div class="actions" style="margin-top:12px"><button class="btn" id="ladderOk">Fermer</button></div></div><button class="croix-accueil" type="button" aria-label="Fermer" title="Fermer">✕</button>`; // 26/12 : ✕ (cachée par __CROIX_ACCUEIL_AVANT)
  document.body.appendChild(v);
  v.querySelector('#ladderOk').onclick = v.querySelector('.croix-accueil').onclick = () => v.remove();
  v.onclick = e => { if (e.target === v) v.remove(); };
  const corps = v.querySelector('.ladder-corps'), info = t => `<p class="petit ladder-info">${t}</p>`;
  let r;
  try { r = await lireLadder(); } catch (e) {
    corps.innerHTML = info(String(e?.message || e).includes('non_connecte') ? 'Connecte-toi pour voir le classement.' : 'Classement indisponible pour le moment (pas de réseau ?). Réessaie plus tard.');
    return;
  }
  const top = Array.isArray(r?.top) ? r.top : [], moi = r?.moi || null;
  const ligne = j => { const g = rangDe(j.points); return `<tr class="${j.moi ? 'moi' : ''}"><td class="pl">${j.place}</td><td class="ps" translate="no">${esc(j.pseudo)}</td><td class="rg" title="${esc(g.nom)}">${g.icone} <span>${g.nom}</span></td><td class="pt">${j.points}</td></tr>`; };
  corps.innerHTML = (top.length ? `<div class="ladder-liste"><table>${top.map(ligne).join('')}</table></div>` : info('Personne n’est encore classé : joue une partie classée en ligne pour ouvrir le classement.'))
    + (moi ? (top.some(j => j.moi) ? '' : `<table class="ladder-moi">${ligne(moi)}</table>`) : top.length ? info('Tu n’es pas encore classé : termine une partie classée en ligne.') : '');
  v.querySelector('tr.moi')?.scrollIntoView?.({ block: 'center' });
}
export function afficherFin({ place, mode }, r, onRetour) {
  const titre = place === 1 ? '🏆 VICTOIRE !' : place <= 4 ? `Top ${place} !` : `${place}e place`;
  const rang = r.classe ? '<div class="recomp" id="finClasse"></div>' // 24/12 : classé en ligne : place et points du serveur (src/classe.js)
    : mode === 'classee'
    ? `<div class="recomp">${r.rangApres.icone} Rang : <b>${r.points >= 0 ? '+' : ''}${r.points} pts</b> → ${r.rangApres.nom}${r.rangApres !== r.rangAvant ? (r.rangApres.min > r.rangAvant.min ? ' — PROMOTION !' : ' — rétrogradé') : ''}</div>`
    : `<div class="petit">${mode === 'bots' ? 'Contre des bots' : 'Partie normale'} : ton rang ne change pas.</div>`;
  $('finContenu').innerHTML = `<h1>${titre}</h1><div class="petit">${MODES[mode].icone} ${MODES[mode].nom}</div>
    <div class="petit" style="margin:6px 0 10px">Classement : ${[...partie.joueurs].sort((a, b) => (a.place || 1) - (b.place || 1)).map(j => `${j.place || 1}. ${esc(j.nom)}`).join(' · ')}</div>
    <div class="recomp">${MONNAIE.icone} +${r.ecrous} ${MONNAIE.nom}</div>
    <div class="recomp">⭐ +${r.xp} XP${r.niveaux ? ` — <b>niveau supérieur !</b>` : ''}</div>
    ${r.boites ? `<div class="recomp">📦 +${r.boites} boîte${r.boites > 1 ? 's' : ''} mystère</div>` : ''}
    ${(f => f && (f.coup || f.duel || f.combo) ? `<div class="forts"><b>⭐ Tes moments forts</b><div>${f.coup ? `<span>💥 Plus gros coup<b>−${Math.round(f.coup)} %</b></span>` : ''}${f.duel ? `<span>⏱️ Plus long duel<b>${f.duel.toFixed(1).replace('.', ',')} s</b></span>` : ''}${f.combo > 1 ? `<span>🔗 Meilleur combo<b>×${f.combo}</b></span>` : ''}</div></div>` : '')(partie.forts)}
    ${rang}
    <div class="actions" style="margin-top:14px"><button class="btn" id="retour">Retour à l'atelier</button></div>`;
  $('retour').onclick = () => { montrer('fin', false); onRetour(); };
  montrer('fin');
}


// Fin du tutoriel : les 3 pièces gagnées, et le jeu complet débloqué
export function finTutoriel(premiere, suite) {
  const v = document.createElement('div');
  v.className = 'voile'; v.id = 'tutoFin'; v.style.zIndex = 28;
  v.innerHTML = `<div class="panneau" style="width:min(560px,100%);text-align:center">
    ${globalThis.__TUTO_DEUX_COMBATS ? '<h2>🎓 Tutoriel terminé !</h2><p>Tu sais lancer, acheter, relancer, bannir et te battre en duel. Les vraies parties sont débloquées.</p>'
      : `<h2>🎓 Tu es prêt à jouer !</h2><p>Tu sais lancer ta toupie${globalThis.__TUTO_SANS_POUCE || globalThis.__SANS_COUP_DE_POUCE ? '' : ', lui donner un coup de pouce'}, acheter des améliorations et te battre en duel. Les vraies parties sont débloquées.</p>`}
    ${premiere ? '<p><b>Ta récompense : 3 petits paquets</b></p><div style="font-size:54px">📦📦📦</div>'
      : '<p class="petit">La récompense (3 petits paquets) a déjà été reçue : elle n\'est donnée qu\'une fois.</p>'}
    <div class="actions" style="margin-top:14px"><button class="btn" id="tutoOk">${premiere ? 'Aller les ouvrir ▶' : 'Continuer ▶'}</button></div></div>`;
  document.body.appendChild(v);
  v.querySelector('#tutoOk').onclick = () => { v.remove(); suite(); };
}
