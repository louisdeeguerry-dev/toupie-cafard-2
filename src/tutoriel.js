// Tutoriel guidé (obligatoire avant les vraies parties). 1re partie : une vraie partie contre des bots faciles, raccourcie
// (6 lancers contre les cafards, 2 duels). 2e partie : la boutique (récompense = 3 petits paquets à ouvrir).
// Une bulle COURTE explique chaque étape, et un doigt 👆 avec un halo montre OÙ cliquer (il suit l'élément visé).
// Les autres modules signalent les actions par window.__tuto?.(evenement) : 'lance', 'bilan', 'achat', 'relance', 'bannir',
// 'pret', 'duel', 'bilanDuel', puis 'ouverture', 'boiteOuverte', 'finOuverture', 'atelier'.

// cible : sélecteur de l'élément à montrer ; 'plateau' = le bas du plateau de jeu (là où l'on vise)
const PARTIE_TUTO = [
  { attend: 'lance', cible: 'plateau', texte: '🎓 <b>Garde appuyé</b> sur le plateau pour viser, <b>relâche</b> pour lancer ta toupie.' },
  { attend: 'bilan', texte: 'Ta toupie écrase les cafards : chacun rapporte des 💰.' },
  { attend: 'achat', cible: '#bilanContenu .offre:not([disabled])', texte: '🛒 <b>Achète une amélioration</b> : clique une offre.' },
  { attend: 'relance', passer: true, cible: '#relancer', texte: '🎲 <b>Relancer</b> change les 4 offres. Essaie !' },
  { attend: 'bannir', passer: true, cible: '[data-bannir]', texte: '🚫 Clique <b>2 fois</b> sur 🚫 pour bannir une offre (1 seule fois par partie).' },
  { attend: 'pret', cible: '#pret', texte: 'Clique <b>« Prêt ▶ »</b> pour continuer.' },
  { attend: 'duel', texte: 'Encore 2 lancers. Vise les <b>groupes</b> de cafards !' },
  { attend: 'bilanDuel', texte: '⚔️ <b>DUEL !</b> Lance ta toupie, puis regarde : la première qui s\'arrête perd des points de vie (le % de rotation qui reste à l\'autre).' }, // pas de doigt : une fois lancée, cliquer ne sert à rien
  { attend: 'pret', cible: '#pret', texte: 'Les cafards deviennent plus forts : achète, puis <b>« Prêt ▶ »</b>.' },
  { attend: 'bilanDuel', texte: null }, // dernier duel : la récompense s'affiche ensuite
];
const BOUTIQUE_TUTO = [
  { attend: 'ouverture', cible: '#ouvrirBoite', texte: '📦 Tu as gagné <b>3 petits paquets</b> ! Clique sur <b>« Ouvrir »</b>.' },
  { attend: 'boiteOuverte', cible: 'centre', texte: '👆 <b>Clique sur les boîtes</b> pour les ouvrir.' },
  { attend: 'finOuverture', cible: '#finOuverture', texte: 'Bravo ! Clique <b>« Continuer »</b>.' },
  { attend: 'atelier', cible: '#nav [data-nav="atelier"]', texte: 'Va dans l\'<b>Atelier</b> pour équiper tes nouvelles pièces.' },
];

const etat = { actif: false, i: 0, duels: 0, etapes: PARTIE_TUTO };
let bulle = null, doigt = null, minuteur = null;
function afficher() {
  if (!bulle) {
    bulle = document.createElement('div'); bulle.id = 'guide'; document.body.appendChild(bulle);
    bulle.addEventListener('click', e => { if (!e.target.closest('#guidePasser')) bulle.classList.toggle('reduit'); }); // toucher : réduire / rouvrir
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
  if (e.cible) { placerDoigt(e.cible); minuteur = setInterval(() => placerDoigt(e.cible), 250); } // l'élément peut bouger ou apparaître
}
// Le doigt se pose sur l'élément visé (le premier visible) ; caché s'il n'est pas à l'écran
function placerDoigt(cible) {
  let x, y;
  if (cible === 'plateau' || cible === 'centre') {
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
  bulle.classList.toggle('en-bas', y < innerHeight / 2);
  doigt.classList.remove('cache');
}
function suivante() {
  etat.i++;
  if (etat.etapes === BOUTIQUE_TUTO && etat.i >= BOUTIQUE_TUTO.length) { etat.actif = false; window.__tutoFini?.(); }
  afficher();
}

export const tutoriel = {
  get actif() { return etat.actif; },
  get duels() { return etat.duels; },
  commencer() { Object.assign(etat, { actif: true, i: 0, duels: 0, etapes: PARTIE_TUTO }); afficher(); },
  // 2e partie : la boutique (les 3 paquets gagnés)
  commencerBoutique() { Object.assign(etat, { actif: true, i: 0, etapes: BOUTIQUE_TUTO }); afficher(); },
  arreter() { etat.actif = false; afficher(); },
  // Un événement de jeu : on passe à l'étape suivante si c'est celui qu'on attend
  evenement(nom) {
    if (!etat.actif) return;
    if (nom === 'bilanDuel') etat.duels++;
    if (etat.etapes[etat.i]?.attend === nom) suivante();
  },
};
window.__tuto = nom => tutoriel.evenement(nom);
