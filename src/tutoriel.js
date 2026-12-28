// Tutoriel guidé (obligatoire avant les vraies parties). 1re partie : une vraie partie contre des bots faciles, raccourcie
// (3 manches de gobelins, 1 duel ; avant le 27/12 : 2 duels, __TUTO_DEUX_COMBATS). 2e partie : la boutique (récompense = 3 petits paquets à ouvrir).
// Une bulle COURTE explique chaque étape, et un doigt 👆 avec un halo montre OÙ cliquer (il suit l'élément visé).
// Les autres modules signalent les actions par window.__tuto?.(evenement) : 'lance', 'bilan', 'achat', 'relance', 'bannir',
// 'pret', 'duel', 'bilanDuel', puis 'ouverture', 'boiteOuverte', 'finOuverture', 'atelier'.

// cible : sélecteur de l'élément à montrer ; 'plateau' = le bas du plateau de jeu (là où l'on vise)
// Lancer en 2 temps (5/12, Louis) : 1) placer le lanceur ; 2) toucher le plateau pour diriger, garder appuyé (jauge), relâcher.
const TACTILE = window.matchMedia?.('(pointer: coarse)').matches;
const ETAPE_POUCE = { attend: 'pouce', saute: ['bilan', 'vs', 'offreAug'], cible: 'geste', texte: TACTILE
  ? '👆 <b>Ta toupie tourne : glisse le doigt pour lui donner un coup de pouce !</b> Trace un trait sur le plateau, puis lève le doigt. Quand tu veux, une fois par lancer : cet élan s\'ajoute à celui de ta toupie.'
  : '👆 <b>Ta toupie tourne : clique et trace un trait pour lui donner un coup de pouce !</b> Relâche à la fin du trait. Quand tu veux, une fois par lancer : cet élan s\'ajoute à celui de ta toupie.' };
const PARTIE_TUTO = [
  { attend: 'place', saute: ['lance'], cible: 'lanceur', texte: TACTILE
    ? '🎓 <b>1re étape : place ton lanceur.</b> Touche le lanceur en bas du plateau et fais-le glisser à gauche ou à droite, puis lève le doigt.'
    : '🎓 <b>1re étape : place ton lanceur.</b> Bouge la souris à gauche ou à droite : le lanceur suit le bord du bas du plateau.' },
  { attend: 'lance', cible: 'plateau', texte: TACTILE
    ? '🎯 <b>2e étape : lance !</b> Touche le plateau là où tu veux envoyer ta toupie et <b>garde le doigt appuyé</b> : la jauge de puissance monte et descend. <b>Lève le doigt</b> pour lancer (dans la zone verte = PARFAIT).'
    : '🎯 <b>2e étape : lance !</b> Clique sur le plateau là où tu veux envoyer ta toupie et <b>garde appuyé</b> : la jauge de puissance monte et descend. <b>Relâche</b> pour lancer (dans la zone verte = PARFAIT).' },
  // 27/12 (Louis : apprendre le Coup de pouce en le FAISANT) : juste après le 1er lancer, tant que la toupie tourne. Si elle s'arrête
  // avant (fin de manche), rien ne bloque : l'étape revient au lancer suivant d'une manche de gobelins (evenement). Ancien : __TUTO_SANS_POUCE
  ...(globalThis.__TUTO_SANS_POUCE || globalThis.__SANS_COUP_DE_POUCE ? [] : [ETAPE_POUCE]), // 27/12 : tutoriel sans l'étape du Coup de pouce (ancien) : globalThis.__TUTO_SANS_POUCE = true
  // 25/12 : le bouton ⏩ est visible pendant cette étape (avant : caché dans le tutoriel, __TUTO_SOBRE_AVANT)
  { attend: 'bilan', texte: globalThis.__TUTO_SOBRE_AVANT ? 'Ta toupie écrase les gobelins : chacun rapporte des 💰.' : 'Ta toupie écrase les gobelins : chacun rapporte des 💰. <b>⏩</b> accélère la manche.' },
  { attend: 'achat', cible: '#bilanContenu .offre:not([disabled])', texte: '🛒 <b>Achète une amélioration</b> : clique une offre.' },
  { attend: 'relance', passer: true, cible: '#relancer', texte: '🎲 <b>Relancer</b> change les 4 offres. Essaie !' },
  { attend: 'bannir', passer: true, cible: '[data-bannir]', texte: '🚫 Clique <b>2 fois</b> sur 🚫 pour bannir une offre (1 seule fois par partie).' },
  { attend: 'pret', cible: '#pret', texte: 'Clique <b>« Prêt ▶ »</b> pour continuer.' },
  { attend: 'vs', saute: ['duel'], texte: 'Encore 2 lancers. Vise les <b>groupes</b> de gobelins !' },
  { attend: 'duel', cible: '.vs-pret', texte: '🔥 <b>Préparation du combat !</b> Voici ton adversaire et sa toupie. Appuie sur <b>« PRÊT ! »</b> quand tu es prêt : le duel commence quand les deux joueurs sont prêts.' },
  { attend: 'bilanDuel', texte: '⚔️ <b>DUEL !</b> Lance ta toupie, puis regarde : la première qui s\'arrête perd des points de vie (le % de rotation qui reste à l\'autre).' }, // pas de doigt : une fois lancée, cliquer ne sert à rien
  ...(globalThis.__TUTO_DEUX_COMBATS ? [ // 27/12 : le tutoriel s'arrête au 1er duel ; ancien déroulé à deux duels derrière l'interrupteur
    { attend: 'pret', cible: '#pret', texte: 'Les gobelins deviennent plus forts : achète, puis <b>« Prêt ▶ »</b>.' },
    { attend: 'bilanDuel', texte: null }] : []), // dernier duel : la récompense s'affiche ensuite
];
// 25/12 (Louis) : la boutique d'après le 1er duel propose toujours un pouvoir visible (match.js, tirerOffres) : la bulle le montre ;
// avant le 2e duel, UN choix d'augmente (Jumelle parmi les 3), qui se pose sur le socle. Ancien tutoriel : __TUTO_SOBRE_AVANT
const OFFRE_POUVOIR = '#bilanContenu .offre[data-tuto="pouvoir"]:not([disabled])';
if (!globalThis.__TUTO_SOBRE_AVANT && globalThis.__TUTO_DEUX_COMBATS) PARTIE_TUTO.splice(PARTIE_TUTO.length - 2, 1, // 27/12 : ces étapes venaient après le 1er duel
  { attend: 'pret', cible: OFFRE_POUVOIR, texte: '✨ Un <b>pouvoir</b> est en vente : achète-le, tu le verras en action. Puis <b>« Prêt ▶ »</b>.' },
  { attend: 'offreAug', texte: null }, // (les manches de gobelins se jouent sans bulle)
  { attend: 'augmente', cible: '.aug-carte[data-aug="jumelle"]', texte: '💎 <b>Augmente</b> : un bonus pour toute la partie, posé sur ton socle. Choisis-en une ! (👯 Jumelle : 2 toupies à chaque lancer.)' });
// 28/12 : pause du 1er lancer (tutoPouce.js) : phrase, rappel, bouton
export const TEXTES_PAUSE_POUCE = ['Coup de pouce : trace un trait, ta toupie part par là.', '1 fois par lancer', 'Continuer'];
const avecPause = () => !(globalThis.__TUTO_POUCE_SANS_PAUSE || globalThis.__POUCE_AVANT_27_12); // tutoriel sans la pause du Coup de pouce (ancien) : globalThis.__TUTO_POUCE_SANS_PAUSE = true
// Pour le contrôle des traductions (tests/tuto-anglais.mjs)
export const _textes = () => [...[...PARTIE_TUTO, ETAPE_POUCE, ...BOUTIQUE_TUTO, { texte: BRAVO_POUCE }].map(e => e.texte).filter(Boolean), ...TEXTES_PAUSE_POUCE];
const BRAVO_POUCE = '👍 <b>Bien joué !</b> Ta toupie repart.';
const BOUTIQUE_TUTO = [
  { attend: 'ouverture', cible: '#ouvrirBoite', texte: '📦 Tu as gagné <b>3 petits paquets</b> ! Clique sur <b>« Ouvrir »</b>.' },
  { attend: 'boiteOuverte', cible: 'centre', texte: '👆 <b>Clique sur les boîtes</b> pour les ouvrir.' },
  { attend: 'finOuverture', cible: '#finOuverture', texte: 'Bravo ! Clique <b>« Continuer »</b>.' },
  { attend: 'atelier', cible: '#nav [data-nav="atelier"]', texte: 'Va dans l\'<b>Atelier</b> pour équiper tes nouvelles pièces.' },
];

const etat = { actif: false, i: 0, duels: 0, etapes: PARTIE_TUTO };
let bulle = null, doigt = null, minuteur = null, bravo = null;
// Coup de pouce (27/12) : le doigt trace un trait au milieu du plateau ; la bulle ne se montre que pendant que le geste est possible
const stylePouce = globalThis.document?.createElement('style');
if (stylePouce) { stylePouce.textContent = '#guideDoigt.trace .main { animation: doigtTrace 1.4s ease-in-out infinite; } #guideDoigt.trace .halo { display: none; }'
  + ' @keyframes doigtTrace { 0% { transform: translate(-60px, 20px); opacity: 0; } 15% { opacity: 1; } 75% { transform: translate(60px, -30px); opacity: 1; } 100% { transform: translate(60px, -30px); opacity: 0; } }'
  + ' #guideBravo { position: fixed; left: 50%; top: 30%; transform: translateX(-50%); z-index: 162; padding: 10px 18px; border-radius: 14px; background: rgba(20, 24, 40, .92); color: #fff; font-size: 18px; pointer-events: none; }';
  document.head.appendChild(stylePouce); }
const pouceOuvert = () => window.__pouceEtat?.() === 'dispo';
function montrerBravo() {
  bravo?.remove(); bravo = document.createElement('div'); bravo.id = 'guideBravo'; bravo.innerHTML = BRAVO_POUCE; document.body.appendChild(bravo);
  const b = bravo; setTimeout(() => { b.remove(); if (bravo === b) bravo = null; }, 1800);
}
function afficher() {
  if (!bulle) {
    bulle = document.createElement('div'); bulle.id = 'guide'; document.body.appendChild(bulle);
    bulle.addEventListener('click', e => { if (!e.target.closest('#guidePasser')) { bulle.classList.add('cache'); bulle.dataset.ferme = '1'; } }); // toucher : la bulle disparaît (le doigt 👆 reste ; l'étape suivante rouvre une bulle)
    doigt = document.createElement('div'); doigt.id = 'guideDoigt'; doigt.innerHTML = '<span class="halo"></span><span class="main">👆</span>'; document.body.appendChild(doigt);
  }
  const e = etat.etapes[etat.i];
  bulle.classList.toggle('cache', !etat.actif || !e?.texte);
  bulle.classList.remove('reduit', 'en-bas'); // nouvelle étape : bulle dépliée, placée selon la cible (placerDoigt)
  clearInterval(minuteur);
  doigt.classList.add('cache');
  if (!etat.actif || !e?.texte) return;
  bulle.innerHTML = `<div class="guide-texte">${e.texte}</div>${e.passer ? '<button class="btn discret" id="guidePasser">Passer ▶</button>' : ''}
    <div class="guide-etape">Tutoriel · ${etat.i + 1}/${etat.etapes.length}</div>`;
  bulle.querySelector('#guidePasser')?.addEventListener('click', suivante);
  // 25/12 : « Relancer » sans assez d'argent : l'étape passe toute seule (vérifié aussi toutes les 250 ms, bulle fermée comprise)
  const passeSeule = () => { if (!globalThis.__TUTO_SOBRE_AVANT && e.attend === 'relance' && window.__relanceImpossible?.()) { clearInterval(minuteur); suivante(); return true; } };
  if (passeSeule()) return;
  if (e.attend === 'pouce') { // visible seulement pendant que la toupie tourne (le geste est possible)
    const voir = () => { const o = pouceOuvert() && !tutoriel.attendPausePouce; // 28/12 : le dessin de la pause remplace la bulle ; elle revient après « Continuer »
      bulle.classList.toggle('cache', !o || bulle.dataset.ferme === '1'); doigt.classList.toggle('cache', !o); if (o) placerDoigt('plateau'); };
    delete bulle.dataset.ferme; doigt.classList.add('trace'); voir(); minuteur = setInterval(voir, 250); return;
  }
  doigt.classList.remove('trace');
  if (e.cible) { placerDoigt(e.cible); minuteur = setInterval(() => passeSeule() || placerDoigt(e.cible), 250); } // l'élément peut bouger ou apparaître
}
// Le doigt se pose sur l'élément visé (le premier visible) ; caché s'il n'est pas à l'écran
function placerDoigt(cible) {
  let x, y;
  if (cible === 'lanceur') {
    const p = window.__lanceurEcran?.();
    if (!p) { doigt.classList.add('cache'); return; }
    x = p.x; y = p.y;
  } else if (cible === 'plateau' || cible === 'centre') {
    const c = document.querySelector('canvas')?.getBoundingClientRect();
    if (!c) return;
    x = c.left + c.width / 2; y = c.top + c.height * (cible === 'plateau' ? 0.62 : 0.55);
  } else {
    const el = [...document.querySelectorAll(cible)].find(n => n.offsetParent !== null && !n.closest('.cache'));
    if (!el) { doigt.classList.add('cache'); return; }
    const r = el.getBoundingClientRect();
    if (!r.width) { doigt.classList.add('cache'); return; }
    x = r.left + r.width / 2; y = r.top + r.height / 2;
  }
  doigt.style.left = x + 'px'; doigt.style.top = y + 'px';
  // La bulle va à l'opposé de l'élément à toucher : jamais par-dessus
  if (!bulle.classList.contains('cache')) bulle.classList.toggle('en-bas', y < innerHeight / 2);
  doigt.classList.remove('cache');
}
function suivante() {
  etat.i++;
  if (etat.etapes === BOUTIQUE_TUTO && etat.i >= BOUTIQUE_TUTO.length) { etat.actif = false; window.__tutoFini?.(); }
  afficher();
}

export const tutoriel = {
  get actif() { return etat.actif; },
  get pouceAppris() { return !!etat.pouceFait; },
  get attendPausePouce() { return etat.actif && avecPause() && !etat.pauseVue && !etat.pouceFait && etat.etapes[etat.i]?.attend === 'pouce'; }, // 28/12 (tutoPouce.js)
  finPausePouce() { etat.pauseVue = true; afficher(); }, // « Continuer » : le geste reste possible, la pause ne revient pas
  get duels() { return etat.duels; },
  commencer() { Object.assign(etat, { actif: true, i: 0, duels: 0, etapes: [...PARTIE_TUTO], pouceRate: false, pouceFait: false, pauseVue: false }); afficher(); },
  // 2e partie : la boutique (les 3 paquets gagnés)
  commencerBoutique() { Object.assign(etat, { actif: true, i: 0, etapes: BOUTIQUE_TUTO }); afficher(); },
  arreter() { etat.actif = false; afficher(); },
  // Un événement de jeu : on passe à l'étape suivante si c'est celui qu'on attend
  evenement(nom) {
    if (!etat.actif) return;
    if (nom === 'bilanDuel') etat.duels++;
    // Coup de pouce (27/12) : fait → « Bien joué ! » ; pas fait avant la fin de la manche → l'étape revient au prochain lancer de gobelins
    const ici = etat.etapes[etat.i];
    if (nom === 'pouce') { if (etat.pouceFait) return; etat.pouceFait = true; try { localStorage.setItem('tc2-aide-pouce-27-12', '1'); } catch {} montrerBravo(); if (ici?.attend === 'pouce') suivante(); return; }
    if (ici?.attend === 'pouce' && ici.saute.includes(nom)) etat.pouceRate = true;
    else if (nom === 'lance' && etat.pouceRate && !etat.pouceFait && (ici?.attend === 'vs' || ici?.attend === 'offreAug')) {
      etat.pouceRate = false; etat.etapes = [...etat.etapes]; etat.etapes.splice(etat.i, 0, ETAPE_POUCE); afficher(); return;
    }
    if (!globalThis.__TUTO_SOBRE_AVANT) {
      // étapes facultatives (« Passer ») : l'événement d'une étape plus loin (ex. « Prêt » alors que la bulle était fermée) les saute toutes
      let j = etat.i; while (etat.etapes[j]?.passer && etat.etapes[j].attend !== nom) j++;
      if (j > etat.i && etat.etapes[j]?.attend === nom) { etat.i = j; suivante(); return; }
    }
    // saute : l'événement d'une étape PLUS LOIN est arrivé (ex. lancer sans avoir déplacé le lanceur) : on saute celle-ci
    let saute = false;
    if (etat.etapes[etat.i]?.saute?.includes(nom)) { etat.i++; saute = true; }
    if (etat.etapes[etat.i]?.attend === nom) suivante(); else if (saute) afficher();
  },
};
window.__tuto = nom => tutoriel.evenement(nom);
window.__tutoActif = () => etat.actif; // 27/12 : l'aide courte du Coup de pouce se tait pendant le tutoriel (coupDePouce.js)
