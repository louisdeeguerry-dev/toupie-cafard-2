// 31/12 : groupes entre amis (Louis : « ajouter plusieurs personnes dans la même conversation »). Serveur : docs/supabase/groupes-amis.sql.
// Un groupe est une conversation de plus dans le chat (src/communaute.js) : son « pseudo » y est '#' + son numéro (aucun pseudo ne contient #).
// Aucun appel en plus : les lectures du chat passent par groupe_lecture, qui rend la réponse habituelle ET les groupes.
// Serveur sans ce SQL : un seul essai refusé par visite, puis tout comme avant, rien à l'écran. Tout couper : globalThis.__SANS_GROUPES_31_12 = true.
import { appelServeur } from './comptes.js';
import { CHAT_AVANT } from './chatOnglets.js';
import { presence } from './amis.js';
const ABSENTE = new Set(['PGRST202', '42883']), CLE = 'tc2-groupes', MAX = 8;
const QUOI = { ami_nouvelles: 'nouvelles', commu_conversations: 'conversations', commu_general: 'general', commu_prives: 'prives' };
let absents = !!globalThis.__SANS_GROUPES_31_12 || CHAT_AVANT, ouverts = false, nbSourds = 0, infos = new Map();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const brut = (balise, s) => `<${balise} translate="no">${esc(s)}</${balise}>`;
export const estGroupe = p => !!p && p[0] === '#';
export const groupesOuverts = () => ouverts;
export const sourds = () => nbSourds; // messages non lus des groupes au son coupé : dans la pastille, mais sans son
export const infoGroupe = p => infos.get(p);
export const nomDe = p => { if (!estGroupe(p)) return p; const g = infos.get(p); return !g ? '…' : g.nom || g.membres.join(', '); };
export const apercu = c => (c.d && !c.m ? `${c.d} : ${c.t}` : c.t);
export const devant = (p, court = true) => (estGroupe(p) ? '<span class="grp-icone" aria-hidden="true">👥</span>' : presence(p, court)); // un groupe n'a pas de statut en ligne
export const oublierGroupes = () => { infos = new Map(); nbSourds = 0; };
function noter(oui) { ouverts = oui; try { if (oui) localStorage.setItem(CLE, '1'); else localStorage.removeItem(CLE); } catch { /* sans mémoire */ } } // la note de patch (src/data/notes.js) n'apparaît que si les groupes sont ouverts
if (absents) noter(false);

// Remplace appelServeur pour les lectures du chat : mêmes réponses, les groupes en plus dans la liste et dans les nombres de non lus
export async function appelChat(nom, args = {}) {
  const quoi = QUOI[nom]; if (!quoi || absents) return appelServeur(nom, args);
  const groupe = estGroupe(args.p_ami); let r;
  try { r = await appelServeur('groupe_lecture', { p_quoi: groupe ? 'groupe' : quoi, p_ami: args.p_ami ?? null, p_depuis: args.p_depuis ?? 0 }); }
  catch (e) { if (!ABSENTE.has(e?.code)) throw e; absents = true; noter(false); oublierGroupes(); return groupe ? { r: 'pas_membre' } : appelServeur(nom, args); }
  if (!r) return r;
  if (groupe && r.ferme) return { r: 'pas_membre' };
  if (r.r) return r;
  noter('ng' in r); nbSourds = +r.ns || 0;
  if (quoi === 'nouvelles') { if ('messages' in r) r.messages = (+r.messages || 0) + (+r.ng || 0); } else if (quoi !== 'conversations') r.n = (+r.n || 0) + (+r.ng || 0);
  else {
    const G = (r.groupes || []).map(g => ({ ...g, p: '#' + g.g, membres: g.p || [] })); infos = new Map(G.map(g => [g.p, g]));
    if (r.amis) r.amis = [...G, ...r.amis];
  }
  return r;
}

// ---------------------------------------------------------------- Écrans (posés dans la liste du chat par src/communaute.js)
export const REFUS_GROUPE = {
  ferme: 'C\'est fermé pour le moment.', muet: 'Tu es privé de parole pour le moment.', personne: 'Choisis au moins un ami.', plein: 'Un groupe compte 8 personnes au plus.', pas_ami: 'Vous n\'êtes plus amis.', complet_lui: 'Ce joueur est déjà dans trop de groupes.',
  trop_groupes: 'Tu es déjà dans trop de groupes : quittes-en un d\'abord.', limite_jour: 'Tu as déjà beaucoup invité aujourd\'hui : réessaie demain.', nom_long: 'Ce nom est trop long.', mot: 'Ce nom contient un mot interdit.',
  lien: 'Les liens et les adresses e-mail ne sont pas autorisés.', coordonnees: 'Ne donne jamais de numéro de téléphone ici.', pas_membre: 'Tu n\'es plus dans ce groupe.', pas_chef: 'Seul le responsable du groupe peut faire ça.',
};
const nomChamp = (v = '') => `<input name="nom" type="text" maxlength="24" autocomplete="off" value="${esc(v)}" placeholder="Nom du groupe (facultatif)" aria-label="Nom du groupe">`;
export const boutonNouveau = () => '<button type="button" class="btn second grp-nouveau" data-commu="grp-nouveau">👥 Nouveau groupe</button>';
export const vueCreer = amis => `<form class="grp" data-grp="creer"><h3>Nouveau groupe</h3>${nomChamp()}<p class="petit">Choisis tes amis : 7 au plus.</p>
  <div class="grp-liste">${amis.map(p => `<label class="grp-ligne"><input type="checkbox" name="ami" value="${esc(p)}">${brut('b', p)}${presence(p, true)}</label>`).join('')}</div>
  <div class="grp-bas"><button class="btn">Créer le groupe</button><button type="button" class="btn discret" data-commu="grp-fermer">Annuler</button></div></form>`;
const sur = (question, acte, oui, qui = '') => `<div class="grp-ligne grp-sur"><span>${question}</span><button type="button" class="btn second" data-commu="${acte}" data-qui="${esc(qui)}">${oui}</button><button type="button" class="btn discret" data-commu="grp-non">Annuler</button></div>`;
export function vueGroupe(p, amis, moi, doute) { // doute : '' | 'quitter' | pseudo à retirer
  const g = infos.get(p); if (!g) return '<p class="commu-vide">Chargement…</p>';
  const la = new Set(g.membres.map(x => x.toLowerCase())), ami = new Set(amis.map(x => x.toLowerCase())), autres = amis.filter(x => !la.has(x.toLowerCase())), toi = x => x.toLowerCase() === String(moi || '').toLowerCase();
  return `<div class="grp"><div class="grp-bas"><button type="button" class="btn second" data-commu="grp-fermer" title="Retour aux messages" aria-label="Retour aux messages">←</button><button type="button" class="btn second" data-commu="grp-son" aria-pressed="${!!g.s}">${g.s ? '🔕 Remettre le son' : '🔔 Couper le son'}</button><h3><span>Membres</span> <span translate="no">${g.membres.length}/${MAX}</span></h3></div>
    <div class="grp-liste">${g.membres.map((x, i) => `<div class="grp-ligne">${toi(x) ? '<b>Toi</b>' : brut('b', x)}${ami.has(x.toLowerCase()) ? presence(x, true) : ''}${i ? '' : '<span class="petit">Responsable</span>'}${g.k && !toi(x) ? `<button type="button" class="btn discret" data-commu="grp-retirer" data-qui="${esc(x)}">Retirer</button>` : ''}</div>${doute === x ? sur('Retirer ce joueur du groupe ?', 'grp-retirer-oui', 'Retirer', x) : ''}`).join('')}</div>
    ${g.membres.length >= MAX ? '<p class="petit">Le groupe est complet.</p>' : autres.length ? `<h3>Ajouter un ami</h3><p class="petit">Il ne verra pas les messages d'avant.</p><div class="grp-liste">${autres.map(x => `<div class="grp-ligne">${brut('b', x)}${presence(x, true)}<button type="button" class="btn second" data-commu="grp-ajouter" data-qui="${esc(x)}">Ajouter</button></div>`).join('')}</div>` : ''}
    ${g.k ? `<form class="grp-bas" data-grp="nommer">${nomChamp(g.nom)}<button class="btn second">Renommer</button></form>` : ''}
    ${doute === 'quitter' ? sur('Quitter ce groupe ? Tu ne verras plus ses messages.', 'grp-quitter-oui', 'Quitter') : '<button type="button" class="btn discret grp-quitter" data-commu="grp-quitter">🚪 Quitter le groupe</button>'}</div>`;
}
