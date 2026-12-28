// Marché noir (27/12/2026) : applique à la sauvegarde les pièces payées que le serveur a livrées.
// Le serveur donne, pour chaque pièce, le TOTAL acheté au marché noir, livré et non remboursé (mes_achats().marche, docs/supabase/marche-noir.sql).
// La sauvegarde garde le total déjà pris en compte (save.marcheVu) et n'applique que la différence, comme les boîtes (save.boitesPayees) :
// relire ne donne rien de plus, une page fermée ou une réponse perdue se rattrape au chargement suivant, sur n'importe quel appareil.
// Une pièce reçue compte comme une pièce trouvée dans une boîte : un exemplaire de plus (niveau suivant). Déjà au niveau max (achat fait
// juste avant d'atteindre le niveau 5 sur un autre appareil) : un skin de la pièce, comme un doublon de boîte.
// Remboursement ou contestation (jamais proposés, mais possibles par la banque) : l'exemplaire est repris.
import { marquerNouveau } from './save.js';
import * as origines from './origines.js'; // 27/12 : journal de progression (pièce reçue sans boîte)
import { SKINS, FAMILLES } from './skins.js';
import { PIECE, DEPART, nivMaxPiece } from './data/pieces.js';

export function appliquerMarche(save, marche) {
  const recus = [];
  if (!marche || typeof marche !== 'object') return { recus, change: false };
  const vu = (save.marcheVu ||= {});
  let change = false;
  // Les pièces déjà vues sont parcourues aussi : le serveur ne compte que les achats livrés, si le seul achat d'une pièce est
  // contesté, elle disparaît de sa réponse (total 0). Seulement si la réponse contient bien « marche » (sinon : rien de repris).
  for (const id of new Set([...Object.keys(marche), ...Object.keys(vu)])) {
    const p = PIECE[id], n = Math.max(0, Math.floor(+marche[id] || 0)), ecart = n - (vu[id] || 0);
    if (!p || !ecart) continue;
    vu[id] = n; change = true;
    for (let i = 0; i < ecart; i++) { recus.push(donner(save, p)); origines.piece(save, 'marche', id); }
    for (let i = 0; i > ecart; i--) reprendre(save, p);
  }
  return { recus, change };
}

function donner(save, p) {
  const id = p.id, col = (save.collection ||= {});
  if ((col[id] || 0) >= nivMaxPiece(p) && SKINS[id]) {
    const a = ((save.skins ||= {})[id] ||= []), libres = Object.keys(FAMILLES).filter(f => !a.includes(f));
    if (libres.length) {
      const famille = libres[Math.floor(Math.random() * libres.length)];
      a.push(famille); (save.skinsChoisis ||= {})[id] ??= famille;
      return { type: 'skin', piece: p, famille };
    }
  }
  const neuve = !col[id];
  col[id] = (col[id] || 0) + 1; marquerNouveau(save, id);
  return { type: 'piece', piece: p, neuve, exemplaires: col[id] };
}

function reprendre(save, p) {
  const col = save.collection || {};
  if (!col[p.id]) return;
  col[p.id]--;
  if (!col[p.id]) { delete col[p.id]; if (save.equipe?.[p.slot] === p.id) save.equipe[p.slot] = DEPART[p.slot]; }
}
