// 2/01 : boutique, onglets « Cartons » et « Cosmétiques » (src/cosmetiques.js). Le stock « Mes cartons » reste visible dans les deux.
import { ANIMATIONS, cosmetiquesOuverts, possede, equipee, equiper } from './cosmetiques.js';
import { apercuPV } from './animationsPV.js';
import { deplierTiroir } from './boutique3d.js';
const $ = id => document.getElementById(id); let Q = null, apercus = {};
export function brancherCosmetiques(q) { // q : { save, sauver, son }
  const P = document.querySelector('#boutiqueMeta .panneau'), tete = P?.querySelector('.bm-tete'); if (!P || !tete || !cosmetiquesOuverts()) return; Q = q;
  const o = document.createElement('div'); o.className = 'bm-onglets'; o.setAttribute('role', 'tablist');
  o.innerHTML = '<button type="button" role="tab" data-onglet-bm="cartons">Cartons</button><button type="button" role="tab" data-onglet-bm="cosmetiques">Cosmétiques</button>';
  const z = document.createElement('div'); z.id = 'cosmetiques'; z.innerHTML = '<h3 class="bm-rangee">Animations de fin de duel</h3><p class="petit">Elles jouent quand tu retires des points de vie à l\'adversaire, et il les voit aussi. Touche une image pour l\'aperçu.</p><div class="cosm-liste"></div>';
  tete.before(o); P.append(z); P.classList.add('a-onglets');
  o.addEventListener('click', e => { const b = e.target.closest('[data-onglet-bm]'); if (b) { Q.son(); onglet(b.dataset.ongletBm); } });
  z.addEventListener('click', e => {
    const a = e.target.closest('.cosm-apercu'), b = e.target.closest('[data-equiper]');
    if (a) { for (const [id, x] of Object.entries(apercus)) if (id !== a.dataset.apercu) x.arreter(); apercus[a.dataset.apercu]?.jouer(); }
    else if (b && !b.disabled && equiper(Q.save(), b.dataset.equiper)) { Q.son(); Q.sauver(); etats(); }
  });
  addEventListener('tc2-page', () => { if (document.body.dataset.page !== 'boutiqueMeta') onglet('cartons'); }); // on revient toujours sur les cartons
  onglet('cartons');
}
function onglet(x) {
  const P = document.querySelector('#boutiqueMeta .panneau'), c = x === 'cosmetiques'; P.classList.toggle('en-cosmetiques', c); P.scrollTop = 0;
  for (const b of P.querySelectorAll('[data-onglet-bm]')) { const oui = b.dataset.ongletBm === x; b.classList.toggle('on', oui); b.setAttribute('aria-selected', String(oui)); }
  if (c) { deplierTiroir(true); rendre(); } /* téléphone : tiroir ouvert, toutes les animations se voient */ else for (const a of Object.values(apercus)) a.arreter();
}
function rendre() {
  const L = $('cosmetiques').querySelector('.cosm-liste'); apercus = {};
  L.innerHTML = ANIMATIONS.map(a => `<div class="cosm-carte" data-cosm="${a.id}"><button type="button" class="cosm-apercu" data-apercu="${a.id}" title="Voir l'animation"></button><b>${a.nom}</b><button type="button" class="btn" data-equiper="${a.id}"></button></div>`).join('');
  for (const e of L.querySelectorAll('.cosm-apercu')) apercus[e.dataset.apercu] = apercuPV(e, e.dataset.apercu);
  etats();
}
function etats() {
  const s = Q.save(), e = equipee(s);
  for (const b of document.querySelectorAll('#cosmetiques [data-equiper]')) { const id = b.dataset.equiper, a = possede(s, id), ici = id === e; b.textContent = !a ? 'Bientôt' : ici ? 'Équipée' : 'Équiper'; b.disabled = !a || ici; b.classList.toggle('second', !a || ici); b.closest('.cosm-carte').classList.toggle('on', ici); }
}
