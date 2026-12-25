// 24/12 (Louis : « la personne qui sera première du classement le 28 février gagnera 100 € ») : écran du concours et classement public.
// Points et classement viennent du serveur (docs/supabase/concours.sql), jamais de la sauvegarde du joueur. Mode d'emploi : docs/CONCOURS.md
// ouvert: false → rien ne s'affiche. À passer à true seulement quand le classé en ligne marche, que concours.sql est installé et que
// le règlement est complet. Aperçu en local : ?concours=1 (avec les comptes factices : un classement d'exemple).
import { estLocal } from './save.js';
import { classementConcours, compteConnecte } from './comptes.js';
import { t } from './i18n.js';
import { esc } from './outils.js';

export const CONCOURS = { ouvert: false, prix: 100, fin: Date.parse('2027-03-01T00:00:00+01:00') }; // premier instant qui ne compte plus (heure de Paris)
const AFFICHES = 10; // le serveur en envoie 20
const $ = id => document.getElementById(id);
const nb = n => Number(n).toLocaleString('fr-FR');
const visible = () => CONCOURS.ouvert || (estLocal() && new URLSearchParams(location.search).get('concours') === '1');

export function tempsRestant(maintenant = Date.now()) {
  const h = Math.floor((CONCOURS.fin - maintenant) / 3600000);
  if (h < 0) return 'Concours terminé';
  if (h >= 48) return `Encore ${Math.floor(h / 24)} jours`;
  return h >= 1 ? `Encore ${h} h` : 'Moins d\'une heure';
}

export function initConcours() {
  if (!visible()) return;
  document.body.classList.add('concours');
  $('menuConcours').classList.remove('cache');
  $('menuConcoursTemps').textContent = tempsRestant();
}

let demande = 0;
export async function majConcours() {
  const moi = ++demande, zone = $('concoursListe');
  $('concoursTemps').textContent = `⏳ ${tempsRestant()}`;
  if (!compteConnecte()) { zone.innerHTML = '<div class="petit">Tu joues sans compte : crée un compte gratuit pour voir le classement et participer.</div>'; return; }
  zone.innerHTML = '<div class="petit">Chargement du classement…</div>';
  let c; try { c = await classementConcours(); } catch (e) { console.warn('Classement du concours', e); }
  if (moi !== demande) return; // écran rouvert entre-temps
  if (!c) { zone.innerHTML = '<div class="petit">Classement indisponible pour l\'instant. Réessaie dans un moment.</div>'; return; }
  const ligne = (j, sepa = '') => `<div class="cc-ligne ${j.moi ? 'moi' : ''} ${j.rang === 1 ? 'premier' : ''} ${sepa}"><b>${j.rang === 1 ? '🥇' : j.rang}</b><span translate="no">${esc(j.pseudo)}</span><b>${nb(j.points)} pts</b></div>`;
  const premiers = c.premiers.slice(0, AFFICHES), dedans = premiers.some(j => j.moi);
  zone.innerHTML = (premiers.map(j => ligne(j)).join('') || '<div class="petit">Personne n\'a encore de points : la première place est libre.</div>')
    + (c.moi && !dedans ? ligne({ ...c.moi, pseudo: t('Toi'), moi: true }, 'separe') : '')
    + (!c.moi ? '<div class="petit">Tu n\'as pas encore de points : joue une partie classée pour entrer au classement.</div>' : '')
    + (c.fini ? '<div class="petit">Le concours est terminé. Le résultat est officiel après vérification des parties.</div>' : '');
}
