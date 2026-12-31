// Parties d'essai par lien (29/12, Louis) : …/?essai=forte-argent, sur le lien d'essai et en local seulement (jamais toupieroyale.fr).
// L'étanchéité est posée AVANT tout le reste, dans index.html : stockage en mémoire (la vraie sauvegarde n'est ni lue ni écrite), réseau
// limité aux fichiers du jeu. Ici : les préparations, la partie et le bilan. Interrupteur : globalThis.__SANS_ESSAIS_29_12 = true
import { AMELIO, paquetEntier } from './data/boutique.js';
import { DEPART, PIECE, NIVEAU_PIECE_MAX, estDepart } from './data/pieces.js';
import { STRATEGIE } from './strategies.js';
import { esc } from './outils.js';

// ---------------------------------------------------------------- LA TABLE À RÉGLER (Équilibreur)
// moi / eux : nombre de lots achetés d'avance, au vrai prix de la boutique (lot commun ; Nid : lot rare, il n'existe pas en commun).
// 29/12 (Louis : « tu m'as pas mis une toupie forte, tu m'as mis la toupie de base ») : pieces = ses pièces, niveau 5 ; les budgets ne sont
// plus égaux, tout le monde part avec le même argent en poche. Ancien essai à budget égal, pièces de départ : globalThis.__ESSAI_EGAL_29_12 = true
export const ESSAIS = {
  'forte-argent': {
    adversaires: 8,
    moi: globalThis.__ESSAI_EGAL_29_12 ? { lames: 1, poids: 1, elan: 2, puissance: 1 } : globalThis.__ESSAI_ACHATS_29_12 ? { lames: 3, poids: 2, elan: 1, puissance: 1, endurance: 2, inertie: 2 } : {}, // puissance = Rotation ; 29/12 (Louis : « sans amélioration, juste avec les pièces ») : aucun achat, ni lui ni eux. Ancien : globalThis.__ESSAI_ACHATS_29_12 = true
    pieces: globalThis.__ESSAI_EGAL_29_12 ? null : globalThis.__ESSAI_ACHATS_29_12 ? { base: 'base-lestee', couronne: 'couronne-broyeuse', pointe: 'pointe-friction', ame: 'ame-aimant', engrenage: 'engrenage-standard', ressort: 'ressort-standard' }
      : { base: 'base-cotte', couronne: 'couronne-moletee', pointe: 'pointe-friction', ame: 'ame-epouvantail', engrenage: 'engrenage-rouille', ressort: 'ressort-lamelles' }, // le plus fort de 130 montages niveau 5 joués contre la toupie de base : 93 % des duels (400), 8,5 % de rotation restante d'avance
    eux: globalThis.__ESSAI_EGAL_29_12 || globalThis.__ESSAI_ACHATS_29_12 ? { prime: 2, combo: 1, chance: 1, nid: 1 } : {}, // chance = Trèfle doré
    strategies: ['ferme', 'orpailleur', 'interets'], // src/data/strategies.js, à tour de rôle
  },
  // Même partie avec le meilleur montage d'ATTAQUE (Poids + Lames) : 63 % des duels (200) contre la toupie de base, pour juger les dégâts au contact
  attaque: { adversaires: 8, moi: {}, eux: {}, strategies: ['ferme', 'orpailleur', 'interets'],
    pieces: { base: 'base-noyau', couronne: 'couronne-broyeuse', pointe: 'pointe-tungstene', ame: 'ame-fer', engrenage: 'engrenage-planetaire', ressort: 'ressort-spirale' } },
  // 29/12 (Louis : « un test avec une toupie qui tape très fort ») : le même montage + 5 achats de Lames et 3 de Poids : 97 % des duels gagnés, 10 % de rotation d'avance (200 duels)
  'tape-fort': { adversaires: 8, moi: { lames: 5, poids: 3 }, eux: {}, strategies: ['ferme', 'orpailleur', 'interets'],
    pieces: { base: 'base-noyau', couronne: 'couronne-broyeuse', pointe: 'pointe-tungstene', ame: 'ame-fer', engrenage: 'engrenage-planetaire', ressort: 'ressort-spirale' } },
};
export const essai = globalThis.__ESSAI && ESSAIS[globalThis.__ESSAI] ? { ...ESSAIS[globalThis.__ESSAI], id: globalThis.__ESSAI } : null;

export function preparation(lots) {
  const p = { niveaux: {}, achats: {}, prix: 0 };
  for (const [id, n] of Object.entries(lots)) for (let i = 0; i < n; i++) {
    const q = paquetEntier(AMELIO[id], p.achats[id] || 0, id === 'nid' ? 'rare' : 'commune');
    p.niveaux[id] = (p.niveaux[id] || 0) + q.niveaux; p.achats[id] = (p.achats[id] || 0) + q.achats; p.prix += q.prix;
  }
  return p;
}

// Appelé par nouvellePartie (match.js), une fois les joueurs créés
export function preparerEssai(partie, pvDepart, pv) {
  const moi = preparation(essai.moi), eux = preparation(essai.eux), egal = !essai.pieces, budget = Math.max(moi.prix, eux.prix);
  partie.joueurs.forEach((j, i) => {
    const p = i ? eux : moi;
    j.niveaux = { ...p.niveaux }; j.achats = egal ? { ...p.achats } : {}; // 29/12 (Louis : Lames à plus de 200 💰 dès le 1er achat) : les lots offerts ne font pas monter les prix
    if (!i) {
      if (egal) { partie.argent += budget - p.prix; return; }
      j.equipe = Object.freeze({ ...essai.pieces }); j.nivPieces = Object.freeze(Object.fromEntries(Object.values(essai.pieces).map(id => [id, estDepart(id) ? 1 : NIVEAU_PIECE_MAX]))); j.skins = [];
      j.vies = j.pvMax = pvDepart(pv, j.equipe, j.nivPieces); return;
    }
    j.equipe = { ...DEPART }; j.nivPieces = Object.fromEntries(Object.values(DEPART).map(id => [id, 1])); j.skins = []; // toupie de base
    j.vies = j.pvMax = pvDepart(pv, j.equipe, j.nivPieces);
    j.terrain = 'aucun'; j.argent = partie.argentBase + (egal ? budget - p.prix : 0);
    j.strategie = essai.strategies[(i - 1) % essai.strategies.length]; j.style = 'eco'; j.focus = null;
  });
  partie.essai = { budget: egal ? budget : 0, moi, eux, duels: [], argent: {} };
}
export const noterDuel = (partie, d) => partie.essai?.duels.push(d);
export function noterGain(partie, x) { const E = partie.essai; if (E && x > 0) { const m = partie.manche + 1; E.argent[m] = (E.argent[m] || 0) + x; } }

const nomsLots = lots => Object.entries(lots).map(([id, n]) => `${AMELIO[id].nom} ×${n}`).join(', ') || 'aucun achat au départ';
export function afficherPastille() {
  const b = document.createElement('div'); b.id = 'essaiPastille'; b.textContent = '🧪 Partie d\'essai';
  b.style.cssText = 'position:fixed;top:env(safe-area-inset-top);left:50%;transform:translateX(-50%);z-index:1001;background:#f7b801;color:#1b0f05;font:700 10px/1 system-ui,sans-serif;padding:1px 8px 2px;border-radius:0 0 8px 8px;pointer-events:none';
  document.body.appendChild(b);
}
export function quitterEssai() { location.href = location.pathname; } // le vrai jeu, sans le paramètre

export function bilanEssai(partie, place, etape) {
  const E = partie.essai, v = document.createElement('div'); v.id = 'essaiBilan'; v.className = 'voile'; v.style.zIndex = 1000;
  const res = d => d.gagne === true ? '<b style="color:#7ee081">Gagné</b>' : d.gagne === false ? '<b style="color:#ff8a7a">Perdu</b>' : 'Égalité', total = Object.values(E.argent).reduce((a, x) => a + x, 0);
  const lignes = E.duels.map(d => `<tr><td>${d.etape}</td><td>${esc(d.adversaire)} <small>${esc(STRATEGIE[d.strategie]?.nom || '')}</small></td><td>${res(d)}</td><td>${d.reste == null ? '–' : Math.round(d.reste * 100) + ' %'}</td><td>${d.perdus ? '−' + d.perdus : '0'}</td><td>${d.enleves ? '−' + d.enleves : '0'}</td></tr>`).join('');
  v.innerHTML = `<style>#essaiBilan{padding:calc(16px + env(safe-area-inset-top)) 6px 6px;box-sizing:border-box}#essaiBilan .panneau{width:min(960px,100%);max-height:100%;overflow:auto;box-sizing:border-box;text-align:center;padding:10px}#essaiBilan h2{margin:0 0 4px;font-size:19px}#essaiBilan p{margin:4px 0;font-size:12px}
    #essaiBilan table{width:100%;border-collapse:collapse;font-size:12px;line-height:1.2}#essaiBilan th,#essaiBilan td{padding:2px;border-bottom:1px solid #5a4330;text-align:center}#essaiBilan td:nth-child(2){text-align:left;max-width:0;width:44%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#essaiBilan small{opacity:.75}
    #essaiBilan .gains{display:flex;flex-wrap:wrap;gap:2px 8px;justify-content:center;font-size:12px;line-height:1.3}#essaiBilan .actions{margin-top:8px;display:flex;gap:8px;justify-content:center}
    @media(min-width:721px){#essaiBilan .essai-deux{display:grid;grid-template-columns:3fr 2fr;gap:16px;align-items:start}}
    #essaiBilan .panneau{display:flex;flex-direction:column;overflow:hidden}#essaiBilan .essai-deux{overflow:auto;min-height:0}#essaiBilan thead th{position:sticky;top:0;background:#2b1c10}#essaiBilan .panneau>:not(.essai-deux){flex:none}</style>
    <div class="panneau" role="dialog" aria-modal="true" aria-labelledby="essaiTitre">
    <h2 id="essaiTitre">🧪 ${place}${place === 1 ? 're' : 'e'} place sur ${partie.joueurs.length} · fin à l'étape ${etape}</h2>
    <p>Toi : ${nomsLots(essai.moi)}${essai.pieces ? ` + pièces niveau ${NIVEAU_PIECE_MAX} : ${Object.values(essai.pieces).filter(id => !estDepart(id)).map(id => PIECE[id].nom).join(', ')}` : ''}<br>Eux : ${nomsLots(essai.eux)}${essai.pieces ? ', pièces de départ' : ` · budget égal : ${E.budget} 💰 chacun`} · perte minimum par duel : ${globalThis.__PERTE_MIN_ESSAI ?? 5} PV</p>
    <div class="essai-deux"><table><thead><tr><th>Étape</th><th>Adversaire</th><th>Duel</th><th>Reste au gagnant</th><th>Tes PV</th><th>Ses PV</th></tr></thead><tbody>${lignes}</tbody></table>
    <div><p><b>Argent gagné par manche</b> (total ${total} 💰)</p><div class="gains">${Object.entries(E.argent).map(([m, x]) => `<span>${m} : <b>${x}</b></span>`).join('')}</div></div></div>
    <div class="actions"><button class="btn" id="essaiRejouer" type="button">Rejouer l'essai</button> <button class="btn second" id="essaiFin" type="button">Retour au vrai jeu</button></div></div>`;
  document.body.appendChild(v);
  v.querySelector('#essaiRejouer').onclick = () => location.reload(); v.querySelector('#essaiFin').onclick = quitterEssai;
}
