// « Partie trouvée » : la toupie du joueur traverse l'écran (30/12/2026). REMPLACEMENT SIMPLE en attendant l'animation de l'Artiste,
// qui remplace ce fichier en gardant le contrat : jouerPartieTrouvee(conteneur, { toupie, reduire }) → { fini: Promise, arreter() }.
// toupie : { equipe, skins, bureau, terrain, nivPieces, pseudo } (profilMoi, main.js). reduire : le joueur a demandé moins d'animations.
export function jouerPartieTrouvee(conteneur, { reduire = false } = {}) {
  if (reduire || !conteneur.animate) return { fini: Promise.resolve(), arreter() {} };
  const img = document.createElement('img');
  img.src = 'assets/icones-maison/128/accueil.png'; img.alt = ''; img.className = 'pt-passage'; conteneur.append(img);
  const a = img.animate([{ transform: 'translate(-70vw, 12vh) rotate(-25deg) scale(.8)' }, { transform: 'translate(0, 0) rotate(8deg) scale(1.5)', offset: 0.55 }, { transform: 'translate(75vw, -14vh) rotate(30deg) scale(1)' }], { duration: 1200, easing: 'cubic-bezier(.4,0,.5,1)' });
  const arreter = () => { a.cancel(); img.remove(); };
  return { fini: a.finished.then(() => img.remove(), () => {}), arreter };
}
