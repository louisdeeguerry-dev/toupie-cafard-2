// 31/12 (Louis : « une fois que tout le monde est dans la partie, tout le monde a 15-20 secondes pour choisir son build. Il le valide, et la partie se lance ») :
// écran « Choisis ton build », le même temps chez tous (tenu par l'hôte, src/multi.js). Toucher un build l'équipe : la toupie et ses stats changent.
// Tant que tous n'ont pas validé, on peut changer d'avis. Temps écoulé : le build équipé part. Ancien fonctionnement : globalThis.__SANS_CHOIX_BUILD_31_12 = true
import { $, esc } from './outils.js';
import { son, tableauStats } from './ui.js';
import { niveauxToupie } from './stats.js';
let E = null; // { c : état du salon (fin, n, total), o : actions du jeu, ok : validé, horloge }
export function ouvrirChoix(c, o) {
  if (E) { E.c = c; return battre(); }
  E = { c, o, ok: false, horloge: setInterval(battre, 200) };
  document.body.classList.add('en-choix'); o.montrer(); rendre(); battre(); $('cbValider').focus({ preventScroll: true });
}
// build : celui avec lequel la partie part vraiment (un changement de la dernière seconde peut arriver trop tard chez l'hôte)
export function fermerChoix(build = null) {
  const e = E; if (!e) return; E = null; clearInterval(e.horloge); document.body.classList.remove('en-choix');
  if (Number.isInteger(build)) e.o.equiper(build);
}
function rendre() {
  const s = E.o.save();
  $('cbBuilds').innerHTML = s.builds.map((b, i) => `<button type="button" class="cb-build" data-choix="${i}" aria-pressed="${i === s.buildActif}">${esc(b.nom)}</button>`).join('');
  $('cbStats').innerHTML = tableauStats(niveauxToupie(s.equipe, {}, s.niveauxPieces));
}
function battre() {
  if (!E) return; const reste = Math.max(0, E.c.fin - performance.now()), fini = !reste;
  $('cbTemps').textContent = Math.ceil(reste / 1000); $('cbBarre').style.transform = `scaleX(${Math.min(1, reste / 20000)})`;
  $('choixBuild').classList.toggle('presse', reste < 5000);
  const n = E.c.n || 0; $('cbCompte').textContent = `Joueurs prêts : ${n} / ${E.c.total || 8}`;
  $('cbValider').textContent = fini ? 'La partie commence…' : E.ok ? 'Changer de build' : 'Valider ce build';
  $('cbValider').classList.toggle('second', E.ok && !fini); $('cbValider').disabled = fini;
  $('cbEtat').textContent = E.ok && !fini ? 'Build validé. En attente des autres joueurs…' : '';
  for (const b of $('cbBuilds').children) b.disabled = fini;
}
function valider(ok) { E.ok = ok; E.o.envoyer(ok); battre(); }
$('cbValider')?.addEventListener('click', () => { if (!E) return; son?.('choix', { volume: 0.6 }); valider(!E.ok); });
$('cbBuilds')?.addEventListener('click', e => {
  const b = e.target.closest('[data-choix]'); if (!b || !E || b.disabled) return;
  const i = +b.dataset.choix; if (i === E.o.save().buildActif) return;
  son?.('choix', { volume: 0.6 }); E.o.equiper(i); rendre(); valider(false); $('cbBuilds').children[i]?.focus({ preventScroll: true });
});
