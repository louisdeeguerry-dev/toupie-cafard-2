// Point d'entrée : relie l'atelier, la partie et la boucle de rendu.
import * as THREE from 'three';
import { renderer, scene, camera, vitrine, vitrineCam, prechaufferScene, supportVitrine, chaufferJeu, brancherGroupeur } from './scene.js';
import { demarrerLangue, brancherSelecteurLangue, t as traduire } from './i18n.js';
import { majModeles, selection as selectionAtelier, majAtelier, terrainVitrine, initControles, controlesActifs, bureauVitrine } from './atelier3d.js';
import { porteComptes, cadeauPermis, proposerCompte, pseudoCompte, ouvrirCompte, comptesActifs, sauvegardeEnvoyee, joueurConnecte, appelServeur } from './comptes.js';
import { verifierRecompense, noterAvantPartie, programmerFin, noterInstant, fenetreRemise, ouvrirRecompenses, fusionRecompensesMois, recompensesActives } from './recompensesRang.js'; // 29/12 : récompenses de fin de mois (rang classé)
import { ACTUALISATION, versionActuelle, versionEnLigne, nouvelleVersionAuto, retourDePaiement, recharger, motApresMiseAJour } from './actualisation.js';
// 26/12 (Louis : « Oui, tu peux mettre le compteur en ligne », 25/12) : compteur anonyme de joueurs, src/compteur.js. Sans compteur : globalThis.__SANS_COMPTEUR_26_12 = true
import { compterJoueur, compterPartie } from './compteur.js';
import { envoyerReleve } from './releve.js'; // 28/12 : relevé anonyme des vraies parties, interrupteur à lui seul : globalThis.__SANS_RELEVE_PARTIES
import { initNotifications, proposer as proposerNotifications } from './notifications.js'; // 27/12 : rappel des missions du jour
let avisDepart = ''; // 26/12 (étape 5) : message montré avec le 1er bandeau de la partie (sinon « Lancer 1/3 » l'efface aussitôt)
let partieComptee = null; // joueur (partie.moi) de la dernière partie comptée : une partie n'est comptée qu'une fois
import { pseudoAppareil, nomRecu, nomsDistincts } from './data/pseudos.js';
import { brancherAmis, ouvrirAmis, majAmis, salonFerme } from './amis.js'; // 28/12 : amis par pseudo
import { trouveeOuverte } from './partieTrouvee.js';
import { ouvrirChoix, fermerChoix } from './choixBuild.js'; // 31/12 : « Choisis ton build » avant une partie trouvée
import { brancherCommunaute, pageCommunaute } from './communaute.js'; // 30/12 : page Communauté (fermée tant que le serveur n'est pas installé)
import { demarrer as demarrerSuivi, gainBoites, rapprocher } from './origines.js';
import { charger, sauver, monnaieTouchee, estLocal, CLE_AVANT_TEST, reinitialiser, changerBuild, creerBuild, supprimerBuild, niveauxAuMax } from './save.js';
import { lanceur, majLanceur, lancerDirect, modeleLanceur } from './launcher.js';
import { pausePouce, recadrePause } from './tutoPouce.js'; // 28/12 : pause et dessin du Coup de pouce au 1er lancer du tutoriel
import { majCoupDePouce } from './coupDePouce.js'; // 26/12 : Coup de pouce (geste, repère 👆, aide)
import { lancerDansEtape, lancersDansEtape, capacite, degatsPV, etape as etapeMatch, restePct , toucherInterets, resteCamp, diviseurCamp } from './match.js';
import { PARTIE as PARTIE_CFG } from './config.js';
import { essai, afficherPastille, quitterEssai, bilanEssai } from './essais.js'; // 29/12 : partie d'essai par lien
import { partie, tutoSobre, nouvellePartie, commencerManche, majPartie, majReseauDuel, tracerDuel, duelTempsReel, prechaufferSolo, brancherInterface, lancer, abandonner, acheter, _interne } from './match.js';
import { majFx, majBarres, majEtincelles, facteurTemps, majTrainees, etincelles, preparerImpact } from './fx.js';
import { majCamera, rendre, secouer } from './scene.js';
import { suiviActif, duelActif } from './camSuivi.js';
import { initFond, surFond, prochaineImage } from './horlogeFond.js'; // 31/12 : fenêtre cachée, la partie en ligne continue
import { presenterDuel, prechargerPresentation, jeuCacheParVS } from './presentation.js';
import { Vector3 as THREE_V } from 'three';
import { tutoriel } from './tutoriel.js';
import { PIECES, estDepart, PIECE as PIECE_PAR_ID, PENTE_GLOBALE, POINT } from './data/pieces.js';
import { creerToupie, libererToupie, chargerModeles, modelesEquipe, modelesEquipePrets, PERF_SOLO_AVANT, geometriesModele, modeleDetaille, modeleBrut, definirMesSkins } from './topMesh.js';
import { majSkins, SKINS, NB_SKINS, FAMILLES, nomSkin } from './skins.js';
import { habiller, placerVitrine, appliquerBureau, animerBureau, bureauCourant } from './scene.js';
import { vitrineNeon, majVitrineNeon } from './vitrineNeon.js';
import { quandResultat, pointsServeur, lireLadder } from './classe.js'; // 27/12 : statistiques du classé (29/12 : points pour les récompenses de fin de mois)
import { compterClassee } from './progression.js';
import { classeEnLigne, normaleEnLigne, matchNormale, rechercher, initClasse, partieEnCours, jouerMatch, matchClasse, finMaPartie, quitterMatch, afficherResultat, apresRetour, choisirMonBuild, siJePars, majDepart, quandMeilleur, suiviEnCours, rechercheEnCours, annulerRecherche, toupieChangee } from './classe.js'; import { passageTrouvee } from './partieTrouvee.js'; // 24/12 : parties classées sur le serveur // 24/12 : accueil « la vitrine » (nouvelle interface seulement)
const UI2 = document.documentElement.classList.contains('ui2');
if (globalThis.__CROIX_ACCUEIL_AVANT) document.documentElement.classList.add('croix-avant'); // 26/12 : sans la ✕ de retour à l'accueil (Missions, Réglages, Entre amis, Boutique, Collection, Classement, compte) ni Échap sur Classement et compte
else {
  document.getElementById('compteCroix')?.addEventListener('click', () => document.getElementById('comptePlusTard')?.click()); // = « Continuer sans compte »
  addEventListener('keydown', e => { // Échap ferme le Classement, et le compte quand on peut continuer sans compte (les écrans, eux, reviennent déjà à l'accueil plus bas)
    if (e.key !== 'Escape') return;
    const l = document.getElementById('ladderVoile') || document.getElementById('concoursVoile') || document.getElementById('recompensesVoile'), c = document.getElementById('compte'), p = document.getElementById('comptePlusTard');
    if (l) l.remove(); else if (c && !c.classList.contains('cache') && p && !p.classList.contains('cache')) p.click(); else return;
    e.stopImmediatePropagation();
  }, true);
}
if (globalThis.__DISCORD_ACCUEIL_AVANT) document.documentElement.classList.add('discord-avant'); // 26/12 : ancien placement du bouton Discord de l'accueil (sur 🏅 au téléphone, 6 px sous JOUER sur PC)
if (globalThis.__DISCORD_LARGE_AVANT_31_12) document.documentElement.classList.add('discord-large'); // 31/12 : ancien bouton Discord large au téléphone, par-dessus le nom du build
import { adopterModeleCafard, preparerRenduCafards, figurantsCafards, gobelinPret, chargerGobelinsEspeces } from './bugs.js';
import { activerAudio, ronron, musique, basculerMusique, musiqueActive, sfx, baisserMusique, ronronPointe, chantPointe, themeMusique, ambianceBureau, sortieDePartie } from './audio.js';
import { jouerAnimationPV } from './animationsPV.js'; // 2/01 : animations de fin de duel
import { DEFAUT as ANIM_PV_DEFAUT, equipee as animEquipee, animationDe, fusionCosmetiques } from './cosmetiques.js';
import { brancherCosmetiques } from './boutiqueCosmetiques.js';
import { MES_CARTONS, brancherMesCartons } from './mesCartons.js'; // 2/01 : « Mes cartons » à l'accueil, stock en haut de la boutique
import * as UI from './ui.js';
import { ouvrirConcours } from './concours.js'; // 27/12 : fenêtre du concours des 100 € (bouton de l'écran Classée)
import { traiterLien, cadeauxAAnnoncer, TEXTE_ARRIVEE, TEXTE_DEJA, cadeau, fenetreAAnnoncer, fenetreVue, fusionCadeaux } from './cadeaux.js'; // 27/12 : lien cadeau …/?cadeau=insta
import { initEmotes } from './emotes.js';
import { initIcones } from './icones.js';
import { VERSION } from './config.js';
import { TOUPIES_GROUPEES, grouperToupies } from './toupiesGroupees.js';
import { avertirSansCarte } from './carte-graphique.js'; // 30/12 : avis unique si le navigateur dessine sans carte graphique
import { initParametres, surveillerPerf, cameraSuit, cameraDuelSuit, vueSuivie, basculerVue } from './parametres.js';
import { demarrerOuverture, cliquerOuverture, finirOuverture, tournerPieces, definirEclat, definirFin, definirPasser, accelerer, etatOuverture } from './ouverture-niche.js'; // 26/12 : nouvelle ouverture (niche du magasin 3D) ; ./ouverture3d.js sert de secours
import { preparerBoutique3d, boutique3d, boutique3dActive, majBoutique3d, pointer as pointer3d, survoler as survoler3d, appuyer as appuyer3d, relacher as relacher3d, choisir as choisir3d, mouvement as mouvement3d, boutiqueNette, brancherEtal, versCarteMarche, COUCHE as COUCHE3D } from './boutique3d.js';
let boutique3dPanne = false; // chargement raté ou erreur du magasin 3D : le panneau de la boutique suffit pour acheter
import { RARETES, SLOTS } from './data/pieces.js';
import { creerDefi, rejoindreDefi } from './enligne.js';
import { initSucces, liste as listeSucces, aReclamerSucces, reclamerSucces, debutFini, prochain as prochainSucces, aAnnoncer as succesAAnnoncer, retroAAnnoncer, verifier as verifierSucces, PALIERS, SUCCES_AVANT } from './succes.js';
import { initMissions, missions, aReclamer, aReclamerPeriode, reclamer, enregistrer as enregistrerMission, PERIODES, finPeriode, bonus as bonusMissions, reclamerBonus } from './missions.js';
import { PASS, achatsVisibles, passActif, multiplicateurPass, joursRestants, activerPassEssai, lotsEurosVisibles, enLocal, prixLocal } from './pass.js';
import { paiementPret, payer, lireLivraisons, LIENS_LEGAUX, boitesInterditesIci } from './paiement.js'; // 26/12 : paiement Stripe en mode test, ÉTEINT (PAIEMENT_ACTIF)
import { demarrerMarche, majMarche, etatMarche } from './marcheNoir.js'; // 27/12 : marché noir de la boutique (caché tant que le serveur n'est pas prêt)
import { htmlChances } from './chances.js'; // 26/12 : chances réelles des boîtes, calculées depuis le tirage // 26/12 : pass de combat (caché : ?achats=1)
import { creerSalon, rejoindreSalon, fermerSalon, quitterPartie, lancerPartie as lancerMulti, choisirBots, choisirMode, compo, salon as SALON, MAX_JOUEURS, repriseSauvee, oublierReprise } from './multi.js';
import { demarrerAmi, messageAmi, quitterAmi, demarrerEntrainement } from './match.js';
import { recompenser, RECOMPENSES_AVANT, boitesDeRang, MODES, MODE_BOTS_AVANT, modeJeu } from './progression.js';
import { TERRAIN } from './data/terrains.js';
import { BUREAU, BUREAUX } from './data/bureaux.js';
import { initSocle, preparerSocle } from './socle-augmentes.js';
const BUREAUX_IDS = () => BUREAUX.map(b => b.id);
import { AIDE_STATS, aideCalculs } from './data/aide-stats.js';
import { creerToupieJeu, CHOC as CHOC_AIDE, BORDS as BORDS_AIDE } from './physics.js';
import { PARTIE as PARTIE_AIDE, CAFARDS as CAFARDS_AIDE, ECONOMIE as ECONOMIE_AIDE, MASSE_BASE as MASSE_BASE_AIDE } from './config.js';
import { TOURS_ECLAIR, TOURS_TOILE, PV_PAR_VITALITE, REF_POUVOIR, TIRELIRE_PAR_NIVEAU, COEF, tempsRotation, BASE_POUCE, PENTE_POUCE } from './stats.js';
import { STATS, GROUPES, AU_DELA_100, concret, statsToupie } from './stats.js';
import { TYPES } from './data/cafards.js';

// 23/12 : comptes joueurs (src/comptes.js) : écran de compte et sauvegarde en ligne AVANT de lire la sauvegarde ; configuration vide = rien
await porteComptes();
let save = charger();
demarrerSuivi(save); // 27/12 : journal de progression : solde actuel « avant le suivi » au premier passage (src/origines.js)
// 25/12 (Louis : « ça va très vite saouler les joueurs ») : tutoriel fermé après la fin de son 1er duel : considéré comme fait, récompense donnée (une fois)
if (!save.tutoFait && save.tutoDuel1 && !globalThis.__TUTO_FUSION_AVANT) { save.tutoFait = true; if (!save.tutoRecompense) { save.boites += 3; save.tutoRecompense = true; gainBoites(save, 'tutoriel', 3); } sauver(save); }
// 25/12 (Louis) : classé en ligne : une boîte mystère par rang atteint, une seule fois (meilleur total du serveur).
// Au bilan, classe.js la montre ; ailleurs (accueil), un bandeau. Le tableau des rangs s'ouvre par [data-rangs].
quandMeilleur(meilleur => {
  const n = boitesDeRang(save, meilleur);
  if (!n.length) return n;
  sauver(save); try { atelier.rendre(); } catch { /* pas encore créé */ }
  if (!document.getElementById('finClasse')?.offsetParent) UI.bandeau(`📦 Boîte du rang ${n.map(r => r.icone + ' ' + r.nom).join(', ')} reçue`, 'À ouvrir dans la boutique', 3000);
  return n;
});
document.addEventListener('click', e => { if (e.target.closest?.('[data-rangs]')) UI.panneauRangs(save); if (e.target.closest?.('[data-ladder]')) UI.panneauLadder(); if (e.target.closest?.('[data-concours]')) ouvrirConcours(); if (e.target.closest?.('[data-recompenses]')) ouvrirRecompenses({ points: pointsServeur(), save }); });
// 27/12 : résultat classé du serveur (fin de match, ou au retour si le serveur le redonne) : compté une fois par match dans la sauvegarde
quandResultat(d => { if (!compterClassee(save, d)) return; sauver(save); try { atelier.rendre(); } catch { /* pas encore créé */ } });
document.addEventListener('click', e => { if (e.target.closest?.('[data-compte-classe]')) ouvrirCompte('connexion'); });
initClasse();
// 24/12 : partie classée trouvée : le salon multijoueur du match (src/classe.js) ; reprise au démarrage : après rappelsSalon
const messageAccueil = (t, sous) => annonceSucces(t, sous, 4000); // 30/12 : sorti de la recherche faute de réponse (UI.bandeau est caché hors partie)
// 30/12 (Louis) : la partie est trouvée où que soit le joueur : fenêtres et page fermées, sauvegarde faite, puis départ avec la toupie équipée maintenant
function fermerTout() {
  document.activeElement?.blur?.(); // (un build en cours de renommage est enregistré)
  $('accordAnnuler')?.click(); $('mnFermer')?.click(); $('annulerRechercheNon')?.click();
  if (!$('achatVoile').classList.contains('cache')) fermerAchat();
  fermerInspecteur(); fenetreAide.classList.add('cache'); if (!$('compte').classList.contains('cache')) $('compteCroix').click();
  if ($('remiseRangVoile')) remiseAMontrer = remiseMontree; // récompense déjà donnée : son message reviendra à l'accueil, comme le cadeau
  for (const e of document.querySelectorAll('#cadeauFenetre, #remiseRangVoile, #notesVoile, #concoursVoile, #recompensesVoile, #rangsVoile, #ladderVoile, #notifFenetre, .roue-voile')) e.remove();
  if (ouverture) { finirOuverture(); ouverture = null; UI.montrer('ouverture', false); } // les lots sont déjà dans la sauvegarde
  sauver(save); allerA('menu');
}
// Autre chose à lancer pendant la recherche (partie, salon, tutoriel, entraînement) : on propose de l'annuler d'abord
function pendantRecherche(suite, texte = 'Une partie est en cours de recherche. Il faut l\'annuler pour lancer autre chose.') {
  if (!rechercheEnCours()) return false; if ($('annulerRechercheVoile')) return true;
  const v = document.createElement('div'); v.id = 'annulerRechercheVoile'; v.className = 'voile'; v.style.zIndex = 62;
  v.innerHTML = `<div class="panneau" role="dialog" aria-modal="true" aria-labelledby="annulerRechercheTexte" style="width:min(400px,100%);text-align:center;display:grid;gap:14px">
    <p id="annulerRechercheTexte" style="margin:0;font-size:1.1em;line-height:1.4">${texte}</p>
    <button class="btn large" id="annulerRechercheNon" type="button" style="min-height:48px">Continuer à chercher</button>
    <button class="btn second large" id="annulerRechercheOui" type="button" style="min-height:48px">Annuler la recherche</button></div>`;
  const fermer = () => { removeEventListener('keydown', touche, true); v.remove(); }, touche = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); fermer(); } };
  addEventListener('keydown', touche, true); document.body.append(v);
  $('annulerRechercheNon').onclick = fermer; v.onclick = e => { if (e.target === v) fermer(); };
  $('annulerRechercheOui').onclick = () => { fermer(); annulerRecherche(); suite?.(); };
  $('annulerRechercheNon').focus({ preventScroll: true }); return true;
}
function entrerMatch(r) { fermerTout(); activerAudio(); jouerMatch(r, { profil: profilMoi(), rappels: rappelsSalon(() => {}) }); }
if (monnaieTouchee) sauver(save); // 24/12 : monnaie de l'ancien mode test retirée (save.js corrigerMonnaie) : copie locale et en ligne
const TACTILE = window.matchMedia?.('(pointer: coarse)').matches;
const DUEL_HUD_AVANT = !!globalThis.__DUEL_HUD_AVANT;
const AIDE_DUEL = TACTILE ? 'Glisse en bas, vise sur le plateau, relâche pour tirer.' : 'Place le lanceur, maintiens pour viser, relâche pour tirer.';
const AIDE = TACTILE
  ? 'Glisse le doigt en bas pour placer le lanceur, puis touche le plateau pour viser et lève le doigt pour lancer'
  : 'Déplace le lanceur, clique et garde appuyé pour viser, relâche pour lancer';
let mode = 'atelier';
// Skins mythiques : save.skins = { idPièce: [familles gagnées] } ; save.skinsChoisis = { idPièce: famille portée } (par build)
save.skins ||= {}; save.skinsChoisis ||= {};
for (const [id, v] of Object.entries(save.skins)) if (!Array.isArray(v)) save.skins[id] = v && SKINS[id] ? [SKINS[id].famille] : []; // ancien format
if (save.skinsOff) { for (const id of Object.keys(save.skins)) if (!save.skinsOff[id] && save.skins[id][0]) save.skinsChoisis[id] ??= save.skins[id][0]; delete save.skinsOff; }
const skinsPortes = () => Object.fromEntries(Object.entries(save.skinsChoisis || {}).filter(([id, f]) => save.skins[id]?.includes(f)));
// Set de skins dans l'atelier : famille la plus portée sur la toupie (base, couronne, pointe, âme) et sa progression /4
function majSetSkin() {
  const el = document.getElementById('setSkin');
  if (!el) return;
  const portes = skinsPortes(), compte = {};
  for (const slot of ['base', 'couronne', 'pointe', 'ame']) { const f = portes[save.equipe[slot]]; if (f) compte[f] = (compte[f] || 0) + 1; }
  const [fam, n] = Object.entries(compte).sort((a, b) => b[1] - a[1])[0] || [];
  el.classList.toggle('cache', !fam || n < 2);
  if (!fam || n < 2) return;
  const F = FAMILLES[fam], ok = n === 4;
  el.classList.toggle('complet', ok);
  el.innerHTML = ok ? `✨ ${F.icone} <b>Set ${F.nom} complet</b> : aura et feu d'artifice de victoire`
    : `✨ ${F.icone} Set ${F.nom} ${n}/4 <span class="petit">· porte les 4 pièces de toupie en ${F.nom} pour l'aura</span>`;
}
addEventListener('tc2-skins', () => { sauver(save); majVitrine(); }); // porter / retirer un skin (collection)
definirMesSkins(skinsPortes());
let generationVitrine = 0;
function majVitrine(slotChange = null) {
  const generation = ++generationVitrine, equipe = save.equipe;
  definirMesSkins(skinsPortes());
  majSetSkin(); toupieChangee(); // 30/12 : l'animation « Partie trouvée » montre la toupie équipée
  majModeles(save.equipe, slotChange, save.niveauxPieces);
  terrainVitrine(save.terrain);
  bureauVitrine(save.bureau || 'bois');
  if (!PERF_SOLO_AVANT && !modelesEquipePrets(equipe)) chargerModeles(modelesEquipe(equipe)).then(() => {
    if (mode === 'atelier' && generation === generationVitrine) majModeles(save.equipe, slotChange, save.niveauxPieces);
  });
}

const atelier = UI.creerAtelier(save, {
  onChange() { sauver(save); },
  onEquipe(slot) { majVitrine(slot); },
  onSelection(onglet, slot) { selectionAtelier(onglet, slot); },
  onJouer: () => (rechercheEnCours() && rechercheEnCours() === ({ bots: '', classee: 'classee' }[save.mode] ?? 'normale') ? pendantRecherche(null, 'Une partie est déjà en cours de recherche.') : pendantRecherche(() => $('jouer').click())) || (save.tutoFait && save.mode === 'bots' && MODES.bots ? demarrer({ direct: true }) // 26/12 : contre des bots, tout de suite, sans file ni réseau
    : save.tutoFait && save.mode === 'classee' && classeEnLigne() ? avantClassee().then(() => { if (mode === 'atelier' && !partie.active) rechercher({ mode: 'classee', trouve: entrerMatch, toupie: profilMoi, sorti: messageAccueil }); }) // 29/12 : récompense du mois d'abord (points lus avant de rejouer)
    // 26/12 (étape 4) : vraie recherche de joueurs en normale aussi (sans compte) ; serveur injoignable : partie contre des bots après l'attente
    : save.tutoFait && save.mode !== 'classee' && normaleEnLigne() ? rechercher({ mode: 'normale', pseudo: monNom(), trouve: entrerMatch, toupie: profilMoi, sorti: messageAccueil, horsLigne: () => { fermerTout(); if (!MODE_BOTS_AVANT) avisDepart = 'Serveur injoignable : partie contre des bots'; demarrer({ direct: true }); } })
    : demarrer()),
  onBoite: () => boite(),
  onBureau: id => bureauVitrine(id),
  onAller() { if (enListeBuilds) pageBuilds(false); }, // 26/12 : panneau Montage depuis la page des builds
});
if (save.tutoFait === undefined && save.parties > 0) { save.tutoFait = true; sauver(save); }
// 27/12 (Louis) : lien cadeau (src/cadeaux.js) : la boîte est enregistrée tout de suite ; le message attend la fin du tutoriel (même après un rechargement)
{ const r = traiterLien(save, cadeauPermis()); if (r === 'donne') sauver(save); // un compte = un cadeau (compte connecté : après la 1re synchronisation)
  // (après la langue : sinon le bandeau s'affiche un instant en français avant d'être traduit ; pas s'il y a déjà une partie lancée)
  const avecLangue = f => demarrerLangue().catch(() => {}).then(() => { if (mode === 'atelier') f(); });
  if (r === 'donne' && !save.tutoFait) avecLangue(() => bandeauCadeau(TEXTE_ARRIVEE, '🎁')); else if (r === 'deja') avecLangue(() => bandeauCadeau(TEXTE_DEJA)); }
const annoncerCadeaux = () => { const l = save.tutoFait ? cadeauxAAnnoncer(save) : []; if (!l.length) return; sauver(save); demarrerLangue().catch(() => {}).then(() => l.forEach((x, i) => setTimeout(() => annonceSucces(x, 'À ouvrir dans la boutique', 4000), 1500 + 4200 * i))); }; // (après la langue, voir plus haut) // (annonce visible hors partie, comme les succès)
annoncerCadeaux(); window.__tutoFini = annoncerCadeaux; // fin du tutoriel de la boutique (tutoriel.js)
// 27/12 (Louis) : cadeau « fenetre » (premier achat, ajouté à la main dans la sauvegarde en ligne) : vraie fenêtre jusqu'au clic,
// à l'accueil seulement (jamais en partie, pendant le tutoriel ni par-dessus une autre fenêtre) ; retirée de la sauvegarde au clic.
const autreFenetre = () => [...document.querySelectorAll('.voile, .achat-voile, [aria-modal="true"]')].some(e => e.id !== 'cadeauFenetre' && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
function fenetreCadeau() {
  const code = globalThis.__SANS_CADEAU_LIEN ? null : fenetreAAnnoncer(save);
  if (!code || document.getElementById('cadeauFenetre')) return;
  if (!save.tutoFait || mode !== 'atelier' || ecranActuel !== 'menu' || ouverture || autreFenetre()) return; // réessayé plus bas
  const v = document.createElement('div'); v.id = 'cadeauFenetre'; v.className = 'voile'; v.style.zIndex = 45;
  v.innerHTML = `<div class="panneau cadeau-fenetre" role="dialog" aria-modal="true" aria-labelledby="cadeauFenetreTexte" style="width:min(420px,100%);text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px">
    <img src="assets/icones-maison/ui/128/1f381.png" alt="" width="112" height="112" style="width:112px;height:112px">
    <p id="cadeauFenetreTexte" style="margin:0;font-size:1.1em;line-height:1.4"></p>
    <button class="btn large" id="cadeauFenetreMerci" type="button" style="min-height:44px;min-width:160px">Merci !</button></div>`;
  v.querySelector('#cadeauFenetreTexte').textContent = cadeau(code).texte; // anglais : src/data/i18n-en.js (traduit par i18n.js)
  document.body.appendChild(v);
  v.querySelector('#cadeauFenetreMerci').onclick = () => { if (fenetreVue(save, code)) sauver(save); v.remove(); UI.son?.('piece'); setTimeout(fenetreCadeau, 600); };
}
setInterval(fenetreCadeau, 1500); setTimeout(fenetreCadeau, 1200);
// Jeu ouvert, conflit réglé en gardant « cet appareil » (comptes.js) : les cadeaux de la copie en ligne rejoignent la partie en mémoire
// (sinon la prochaine sauvegarde du jeu les effacerait).
window.__fusionEnJeu = o => {
  let d = o; try { if (typeof o === 'string') d = JSON.parse(o); } catch { return; }
  if (fusionCosmetiques(save, d)) sauver(save); // 2/01
  if (globalThis.__SANS_CADEAU_LIEN) return;
  if (fusionRecompensesMois(save, d)) { rapprocher(save, 'fusion'); sauver(save); } // 29/12 : mois déjà récompensé sur l'autre copie
  if (fusionCadeaux(save, d)) { rapprocher(save, 'fusion'); sauver(save); if (mode === 'atelier') try { atelier.rendre(); } catch { /* rien */ } fenetreCadeau(); }
};
// 29/12 (Louis, 27/12) : récompenses de fin de mois selon le rang classé (src/recompensesRang.js). Compte connecté et synchronisé
// seulement ; vérifié au lancement, toutes les 5 min à l'accueil et avant chaque recherche classée ; jeu ouvert à minuit : points
// notés à l'instant de la fin du mois. Message : vraie fenêtre à l'accueil (jamais en partie, pendant le tutoriel ni sur une autre fenêtre).
const lireRemise = { ladder: () => lireLadder(), mois: id => appelServeur('recompense_rang_mois', { p_mois: id }) };
let remiseAMontrer = null, remiseMontree = null;
function verifierRemise() {
  const uid = joueurConnecte()?.uid;
  return verifierRecompense({ save, uid, permis: cadeauPermis() && classeEnLigne(), lire: lireRemise, sauver }).then(r => {
    if (r?.donne) { remiseAMontrer = r; try { atelier.rendre(); } catch { /* pas encore créé */ } montrerRemise(); }
    return r;
  });
}
function montrerRemise() {
  if (!remiseAMontrer || document.getElementById('remiseRangVoile')) return;
  if (!save.tutoFait || mode !== 'atelier' || ecranActuel !== 'menu' || ouverture || autreFenetre()) return; // réessayé plus bas
  const r = remiseMontree = remiseAMontrer; remiseAMontrer = null;
  fenetreRemise(r.donne, r.mois, () => { UI.son?.('piece'); try { atelier.rendre(); } catch { /* rien */ } });
}
// La recherche classée attend la vérification (au plus 6 s) : les points du mois écoulé sont lus avant de pouvoir en rejouer une
// Limite réelle : au bout de 6 s (serveur muet, rien ne coupe service.rpc), les points connus avant cette partie sont notés pour le mois
// à réclamer (noterAvantPartie, sans écraser ceux de minuit), puis la recherche part ; la récompense arrivera ensuite avec ces points.
const avantClassee = () => !recompensesActives() ? Promise.resolve()
  : Promise.race([verifierRemise().catch(() => null), new Promise(r => setTimeout(r, 6000))])
    .then(() => { noterAvantPartie(save, joueurConnecte()?.uid, pointsServeur()); }).catch(() => null);
if (recompensesActives()) {
  setTimeout(verifierRemise, 2500); setInterval(() => { if (mode === 'atelier') verifierRemise(); }, 300000); // toutes les 5 min (janvier sans fonction SQL : pas de rafale d'appels)
  setInterval(montrerRemise, 1500); // message gardé tant qu'une fenêtre, une partie ou une autre page est ouverte
  programmerFin(m => { // onglet ouvert à la fin du mois : points connus à cet instant (partie en cours : son résultat arrive après, il ne compte pas)
    const uid = joueurConnecte()?.uid; if (!uid) return;
    const p = pointsServeur();
    if (suiviEnCours()) { if (p != null) noterInstant(uid, m.id, p); return; }
    lireLadder().then(r => { const n = r?.moi?.points; if (Number.isFinite(n)) noterInstant(uid, m.id, n); else if (p != null) noterInstant(uid, m.id, p); })
      .catch(() => { if (p != null) noterInstant(uid, m.id, p); })
      .finally(() => setTimeout(verifierRemise, 1000));
  });
}
majJouer();
// Refaire le tutoriel quand on veut (Réglages ou accueil) : il se lance tout de suite, sans rien bloquer ; la récompense n'est donnée qu'une fois
for (const id of ['refaireTuto', 'refaireTutoMenu']) document.getElementById(id)?.addEventListener('click', () => { if (mode === 'atelier' && !pendantRecherche(() => demarrer({ tuto: true }))) demarrer({ tuto: true }); });
majVitrine();
// 17/12 soir : la plaque du build (atelier) se place juste sous la toupie de la vitrine (suit le décalage de la caméra)
const _pp = new THREE_V(); let _ppX = null;
function placerPlaque() {
  const pl = document.getElementById('plaqueBuild'); if (!pl || pl.classList.contains('cache')) return;
  _pp.set(0, 0.035, 0).project(vitrineCam); const x = Math.round((_pp.x + 1) / 2 * innerWidth);
  if (x !== _ppX) { _ppX = x; pl.style.left = x + 'px'; pl.style.right = 'auto'; pl.style.transform = 'translateX(-50%)'; }
}
// Modèles détaillés des pièces (Blender) : dès qu'ils sont chargés, la vitrine de l'atelier est refaite avec eux
const preparerBureau = () => {
  adopterModeleCafard(geometriesModele('cafard'));
  habiller({ modeleDetaille, modeleBrut });
};
let sceneInitialePrete = Promise.resolve();
if (PERF_SOLO_AVANT) chargerModeles().then(() => { preparerBureau(); majVitrine(); });
else {
  const lanceur = chargerModeles(['lanceur-boitier', 'lanceur-pied', 'lanceur-manche', 'ressort-spirale',
    'couronne-flasque', 'ame-socle-code', 'pointe-platine']);
  const bureau = chargerModeles(['cafard', 'decor-objets', 'decor-bureau', 'socle-augmentes',
    'terrain-rebond', 'terrain-collant', 'terrain-cuve']).then(preparerBureau);
  lanceur.then(() => { if (mode === 'atelier') majVitrine(); });
  sceneInitialePrete = Promise.all([lanceur, bureau, gobelinPret]);
  sceneInitialePrete.then(() => setTimeout(chargerGobelinsEspeces, 2000)); // 24/12 : les 4 autres gobelins, en arrière-plan une fois le jeu prêt // 24/12 : + le gobelin (préchargé avant la 1re manche)
  Promise.all([sceneInitialePrete, chargerModeles(modelesEquipe(save.equipe))]).then(() => chargerModeles());
}

// ---------------------------------------------------------------- Écrans hors partie : menu, atelier, boutique, collection
const ECRANS = ['menu', 'atelier', 'boutiqueMeta', 'collection', 'parametres', 'ami', 'missions', 'choixBuild'];
if (brancherCommunaute({ // 30/12 : la fenêtre de chat suit l'accueil et la partie
  enPartie: () => mode === 'partie', libre: () => !tutoriel.actif, lancer: () => ['jeu', 'preparation'].includes(partie.phase),
  fenetre: () => ['pause', 'panneauStats'].some(id => !document.getElementById(id).classList.contains('cache')),
  pris: () => trouveeOuverte() || !!ouverture, aller: () => allerA('communaute'), // 30/12 : message reçu (src/messageRecu.js)
})) ECRANS.push('communaute');
initControles(renderer.domElement);
initParametres();
const accueilLibre = () => mode === 'atelier' && ecranActuel === 'menu' && !partie.active && !SALON.net && !suiviEnCours() && !tutoriel.actif && !ouverture
  && !autreFenetre() && !['cadeauFenetre', 'carteReprise', 'accordPayer'].some(id => document.getElementById(id)) && !retourDePaiement();
initNotifications(() => save, { libre: accueilLibre, allerA: e => allerA(e) }).then(() => proposerNotifications()).catch(e => console.warn('notifications', e?.message)); // 27/12 : rien tant que le serveur n'est pas installé
// 17/12 soir (Louis : « des icônes avec de la personnalité ») : icônes maison 3D néon (Blender, outils/blender/icones) dans la barre
// de menu, à la place des emojis. Anciens emojis : globalThis.__ICONES_MENU_EMOJI = true
if (!globalThis.__ICONES_MENU_EMOJI) for (const [nav, n] of Object.entries({ menu: 'accueil', atelier: 'atelier', boutiqueMeta: 'boutique', collection: 'collection', ami: 'defi', parametres: 'reglages' })) {
  const i = document.querySelector(`[data-nav="${nav}"] i`); if (!i) continue;
  i.dataset.emojis = ''; i.innerHTML = `<img class="ico-menu" src="assets/icones-maison/128/${n}.png" alt="" draggable="false">`;
}
initEmotes(() => save); initSocle(scene, camera); // 17/12 soir : socle des augmentes sur le bureau // 17/12 soir : émoticônes en partie (banque du joueur)
initIcones(); // 17/12 soir : icônes dessinées à la place des emojis
demarrerLangue(); brancherSelecteurLangue(); // 13/12 : langue du jeu (Réglages)
brancherNotes(); // 27/12 : 📜 Nouveautés (src/notes-maj.js)
let ecranActuel = 'menu';
let ouverture = null; // ouverture de boîtes en cours (déclarée avant allerA, qui la ferme si besoin)
function allerA(ecran) {
  if (ouverture) { finirOuverture(); ouverture = null; UI.montrer('ouverture', false); } // 26/12 : un autre chemin quitte la boutique en pleine ouverture (les pièces sont déjà dans la sauvegarde)
  ecranActuel = ecran;
  if (!SUCCES_AVANT) try { majMissions(); } catch { /* démarrage : fait plus bas */ } // 25/12 : succès « état » (pièces équipées, collection), plaque et pastille
  if (ecran === 'ami') try { majNomDefi(); ouvrirAmis(); } catch { /* démarrage : fait plus bas */ } // 25/12 : nom affiché à jour (compte) ; 28/12 : amis relus
  window.__fil?.('écran ' + ecran);
  for (const e of ECRANS) UI.montrer(e, e === ecran);
  document.querySelectorAll('#nav [data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === ecran));
  placerVitrine({ menu: 0.24, parametres: 0.16, ami: 0.2, missions: 0.2, communaute: 0.2 }[ecran] || 0);
  if (UI2) { vitrineNeon(ecran === 'menu'); document.body.dataset.page = ecran; dispatchEvent(new Event('tc2-page')); }
  pageCommunaute(ecran); // 30/12
  if (ecran === 'parametres') rendreAideStats(); // 18/12 : valeurs « en jeu » de la toupie équipée
  if (ecran === 'missions') majMissions(); // accueil (PC) : la toupie à gauche, la carte à droite
  controlesActifs(ecran === 'atelier'); // dans l'atelier : glisser pour pivoter, molette pour zoomer
  if (ecran === 'collection') UI.rendreCollection(save);
  if (ecran === 'boutiqueMeta') selectionAtelier('boutique', null); // le magasin 3D prend la caméra
  else if (ecran !== 'atelier') selectionAtelier('toupie', null); // hors atelier : la toupie tourne, montée
  else { const et = atelier.etat(); selectionAtelier(et.onglet, et.slot); }
  if (ecran === 'atelier') { niveauxAuMax(save); majVitrine(); } // 8/12 : les pièces s'affichent à leur niveau max
  pageBuilds(ecran === 'atelier'); // en entrant dans l'atelier : d'abord le choix du build
  if (ecran === 'atelier') window.__tuto?.('atelier');
  atelier.rendre();
}

// Réglages : explication détaillée de chaque stat, par famille (couleurs de l'atelier)
// 18/12 (étape 4 bis) : chaque stat dit aussi ce qu'elle fait EN JEU pour la toupie équipée (refait à l'ouverture des Réglages et de la fenêtre)
function rendreAideStats() {
const sJ = (() => { try { return statsToupie(save.equipe, {}, save.niveauxPieces); } catch { return null; } })();
document.getElementById('aideStats').innerHTML = GROUPES.map(g => `<div class="g-${g.id}"><h4>${g.icone} ${g.nom}</h4>` + STATS.filter(s => s.groupe === g.id)
  .map(s => `<div class="aide"><b>${s.icone} ${s.nom}</b><br>${AIDE_STATS[s.id] || s.desc}${sJ && concret(s.id, sJ) ? `<br><span class="petit">🎮 <b>En jeu, ta toupie</b> : ${concret(s.id, sJ)}.</span>` : ''}${AU_DELA_100[s.id] ? `<br><span class="petit">🔝 <b>À 100 %</b> : ${AU_DELA_100[s.id]()}.</span>` : ''}</div>` /* 18/12 (étape 4) : ce que devient la stat au bout */).join('') + '</div>').join('') + aideCalculs({ MASSE_BASE: MASSE_BASE_AIDE, PENTE_GLOBALE, POINT, REF_POUVOIR, CHOC: CHOC_AIDE, BORDS: BORDS_AIDE, PARTIE: PARTIE_AIDE, CAFARDS: CAFARDS_AIDE, ECONOMIE: ECONOMIE_AIDE, TOURS_ECLAIR, TOURS_TOILE, PV_PAR_VITALITE, TIRELIRE_PAR_NIVEAU, COEF, BASE_POUCE, PENTE_POUCE }); // (AIDE_CALCULS : ancien texte, obsolète)
// Atelier : lien « 📖 Explication des stats » → fenêtre avec le même contenu
document.getElementById('aideStatsFenetre').innerHTML = document.getElementById('aideStats').innerHTML;
}
rendreAideStats();
const fenetreAide = document.getElementById('fenetreAide');
document.querySelectorAll('[data-aide-stats]').forEach(b => b.addEventListener('click', () => { rendreAideStats(); fenetreAide.classList.remove('cache'); }));
document.getElementById('fermerAide').addEventListener('click', () => fenetreAide.classList.add('cache'));
fenetreAide.addEventListener('click', e => { if (e.target === fenetreAide) fenetreAide.classList.add('cache'); });

// ---------------------------------------------------------------- Builds : colonne de gauche (noms), aperçu 3D à droite
// Un clic sur une ligne équipe ce build (la toupie et le lanceur changent à droite) ; « Ouvrir » (ou double-clic) passe
// à l'édition : toupie à gauche, colonne des emplacements à droite.
import { $, esc } from './outils.js';
import { fermer as fermerInspecteur } from './inspecteur.js';
import { brancherNotes } from './notes-maj.js';
let renomme = -1, enListeBuilds = false, dernierClic = { i: -1, t: 0 };
function pageBuilds(ouvrir) {
  enListeBuilds = ouvrir;
  const page = document.getElementById('pageBuilds'), at = document.getElementById('atelier');
  page.classList.toggle('cache', !ouvrir); at.classList.toggle('choix-build', ouvrir);
  document.getElementById('nomBuildActif').textContent = save.builds[save.buildActif].nom;
  if (mode === 'atelier' && !document.getElementById('atelier').classList.contains('cache')) {
    if (ouvrir) { selectionAtelier('ensemble', null); placerVitrine(innerWidth > 720 ? -0.13 : 0); }
    else { const et = atelier.etat(); selectionAtelier(et.onglet === 'ensemble' ? 'toupie' : et.onglet, et.slot); placerVitrine(innerWidth > 720 ? 0.2 : 0); }
  }
  if (!ouvrir) return;
  sauver(save); // l'équipement actif est recopié dans son emplacement
  const seul = save.builds.length <= 1;
  document.getElementById('buildsGrille').innerHTML = save.builds.map((b, i) => `<div class="ligne-build ${i === save.buildActif ? 'actif' : ''}" data-build="${i}">
    ${renomme === i ? `<input data-renommer="${i}" value="${esc(b.nom)}" maxlength="20" aria-label="Nom du build">` : `<span class="nom">${esc(b.nom)}</span>`}
    <button class="act" data-action="renommer" title="Renommer">✏️</button>${seul ? '' : '<button class="act" data-action="supprimer" title="Supprimer">🗑️</button>'}
    <button class="ouvrir" data-action="ouvrir">Ouvrir ▶</button></div>`).join('');
  document.getElementById('creerBuild').disabled = save.builds.length >= 12;
  const champ = document.querySelector('[data-renommer]');
  if (champ) { champ.focus(); champ.select(); }
}
function finirRenommage(champ) {
  if (renomme < 0) return;
  save.builds[renomme].nom = champ.value.trim().slice(0, 20) || save.builds[renomme].nom;
  renomme = -1; sauver(save); pageBuilds(true);
}
document.getElementById('ouvrirBuilds').addEventListener('click', () => { UI.son?.('choix', { volume: 0.5 }); pageBuilds(true); });
document.getElementById('creerBuild').addEventListener('click', () => {
  activerAudio(); UI.son?.('choix', { volume: 0.6 });
  if (!creerBuild(save)) return;
  changerBuild(save, save.builds.length - 1); renomme = save.buildActif; sauver(save);
  majVitrine(); atelier.rendre(); pageBuilds(true);
});
// Édition : les stats passent sous la colonne des emplacements (la toupie occupe la gauche de l'écran)
document.getElementById('setSkin').after(document.querySelector('#atelier .gauche')); // en haut de la colonne, toujours visibles (fixes au défilement)
const grille = document.getElementById('buildsGrille');
grille.addEventListener('keydown', e => { if (e.target.dataset?.renommer !== undefined) { if (e.key === 'Enter') finirRenommage(e.target); if (e.key === 'Escape') { renomme = -1; pageBuilds(true); } } });
grille.addEventListener('focusout', e => { if (e.target.dataset?.renommer !== undefined) finirRenommage(e.target); });
grille.addEventListener('click', e => {
  if (e.target.closest('[data-renommer]')) return;
  const l = e.target.closest('[data-build]');
  if (!l) return;
  const i = +l.dataset.build, action = e.target.closest('[data-action]')?.dataset.action;
  activerAudio(); UI.son?.('choix', { volume: 0.6 });
  if (action === 'renommer') { renomme = i; pageBuilds(true); return; }
  if (action === 'supprimer') {
    if (!confirm(`Supprimer « ${save.builds[i].nom} » ?`)) return;
    supprimerBuild(save, i); sauver(save); majVitrine(); atelier.rendre(); pageBuilds(true); return;
  }
  const double = dernierClic.i === i && performance.now() - dernierClic.t < 450; // deux clics rapides = ouvrir
  dernierClic = { i, t: performance.now() };
  if (i !== save.buildActif) { changerBuild(save, i); sauver(save); majVitrine(); atelier.rendre(); }
  if (action === 'ouvrir' || double) pageBuilds(false); else pageBuilds(true);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ecran]');
  if (!b || mode !== 'atelier') return;
  activerAudio();
  UI.son?.('choix', { volume: 0.5 });
  allerA(b.dataset.ecran);
});
brancherCosmetiques({ save: () => save, sauver: () => sauver(save), son: () => UI.son?.('choix', { volume: 0.5 }) }); // 2/01
brancherMesCartons({ // 2/01 : le même chemin que « Ouvrir » dans la boutique
  nombre: () => save.boites, libre: () => mode === 'atelier' && !ouverture && !document.body.classList.contains('en-recherche'),
  ouvrir: () => { activerAudio(); allerA('boutiqueMeta'); boite(); },
  aller: () => { activerAudio(); UI.son?.('choix', { volume: 0.5 }); allerA('boutiqueMeta'); document.querySelector('#boutiqueMeta .panneau').scrollTop = 0; $('produitsMeta').querySelector('button')?.focus({ preventScroll: true }); },
});
allerA('menu');
setTimeout(() => preparerBoutique3d().catch(e => { boutique3dPanne = true; boutique3d(false); console.warn('boutique 3D indisponible', e); }), 1500); // 26/12 : le magasin 3D se construit pendant l'accueil

// Ouverture des boîtes en 3D (1 ou 5 à la fois, toutes ensemble) : voir src/ouverture-niche.js (secours : src/ouverture3d.js)
definirEclat(rang => { UI.son?.('boite', { volume: 0.5 + 0.12 * rang }); if (rang >= 2) sfx.legendaire(); }); // l'éclat de chaque boîte : plus fort selon la rareté
definirFin(() => { if (!ouverture) return; setTimeout(recapLots, 300); setTimeout(() => { if (!ouverture) return; const a = $('ouvertureAide'); a.textContent = '↔ Glisse pour faire pivoter les pièces'; a.style.bottom = 'auto'; a.style.top = '24px'; }, 400); });
function boite(n = Math.min(5, save.boites)) {
  window.__tuto?.('ouverture');
  if (save.boites <= 0) return;
  activerAudio();
  const lots = demarrerOuverture(save, n);
  enregistrerMission('boites', lots.length);
  sauver(save);
  atelier.rendre(); // 26/12 : le compteur de boîtes baisse tout de suite
  ouverture = { lots, etape: 0 };
  UI.montrer('boutiqueMeta', false);
  selectionAtelier('ouverture', null);
  UI.montrer('ouverture');
  $('ouvertureLots').classList.add('cache');
  $('ouvertureAide').style.top = ''; $('ouvertureAide').style.bottom = '';
  $('ouvertureAide').textContent = lots.length > 1 ? `👆 Clique pour ouvrir les ${lots.length} boîtes` : '👆 Clique pour ouvrir la boîte';
  UI.son?.('choix');
}
definirPasser(() => { for (let i = 0; i < 4 && ouverture && ouverture.etape < 4; i++) cliquerBoites(); }); // « ⏩ Tout ouvrir » : les clics restants d'un coup (tutoriel compris)
function cliquerBoites() {
  if (!ouverture) return;
  if (ouverture.etape >= 4) { accelerer(); return; } // 26/12 : un clic pendant la sortie des lots : le suivant part aussitôt
  const e = ouverture.etape = cliquerOuverture();
  UI.son?.('toc', { volume: 0.6, hauteur: 0.7 + e * 0.2 }); UI.son?.('choix', { volume: 0.4, hauteur: 0.8 + e * 0.15 });
  $('ouvertureAide').textContent = ['', 'Encore !', 'Ça s\'ouvre…', 'Dernier clic !', ''][e];
  if (e === 4) { // 6/12 : suspense puis éclat (le son part à l'éclat de chaque boîte, voir definirEclat)
    window.__tuto?.('boiteOuverte'); $('ouvertureAide').textContent = ''; }
}
// 7/12 (Louis) : un doublon d'une pièce au niveau 5 devient un skin — une ROUE des 8 familles tourne et s'arrête sur celui obtenu
// (déjà tiré dans demarrerOuverture ; les familles déjà possédées sont grisées et la roue ne s'y arrête jamais). Une roue par skin.
function recapLots() {
  const skins = ouverture?.lots.filter(l => l.type === 'skin') || [];
  const suite = i => { if (!ouverture) return; if (i >= skins.length) return afficherRecap(); roueSkin(skins[i], () => suite(i + 1)); };
  suite(0);
}
function roueSkin(lot, fini) {
  const fams = Object.keys(FAMILLES), n = fams.length, seg = Math.PI * 2 / n, cible = fams.indexOf(lot.famille);
  const v = document.createElement('div'); v.className = 'roue-voile';
  v.innerHTML = `<div class="roue-boite panneau"><div class="roue-titre">✨ Pièce au niveau max : skin mythique !</div>
    <div class="roue-piece">${lot.piece.nom}</div><div class="roue-zone"><div class="roue-fleche">▼</div><canvas width="600" height="600"></canvas></div>
    <div class="roue-res">La roue choisit ton skin…</div><button class="btn large cache" id="roueOk">Super !</button></div>`;
  document.body.append(v);
  const cv = v.querySelector('canvas'), g = cv.getContext('2d'), C = 300, COUL = { G: '#3b2a8f', L: '#d8431b', N: '#00b8d9', C: '#7fd6ff', H: '#c86bff', O: '#e8b320', B: '#8a5a2b', X: '#2bd66b' };
  const dessiner = rot => {
    g.clearRect(0, 0, 600, 600);
    fams.forEach((f, i) => { const a0 = rot + i * seg - Math.PI / 2 - seg / 2, deja = lot.deja?.includes(f);
      g.beginPath(); g.moveTo(C, C); g.arc(C, C, 288, a0, a0 + seg); g.closePath(); g.fillStyle = deja ? '#3a332d' : COUL[f]; g.fill();
      g.lineWidth = 6; g.strokeStyle = '#fff3'; g.stroke();
      g.save(); g.translate(C, C); g.rotate(a0 + seg / 2); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '64px sans-serif'; g.globalAlpha = deja ? 0.35 : 1; g.fillText(FAMILLES[f].icone, 200, 0);
      g.font = '900 26px sans-serif'; g.fillStyle = '#fff'; g.fillText(deja ? '✔ déjà' : FAMILLES[f].nom.split(' ')[0], 112, 0); g.restore(); });
    g.beginPath(); g.arc(C, C, 52, 0, Math.PI * 2); g.fillStyle = '#1b1464'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd23f'; g.stroke();
    g.font = '900 44px sans-serif'; g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', C, C + 2);
  };
  // Arrêt : le centre du secteur choisi sous la flèche, avec un petit décalage au hasard (dans le secteur), après 5 tours
  const fin = -(cible * seg) - Math.PI * 2 * 5 + (Math.random() - 0.5) * seg * 0.6, D = 3.8;
  let t0 = null, dernier = 0;
  const pas = now => { if (!v.isConnected) return; t0 ??= now; const k = Math.min(1, (now - t0) / 1000 / D), e = 1 - (1 - k) ** 4, rot = fin * e;
    dessiner(rot);
    const cran = Math.floor(-rot / seg + 0.5); if (cran !== dernier) { dernier = cran; UI.son?.('toc', { volume: 0.35, hauteur: 1.3 + 0.4 * (1 - k) }); }
    if (k < 1) return requestAnimationFrame(pas);
    v.querySelector('.roue-res').innerHTML = `${FAMILLES[lot.famille].icone} <b>${nomSkin(lot.piece.id, lot.famille)}</b> débloqué !`;
    v.classList.add('gagne'); UI.son?.('boite'); sfx.skin?.(lot.famille, 1);
    const ok = v.querySelector('#roueOk'); ok.classList.remove('cache'); ok.focus({ preventScroll: true });
    ok.onclick = () => { v.remove(); fini(); }; };
  dessiner(0); requestAnimationFrame(pas);
}
function afficherRecap() {
  const R = id => RARETES[id] || RARETES.commune;
  const carte = (lot, i) => {
    const r = R(lot.rarete);
    if (lot.type === 'piece') {
      const p = lot.piece, sl = SLOTS.find(s => s.id === p.slot);
      return `<div class="lot" style="--rar:${r.couleur}"><div class="rar">${r.nom}</div><b>${sl.icone} ${p.nom}</b>
        <div class="petit">${lot.neuve ? 'NOUVELLE !' : `doublon : niveau ${Math.min(5, lot.exemplaires)} débloqué`}</div>
        <button class="btn second" data-equiper="${i}">Équiper</button></div>`;
    }
    if (lot.type === 'skin') { const f = FAMILLES[lot.famille];
      return `<div class="lot lot-skin" style="--rar:${r.couleur}"><div class="rar">✨ Skin mythique</div><b>${f.icone} ${nomSkin(lot.piece.id, lot.famille)}</b>
        <div class="petit">pour ${lot.piece.nom} (niveau 5) · ${f.nom} · purement visuel · à porter dans l'onglet ✨ Skins</div></div>`; }
    if (lot.type === 'bureau') return `<div class="lot lot-skin" style="--rar:${r.couleur}"><div class="rar">✨ Bureau mythique</div><b>${lot.bureau.icone} ${lot.bureau.nom}</b>
        <div class="petit">Nouveau décor de duel · à choisir dans l'onglet Terrain</div></div>`;
    if (lot.type === 'terrain') return `<div class="lot" style="--rar:${r.couleur}"><div class="rar">${r.nom}</div><b>${lot.terrain.icone} ${lot.terrain.nom}</b>
      <div class="petit">Terrain de duel · NOUVEAU ! <span class="cout-terrain">💸 l'équiper coûte tes ${PARTIE_CFG.argentSansTerrain - PARTIE_CFG.argentAvecTerrain} 💰 de départ</span></div><button class="btn second" data-equiper="${i}">Choisir</button></div>`;
    return `<div class="lot" style="--rar:${r.couleur}"><div class="rar">${r.nom}</div><b>${lot.coffre.icone} ${lot.coffre.nom}</b><div class="petit">+${lot.coffre.ecrous} 🔩</div></div>`;
  };
  const el = $('ouvertureLots');
  el.innerHTML = `<div class="liste">${ouverture.lots.map(carte).join('')}</div><div class="actions"><button class="btn" id="finOuverture">Continuer</button></div>`;
  el.classList.remove('cache');
  $('ouvertureAide').textContent = '';
  el.querySelectorAll('[data-equiper]').forEach(b => b.onclick = () => {
    const lot = ouverture.lots[+b.dataset.equiper];
    if (lot.type === 'piece') save.equipe[lot.piece.slot] = lot.piece.id; else save.terrain = lot.terrain.id;
    b.textContent = '✔ Équipé'; b.disabled = true; sauver(save); UI.son?.('achat', { volume: 0.5 });
  });
  $('finOuverture').onclick = () => {
    window.__tuto?.('finOuverture');
    finirOuverture(); ouverture = null;
    UI.montrer('ouverture', false);
    sauver(save); atelier.rendre(); majVitrine();
    allerA('boutiqueMeta');
  };
}

// Compile à l'avance (en arrière-plan) les shaders de la partie et de la toupie : sinon le 1er lancer fige l'image
function precompiler(equipe, niv) {
  const t = creerToupie(equipe, niv);
  scene.add(t.racine);
  renderer.compileAsync?.(scene, camera).catch(() => {}).finally(() => { t.racine.removeFromParent(); libererToupie(t); });
  if (!renderer.compileAsync) { t.racine.removeFromParent(); libererToupie(t); }
}
// Fin du tutoriel : 3 pièces de toupie offertes (communes ou rares, jamais une pièce de départ), vraies parties débloquées
function finTutoriel() {
  tutoriel.arreter();
  retourAtelier();
  // Récompense : 3 petits paquets (Louis, 28/11) ; le tutoriel continue dans la boutique pour apprendre à les ouvrir
  const premiere = !save.tutoRecompense; // la récompense n'est valable qu'une seule fois
  if (premiere) { save.boites += 3; save.tutoRecompense = true; gainBoites(save, 'tutoriel', 3); }
  save.tutoFait = true;
  sauver(save); atelier.rendre(); majJouer();
  UI.finTutoriel(premiere, () => { allerA('boutiqueMeta'); if (save.boites > 0) tutoriel.commencerBoutique(); });
}
// Le bouton JOUER dit clairement que le tutoriel est obligatoire tant qu'il n'est pas fait
function majJouer() { for (const id of ['jouer', 'navJouer']) { const b = document.getElementById(id); if (b) b.textContent = save.tutoFait ? 'JOUER ▶' : '🎓 TUTORIEL ▶'; } }
document.getElementById('navJouer')?.addEventListener('click', () => document.getElementById('jouer').click());
function demarrer(opts = {}) {
  document.getElementById('cadeauArrivee')?.remove(); // 27/12 : bandeau du lien cadeau
  activerAudio(); if (!chauffeJeu.finie) finirChauffe();
  const tuto = !save.tutoFait || opts.tuto === true; // tant que le tutoriel n'est pas fait, « Jouer » lance le tutoriel guidé ; on peut aussi le refaire
  if (!globalThis.__SANS_COMPTEUR_26_12) compterJoueur(); // une fois par jour et par appareil, tutoriel compris
  nouvellePartie({ ...save.equipe }, { mode: tuto ? 'tutoriel' : modeJeu(save.mode), nivPieces: { ...save.niveauxPieces }, terrain: tuto ? 'aucun' : save.terrain, tuto, bureau: save.bureau || 'bois', skins: skinsPortes() });
  if (PERF_SOLO_AVANT) {
    modeleLanceur(save.equipe);
    precompiler(save.equipe, save.niveauxPieces);
  }
  for (const e of ECRANS) UI.montrer(e, false);
  controlesActifs(false);
  partie.lancesFaits = 0;
  const moi = partie.moi;
  let ouvrirManche, chauffe, recherche = true;
  const encore = () => recherche && partie.active && partie.moi === moi && mode === 'atelier';
  const cacherReserve = () => { if (chauffe) for (const t of chauffe) if (!t.lancee) t.mesh.racine.visible = false; };
  (opts.direct ? (noms, m, pret) => pret() : UI.rechercher)(partie.joueurs.map(j => j.nom), modeJeu(save.mode), () => { // 26/12 : direct = après la vraie recherche (pas de 2e animation)
    if (!encore()) return;
    recherche = false;
    cacherReserve();
    mode = 'partie';
    UI.montrer('hud');
    if (ouvrirManche) ouvrirManche();
    else {
      if (!PERF_SOLO_AVANT) modeleLanceur(moi.equipe);
      commencerManche();
    }
    if (tuto) tutoriel.commencer();
  });
  if (!PERF_SOLO_AVANT) Promise.all([sceneInitialePrete, chargerModeles(modelesEquipe(moi.equipe))])
    .then(prochaineImage).then(async () => {
      if (!encore()) return;
      modeleLanceur(moi.equipe);
      ouvrirManche = commencerManche({ differee: true });
      chauffe = prechaufferSolo(true);
      lanceur.actif = true;
      try { majLanceur(0); } finally { lanceur.actif = false; }
      preparerRenduCafards(); // l'essaim de cafards existe déjà : ses shaders sont prêts avant l'arène
      const impact = preparerImpact();
      try { await prechaufferScene(encore, impact); }
      finally { impact.clear(); }
    }).catch(() => { /* la manche démarre normalement si le préchauffage échoue */ }).finally(cacherReserve);
}

brancherInterface({
  prechargerPresentation, // 27/12 : écran VS préparé pendant la boutique (match.js)
  presentation(moi, adv, fin, reseau) { presenterDuel(moi, adv, fin, reseau, { dureeMax: partie.tuto ? 30000 : undefined }); window.__tuto?.('vs'); },
  manche() {
    UI.majHud();
    if (partie.type === 'duel' && partie.melee) {
      UI.bandeau(`🌪️ MÊLÉE à ${partie.melee.N} !`, 'Tout le monde dans la même arène · lance depuis ta part du bord', 2600);
      UI.aide((partie.lancesFaits || 0) < 2 ? AIDE : '');
    } else if (partie.type === 'duel') {
      const td = partie.terrainDuel, T = td.terrain ? TERRAIN[td.terrain] : null;
      const proprietaire = td.de === partie.moi ? 'à toi' : 'à ' + partie.adversaire.nom;
      const hote = partie.chezMoi ? 'Chez toi' : `Chez ${partie.adversaire.nom}`;
      if (DUEL_HUD_AVANT) {
        const sous = T ? `Terrain : ${T.icone} ${T.nom} (${td.de === partie.moi ? 'le tien' : 'celui de ' + partie.adversaire.nom})`
          : td.egalite ? 'Égalité de priorité de terrain : bureau neutre' : 'Bureau neutre';
        const chez = partie.chezMoi ? '🏠 Chez toi' : `✈️ Chez ${partie.adversaire.nom} (${BUREAU[partie.adversaire.bureau]?.icone || ''} ${BUREAU[partie.adversaire.bureau]?.nom || 'bureau'})`;
        UI.bandeau(`⚔️ DUEL contre ${partie.adversaire.nom}`, `${chez} · ${sous}`, 2600);
      } else {
        document.getElementById('bandeau').classList.remove('visible');
        const terrain = T ? `${T.nom} (${proprietaire})` : 'Bureau neutre';
        UI.contexteDuel(`${hote} · ${terrain}${td.egalite ? ' · Priorité à égalité' : ''}`);
      }
      window.__tuto?.('duel');
      UI.aide((partie.lancesFaits || 0) < 2 ? (DUEL_HUD_AVANT ? AIDE : AIDE_DUEL) : '');
    } else {
      if (avisDepart) { UI.bandeau(avisDepart, `🧌 Lancer ${lancerDansEtape()}/${lancersDansEtape()}`, 3500); avisDepart = ''; }
      else if (partie.evolution?.length) UI.bandeau('🧬 Les gobelins ont évolué !', 'Nouveaux : ' + partie.evolution.map(t => TYPES[t].icone + ' ' + TYPES[t].nom).join(', '), 2600);
      else UI.bandeau(`🧌 Lancer ${lancerDansEtape()}/${lancersDansEtape()}`, `${partie.renfort ? `+${partie.renfort} gobelins` : ''}`); // 15/12 (Louis : moins d'infos) : seulement les renforts);
      UI.aide((partie.lancesFaits || 0) < 2 ? AIDE : ''); // l'aide disparaît après 2 lancers
    }
  },
  hud: UI.majHud,
  entrainement(E, fin) {
    UI.aide(`🎯 Ce lancer : ${E.lancer.toFixed(1)} dégâts (${E.coups} coup${E.coups > 1 ? 's' : ''}) · meilleur coup ${E.meilleur.toFixed(1)} · meilleur lancer ${E.meilleurLancer.toFixed(1)}`);
    if (fin) UI.majHud();
  },
  finAmi(r) {
    UI.verdict(r.gagne, `${r.score[0]} – ${r.score[1]} contre ${r.adversaire}`);
    if (r.fini) setTimeout(() => {
      UI.bandeau(r.gagne ? '🏆 Défi gagné !' : '💥 Défi perdu', `${r.score[0]} – ${r.score[1]} contre ${r.adversaire}`, 3500);
      setTimeout(retourAtelier, 3500);
    }, 2200);
  },
  minuteur: UI.minuteur,
  causeChute(cause, mienne) { // 14/12 : le gros plan de la chute dit POURQUOI elle tombe (mienne : true = ma toupie, false = l'adverse, null = les deux)
    const qui = mienne == null ? 'Les deux toupies' : mienne ? 'Ta toupie' : 'La toupie adverse';
    if (cause === 'choc') UI.bandeau('💥 Coup fatal !', mienne == null ? 'Le dernier choc les a fait tomber' : `${qui} a pris le coup de trop`, 2100);
    else UI.bandeau('🔋 À bout de souffle', `${qui} ${mienne == null ? 'n\'avaient' : 'n\'avait'} plus d'endurance`, 2100);
    const b = document.getElementById('bandeau'); b.classList.add('cause'); setTimeout(() => b.classList.remove('cause'), 2500);
  },
  lance() { UI.aide(''); partie.lancesFaits = (partie.lancesFaits || 0) + 1; window.__tuto?.('lance'); },
  finDuel(gagne) {
    // 7/12 (Louis) : fin de duel ÉPIQUE en 3 temps. 1) tout se fige, gros plan sur la toupie qui tombe (secousse, choc) ;
    // 2) gros plan sur la gagnante : « VICTOIRE », gerbes d'étincelles dorées ; 3) son % devient les PV perdus (animerPV).
    const acc = window.__tc2?.acceleration || 1, melee = partie.resultat?.melee != null; // Mêlée : son propre rythme (finMelee, 2,2 s)
    // 14/12 (Louis : « ça va trop vite, trop de choses en même temps ») : 1) la CAUSE (ralenti + gros plan sur la chute, déjà en cours)
    // se termine ; 2) le verdict, seul ; 3) les PV. Plus rien ne se chevauche.
    const reste = melee ? 0 : Math.max(0, (partie.chuteVue?.fin ?? 0) - performance.now());
    const t1 = melee ? 0 : reste + 250 / acc, t2 = melee ? 0 : t1 + PARTIE_CFG.finVainqueur / acc;
    const r0 = partie.resultat, ici = () => partie.active && partie.resultat === r0;
    partie.finAnim = { t0: performance.now(), chute: t1 };
    baisserMusique(2); secouer(0.006); sfx.metal?.(1);
    const sous = partie.resultat?.tempsEcoule ? (gagne ? 'Mort subite : ta toupie tournait encore le plus fort' : 'Mort subite : la toupie adverse tournait encore le plus fort')
      : gagne == null ? `Les deux toupies sont tombées en même temps : chacun perd ${PARTIE_CFG.degatsMin} PV`
      : gagne ? 'La toupie adverse est tombée la première' : 'Ta toupie est tombée la première';
    setTimeout(() => { if (!ici()) return; (gagne ? sfx.victoire : sfx.defaite)(); UI.verdict(gagne, sous, Math.max(1000, t2 - t1 + 300)); gerbesVictoire(gagne, t2 - t1); }, t1);
    setTimeout(() => { if (ici()) animerPV(gagne); }, t2);
  },
  bilan(b) {
    UI.majHud();
    if (!partie.tuto && !partie.essai) { if (b.type === 'cafards') enregistrerMission('cafards', b.tues || 0); else if (b.gagne === true) enregistrerMission('duel'); }
    UI.aide(''); UI.minuteur('');
    window.__tuto?.(b.type === 'duel' ? 'bilanDuel' : 'bilan');
    if (partie.tuto && b.type === 'duel' && !save.tutoDuel1 && !globalThis.__TUTO_FUSION_AVANT) { save.tutoDuel1 = true; sauver(save); } // 25/12 : fermé après ce duel = fait
    // 27/12 (Louis : tutoriel un peu long, peur de démotiver) : UN seul duel ; gagné, perdu ou nul, son résultat mène droit à l'écran
    // de fin (pas de boutique d'après-duel, pas de manche de plus). Ancien déroulé à deux duels : globalThis.__TUTO_DEUX_COMBATS = true
    if (partie.tuto && b.type === 'duel' && !globalThis.__TUTO_DEUX_COMBATS) { setTimeout(() => { if (partie.tuto && tutoriel.actif) finTutoriel(); }, 700); return; }
    // Tutoriel : il s'arrête après son 2e duel (récompense) ; sinon on enchaîne la manche suivante
    const suite = () => {
      // 17/12 (Louis) : la Tirelire verse ses intérêts au Prêt, sur l'argent gardé après les achats
      const int = toucherInterets(); if (int > 0) UI.bandeau(`🐷 +${int} 💰 d'intérêts`, '', 1400);
      window.__tuto?.('pret'); if (partie.tuto && tutoriel.duels >= 2) finTutoriel(); else commencerManche(); };
    setTimeout(() => UI.afficherBilan(b, suite), b.type === 'duel' ? 250 : 400);
  },
  fin(r) {
    if (partie.essai) { // 29/12 : ni récompense, ni mission, ni relevé : le bilan de l'essai seulement
      const etapeFin = etapeMatch(); UI.majHud(); ronron(0); UI.montrer('quitter', false); UI.montrer('pause', false);
      setTimeout(() => { baisserMusique(3); sfx.finPartie(r.place <= 4); bilanEssai(partie, r.place, etapeFin); }, 1400); return;
    }
    actuApresPartie = true; // 26/12 : actualisation du jeu au retour à l'accueil
    UI.majHud();
    if (!partie.tuto) { // missions
      enregistrerMission('partie'); if (r.place <= 4) enregistrerMission('top4'); if (r.place <= 3) enregistrerMission('top3'); if (r.place === 1) enregistrerMission('victoire');
      if ((partie.multi || partie.ami || partie.mode === 'ami') && !matchClasse() && !matchNormale()) enregistrerMission('ami'); // (26/12 : la normale trouvée n'est pas une partie entre amis)
      if (partieComptee !== partie.moi) { partieComptee = partie.moi; if (!globalThis.__SANS_COMPTEUR_26_12) compterPartie(); envoyerReleve(partie, { place: r.place, mode: matchClasse() ? 'classee' : matchNormale() ? 'en_ligne' : (partie.ami || partie.mode === 'ami') ? 'ami' : partie.multi ? 'multi' : partie.mode, version: versionActuelle() }); } // partie finie (solo, défi, multi)
      sauver(save);
    }
    if (partie.ami) { // défi entre amis : pas de récompense, juste le résultat
      ronron(0);
      const gagne = r.place === 1, nom = partie.ami.joueur.nom;
      setTimeout(() => { baisserMusique(3); sfx.finPartie(gagne); UI.bandeau(gagne ? '🏆 Tu as gagné le défi !' : `💥 ${nom} a gagné le défi`, '', 4000); }, 1400);
      UI.montrer('quitter', false); UI.montrer('pause', false);
      setTimeout(retourAtelier, 5000);
      return;
    }
    if (matchClasse()) { // 24/12 : partie classée en ligne : écrous et XP d'une partie normale ; place et points de rang : le serveur (bilan en attente)
      const g = { ...recompenser(save, r.place, 'normale'), classe: true };
      ronron(0); jingleFin = setTimeout(() => { jingleFin = null; baisserMusique(3); sfx.finPartie(r.place <= 4); }, 1400);
      sauver(save); finMaPartie();
      UI.montrer('quitter', false); UI.montrer('pause', false);
      setTimeout(() => { try { UI.afficherFin({ ...r, mode: 'classee' }, g, retourAtelier); afficherResultat(); } catch (e) { console.error(e); UI.montrer('quitter', true); } }, 600);
      return;
    }
    if (partie.multi || r.mode === 'ami') r = { ...r, mode: 'normale' }; // partie multijoueur : récompenses et écran de fin d'une partie normale (MODES n'a pas de mode « ami » : l'écran plantait)
    const gains = recompenser(save, r.place, r.mode);
    ronron(0); jingleFin = setTimeout(() => { jingleFin = null; baisserMusique(3); sfx.finPartie(r.place <= 4); }, 1400); // après le jingle du duel, pas en même temps
    sauver(save);
    UI.montrer('quitter', false); UI.montrer('pause', false);
    // Filet de sécurité : si l'écran de fin ne peut pas s'afficher, on rend le bouton Quitter (on n'est jamais bloqué)
    setTimeout(() => { try { UI.afficherFin(r, gains, () => { retourAtelier(); proposerCompte(); }); succesAuBilan(); } catch (e) { console.error(e); UI.montrer('quitter', true); } }, 600);
  },
});

let jingleFin = null; // 17/12 : jingle de fin de partie en attente (annulé si on part tout de suite au menu)
function retourAtelier() {
  annulerPV(); // 2/01 : partie quittée pendant l'animation des PV : rien ne reste à l'écran
  if (essai) return quitterEssai();
  quitterAmi(); finirDefi();
  if (jingleFin) { clearTimeout(jingleFin); jingleFin = null; }
  quitterMatch(); // 24/12 : classé quitté avant la fin = parti (rien si ma partie est finie)
  sortieDePartie(); // 17/12 (Louis) : plus aucun son de la partie au menu (musique de partie, fond du bureau)
  const q = quitterPartie(); apresRetour(q); // 16/12 (25/12 : classé, plus d'écoute → sorti) : 'cede' = l'hôte a passé la main à un autre joueur (migration d'hôte), la partie continue sans lui
  if (q === 'hote-actif') setTimeout(() => UI.bandeau('📡 Tu arbitres encore la partie de tes amis : garde le jeu ouvert', '', 4000), 300);
  abandonner();
  majBarres(); // plus aucune barre de vie au menu
  ronron(0); // le ronronnement de la toupie s'arrête
  UI.aide('');
  mode = 'atelier';
  UI.montrer('hud', false); UI.montrer('pause', false);
  UI.montrer('panneauStats', false);
  document.getElementById('vueCam')?.classList.add('cache'); // 26/12 : bouton de vue, comme ⏩
  document.getElementById('accelerer')?.classList.add('cache'); // 17/12 soir (Louis) : le bouton ⏩ ×1/×2/×3 restait affiché dans l'atelier
  if (!globalThis.__BOUTIQUE_APRES_QUITTER) { UI.montrer('bilan', false); document.getElementById('pageAugmentes')?.classList.add('cache'); } // 17/12 soir (Louis) : quitter pendant la boutique la ferme
  UI.minuteur('');
  allerA('menu');
  majVitrine();
  if (actuApresPartie) actuMinuteur = setTimeout(actualiserApresPartie, 1500);
  setTimeout(() => proposerNotifications().catch(() => {}), 900); // 27/12 : proposition des notifications (une seule fois ; 29/12 : à tous les joueurs)
}

// 26/12 (Louis : « un bouton pour actualiser aussi la version du jeu et une actualisation automatique à la fin de chaque partie ») : src/actualisation.js
// Jamais pendant une partie, une recherche, un salon ouvert, le suivi de la Classée (résultat pas encore reçu), une ouverture de boîtes,
// la fenêtre de paiement ou le tutoriel. Le retour en partie ne s'y trompe pas : retourAtelier → quitterPartie() a effacé la copie (multi.js).
let actuApresPartie = false, actuMinuteur = null;
const actuBloquee = () => mode !== 'atelier' || partie.active || SALON.net || suiviEnCours() || tutoriel.actif || ouverture
  || document.getElementById('accordPayer') || document.getElementById('notifFenetre') || retourDePaiement();
async function actualiserApresPartie(essai = 0) {
  clearTimeout(actuMinuteur); if (!ACTUALISATION || !actuApresPartie) return;
  const plusTard = () => { if (essai < 30) actuMinuteur = setTimeout(() => actualiserApresPartie(essai + 1), 10000); }; // 5 min (résultat classé) ; au-delà : à la prochaine partie
  if (actuBloquee()) return plusTard();
  let e; try { e = await nouvelleVersionAuto(); } catch { return; } // hors ligne : à la prochaine partie
  if (!e) { actuApresPartie = false; return; } // déjà la dernière version
  sauver(save); if (!(await sauvegardeEnvoyee().catch(() => false))) return; // sauvegarde en ligne pas envoyée : pas de rechargement (prochaine partie)
  if (actuBloquee()) return plusTard();
  recharger(e);
}
const btnActu = document.getElementById('btnActualiser');
if (btnActu && !ACTUALISATION) btnActu.remove();
else if (btnActu) btnActu.onclick = async () => {
  if (pendantRecherche(() => btnActu.click())) return;
  if (mode !== 'atelier' || partie.active || SALON.net) { UI.bandeau('🎮 Termine d\'abord ta partie', '', 2200); return; }
  btnActu.disabled = true;
  try {
    if (await versionEnLigne() === versionActuelle()) UI.bandeau('✅ Tu as déjà la dernière version', '', 2500);
    else { sauver(save); if (await sauvegardeEnvoyee().catch(() => false)) recharger(); else UI.bandeau('☁️ Sauvegarde en ligne pas encore envoyée : réessaie dans un instant', '', 3500); }
  } catch { UI.bandeau('📡 Pas de connexion : impossible de vérifier la version', '', 3500); }
  btnActu.disabled = false;
};

lanceur.onLancer = lancer;
document.getElementById('btnStats').addEventListener('click', UI.basculerStats);
// 26/12 (Louis : « le bouton des stats tout le temps disponible ») : le bouton 📊 sort du HUD (qui passait sous la boutique, la pause…)
// et flotte par-dessus tous les écrans de partie, à la même place ; le panneau des stats s'ouvre au-dessus. Ancien : globalThis.__STATS_HUD_AVANT
if (!globalThis.__STATS_HUD_AVANT) {
  const b = document.getElementById('btnStats'), place = document.createElement('span');
  place.className = 'pastille place-stats'; place.setAttribute('aria-hidden', 'true'); b.before(place); document.body.append(b);
  b.classList.add('stats-flottant'); document.documentElement.classList.add('stats-flottant-on');
  const ps = document.getElementById('panneauStats');
  const suivre = () => { const r = place.getBoundingClientRect(), vu = r.width > 0 && r.height > 0 && ps.classList.contains('cache'); // caché quand le panneau est ouvert (sa croix ✕ reste libre)
    b.style.display = vu ? '' : 'none'; if (vu) { b.style.left = r.left + 'px'; b.style.top = r.top + 'px'; place.style.width = b.offsetWidth + 'px'; place.style.height = b.offsetHeight + 'px'; } };
  setInterval(suivre, 200); addEventListener('resize', suivre); const mo = new MutationObserver(suivre); for (const el of [ps, document.getElementById('hud')]) mo.observe(el, { attributes: true, attributeFilter: ['class'] }); suivre();
}
// Bouton Abandonner / Quitter (toujours visible en partie, même sur la boutique) : son texte dépend du mode
const TEXTES_QUITTER = {
  entrainement: { bouton: '🚪 Quitter', titre: '' },
  ami: { bouton: '🚪 Quitter le défi', titre: 'Quitter le défi ?', texte: 'Ton ami sera prévenu et la partie s\'arrêtera pour vous deux.', ok: '🚪 Quitter' },
  partie: { bouton: '🏳️ Abandonner', titre: 'Abandonner la partie ?', texte: 'Elle sera perdue, sans récompense.', ok: '🏳️ Abandonner' },
};
const texteDepart = d => `Si tu quittes maintenant, tu finis ${d.place}${d.place === 1 ? 're' : 'e'} (${d.points >= 0 ? '+' : ''}${d.points} points).`;
const texteQuitter = () => TEXTES_QUITTER[(partie.mode === 'ami' && !matchClasse() && !matchNormale()) || partie.mode === 'entrainement' ? partie.mode : 'partie'];
const majBoutonQuitter = () => { const q = document.getElementById('quitter'); if (q.textContent !== '⋯') q.textContent = '⋯'; }; // (2/12) menu « ⋯ » ; le texte d'abandon est dans le menu
new MutationObserver(majBoutonQuitter).observe(document.getElementById('quitter'), { attributes: true, attributeFilter: ['class'] });
document.getElementById('quitter').addEventListener('click', () => {
  const t = texteQuitter();
  if (partie.mode === 'entrainement' || window.__tc2?.sansConfirmation) return retourAtelier(); // l'entraînement ne perd rien : on sort direct
  document.getElementById('pauseTitre').textContent = '⏸️ Menu';
  document.getElementById('pauseTexte').textContent = 'Si tu quittes : ' + t.texte.charAt(0).toLowerCase() + t.texte.slice(1);
  if (matchClasse()) { // 25/12 : classé : la place et les points que donnerait un départ maintenant (le serveur les recalcule)
    const ecrire = d => { if (d) document.getElementById('pauseTexte').textContent = texteDepart(d); };
    ecrire(siJePars()); majDepart().then(ecrire).catch(() => {});
  }
  document.getElementById('pauseQuitter').textContent = '🏳️ Quitter la partie';
  rangerParametres();
  UI.montrer('pause');
});
// Paramètres pendant la partie : on « prête » le panneau de l'écran Paramètres au menu ⋯ (mêmes réglages), puis on le rend
const panneauParam = () => document.querySelector('.parametres');
function rangerParametres() { const p = panneauParam(), e = document.getElementById('parametres'); if (p && e && p.parentElement !== e) e.appendChild(p); document.querySelector('#pause > .panneau')?.classList.remove('cache'); }
document.getElementById('pauseParametres').addEventListener('click', () => {
  const p = panneauParam(); if (!p) return;
  document.querySelector('#pause > .panneau').classList.add('cache'); document.getElementById('pause').appendChild(p);
  if (!p.querySelector('.fermer-param')) { const b = document.createElement('button'); b.className = 'btn fermer-param'; b.textContent = '← Retour au menu de pause'; b.onclick = () => rangerParametres(); p.prepend(b); }
});
document.getElementById('pauseReprendre').addEventListener('click', () => { rangerParametres(); UI.montrer('pause', false); });
document.getElementById('pause').addEventListener('click', e => { if (e.target.id === 'pause') { rangerParametres(); UI.montrer('pause', false); } });
document.getElementById('pauseQuitter').addEventListener('click', () => { rangerParametres(); UI.montrer('pause', false); retourAtelier(); });
// Raccourcis clavier (PC) : Échap = retour, Entrée = jouer ; boutique de manche : 1-4 acheter, R relancer, Entrée/Espace = Prêt
addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, select') || e.repeat) return;
  const vu = el => el && !el.closest('.cache') && el.offsetParent !== null;
  const bilan = document.getElementById('bilan');
  if (mode === 'partie' && vu(bilan)) {
    const offres = [...document.querySelectorAll('#bilanContenu .offres .offre')]; // les 4 offres, sans la case du Multi-lancer
    if (/^[1-4]$/.test(e.key)) { offres[+e.key - 1]?.click(); e.preventDefault(); }
    else if (e.key === 'r' || e.key === 'R') { document.getElementById('relancer')?.click(); e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ') { document.getElementById('pret')?.click(); e.preventDefault(); }
    return;
  }
  if (mode === 'partie') return;
  if (e.key === 'Escape') {
    const retourPiece = document.querySelector('#atelier .retour-piece');
    if (vu(retourPiece)) { retourPiece.click(); return; }
    if (!vu(document.getElementById('menu'))) { allerA('menu'); UI.son?.('choix', { volume: 0.5 }); } // la barre de navigation remplace les « ← Menu »
  } else if (e.key === 'Enter' && vu(document.getElementById('jouer'))) document.getElementById('jouer').click();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && mode === 'partie' && !document.getElementById('quitter').classList.contains('cache')) document.getElementById(document.getElementById('pause').classList.contains('cache') ? 'quitter' : 'pauseReprendre').click(); });
document.addEventListener('pointerdown', () => { activerAudio(); musique(); }, { once: true });
// Mode test : toutes les pièces et tous les terrains au niveau max. La vraie sauvegarde est mise de côté et revient
// quand on quitte le mode test.
// 23/12 (Louis, sortie publique) : seulement en local (estLocal, save.js) ; en ligne les deux boutons sont retirés de la page.
if (!estLocal()) { document.getElementById('btnTest')?.remove(); document.getElementById('ecrousTest')?.remove(); }
const btnTest = document.getElementById('btnTest') || document.createElement('button');
const enTest = () => { if (!estLocal()) return false; try { return !!localStorage.getItem(CLE_AVANT_TEST); } catch { return false; } };
btnTest.textContent = enTest() ? '🧪 Quitter le mode test' : '🧪 Mode test (tout débloqué)';
document.body.classList.toggle('mode-test', enTest()); // repère pour les tests (plus de bandeau à l'écran depuis le 7/12)
if (enTest() && save.ecrous < 100000) { save.ecrous = 100000; sauver(save); atelier.rendre(); } // mode test : écrous toujours rechargés
// Bouton de test dans la boutique : des écrous à volonté (toujours disponible pendant le prototype)
document.getElementById('ecrousTest')?.addEventListener('click', () => { save.ecrous += 10000; sauver(save); atelier.rendre(); UI.son?.('piece'); });
btnTest.addEventListener('click', async e => {
  e.stopPropagation(); if (!estLocal()) return;
  try {
    if (enTest()) {
      save = JSON.parse(localStorage.getItem(CLE_AVANT_TEST));
      localStorage.removeItem(CLE_AVANT_TEST);
    } else {
      localStorage.setItem(CLE_AVANT_TEST, JSON.stringify(save));
      const { PIECES } = await import('./data/pieces.js');
      for (const p of PIECES) { save.collection[p.id] = 5; save.niveauxPieces[p.id] = 5; }
      save.skins = Object.fromEntries(Object.keys(SKINS).map(id => [id, Object.keys(FAMILLES)])); save.skinsChoisis = {};
      save.bureaux = BUREAUX_IDS();
      save.terrains = Object.keys(TERRAIN).filter(t => t !== 'aucun');
      save.ecrous = 100000; // de quoi acheter des boîtes à volonté
    }
    sauver(save);
  } catch { /* stockage bloqué */ }
  location.reload();
});
const btnMusique = document.getElementById('btnMusique');
btnMusique.textContent = musiqueActive ? '🔊 Musique' : '🔇 Musique';
btnMusique.addEventListener('click', e => { e.stopPropagation(); activerAudio(); btnMusique.textContent = basculerMusique() ? '🔊 Musique' : '🔇 Musique'; });

// 24/12 (chef de projet) : pendant la boutique entre les manches (phase « bilan »), l'ambiance « atelier ».
// L'ambiance atelier n'arrive qu'après ~3 s de boutique : un bilan de quelques secondes ne fait pas sauter la musique ;
// la reprise du jeu, l'entrée dans une partie et la sortie restent immédiates. Ancien : globalThis.__MUSIQUE_SANS_BOUTIQUE = true.
const MUSIQUE_SANS_BOUTIQUE = !!globalThis.__MUSIQUE_SANS_BOUTIQUE, DELAI_THEME = 3000;
let themeVise = '', themeViseDepuis = 0, themeJoue = '';
function choisirMusique(maintenant) {
  if (MUSIQUE_SANS_BOUTIQUE) { themeMusique(mode === 'partie' ? (partie.type === 'duel' ? 'duel' : 'partie') : ecranActuel === 'atelier' ? 'atelier' : 'menu'); return; }
  const voulu = mode === 'partie' ? 'p:' + (partie.phase === 'bilan' ? 'atelier' : partie.type === 'duel' ? 'duel' : 'partie') : 'm:' + (ecranActuel === 'atelier' ? 'atelier' : 'menu');
  if (voulu !== themeVise) { themeVise = voulu; themeViseDepuis = maintenant; }
  if (voulu !== themeJoue && (voulu !== 'p:atelier' || themeJoue[0] !== 'p' || maintenant - themeViseDepuis >= DELAI_THEME)) themeJoue = voulu;
  themeMusique(themeJoue.slice(2));
}
// ---------------------------------------------------------------- Boucle
// 25/12 (Louis) : contre les gobelins, la caméra suit la toupie dès le lancer ; retour à la vue de dessus dès que le lancer est joué.
// Entraînement : vue de dessus. Tutoriel : suivi aussi (Louis, 25/12 matin : « dans le tutoriel […] le mode caméra » manquait).
function gobelinsSuivis() {
  if (mode !== 'partie' || partie.type !== 'cafards' || partie.phase !== 'jeu' || partie.entrainement || partie.attenteRelance > 0 || !cameraSuit()) return null;
  return partie.mesToupies.filter(x => x.lancee && !x.tombe);
}
avertirSansCarte(renderer.getContext());
if (TOUPIES_GROUPEES) brancherGroupeur(grouperToupies); // 30/12 : pièces identiques en un envoi
const fenetre = { l: innerWidth, h: innerHeight, lu: 0, haut: 70 }; addEventListener('resize', () => { fenetre.l = innerWidth; fenetre.h = innerHeight; fenetre.lu = 0; });
let avant = performance.now(), t = 0;
// 30/12 : la scène de jeu se prépare pendant l'accueil (scene.js, chaufferJeu), huit fois par seconde au plus, jusqu'à ce que tout soit prêt
const chauffeJeu = { modeles: false, prochaine: 0, finie: false, essais: 0 };
sceneInitialePrete.then(() => { chauffeJeu.modeles = true; chauffeJeu.prochaine = performance.now() + 700; }).catch(() => {});
function chaufferPendantAccueil(maintenant) {
  if (chauffeJeu.finie || !chauffeJeu.modeles || maintenant < chauffeJeu.prochaine || document.hidden || ouverture) return;
  // Premier passage : on installe ce que verra la première manche (bureau choisi, lanceur, essaim de gobelins, tache d'impact, toupie du joueur)
  if (!chauffeJeu.decor) {
    chauffeJeu.decor = new THREE.Group();
    try {
      appliquerBureau(save.bureau || 'bois'); modeleLanceur(save.equipe); preparerRenduCafards();
      chauffeJeu.decor.add(preparerImpact(), figurantsCafards());
      if (modelesEquipePrets(save.equipe)) {
        const t = creerToupieJeu({ ...save.equipe }, {}, 'joueur', { ...save.niveauxPieces }, { skins: skinsPortes() });
        t.mesh.racine.position.y = -0.25; t.mesh.racine.visible = true; chauffeJeu.decor.add(t.mesh.racine);
      }
      scene.add(chauffeJeu.decor);
    } catch { /* préparation facultative : la partie sait tout créer elle-même */ }
  }
  chauffeJeu.prochaine = maintenant + 120;
  lanceur.actif = true; majLanceur(0); preparerSocle();
  try { chauffeJeu.finie = chaufferJeu() || ++chauffeJeu.essais > 120; } finally { lanceur.actif = false; majLanceur(0); }
  if (chauffeJeu.finie) finirChauffe();
}
function finirChauffe() { // la tache d'impact retourne à sa réserve ; les matières gardent leurs programmes prêts
  chauffeJeu.finie = true; chauffeJeu.decor?.removeFromParent(); chauffeJeu.decor?.children[0]?.clear();
}
// Un pas de partie, sans rien dessiner. Sous-pas : physique stable même si une image prend du retard
function avancer(dt, fin = performance.now(), duree = dt * 1000, dernier = true) { // fin, duree : heure et durée réelles de cette tranche (ms)
  const n = Math.ceil(dt / 0.008);
  for (let i = 0; i < n; i++) { majPartie(dt / n, t); tracerDuel(fin - duree * (1 - (i + 1) / n)); }
  if (!n) tracerDuel(fin);
  if (dernier) majReseauDuel(dt, fin);
}
const vitesseJeu = dtReel => (window.__tc2?.acceleration ?? 1) * facteurTemps(dtReel) * (mode === 'partie' && partie.phase === 'jeu' ? partie.acceleration || 1 : 1);
// Fenêtre cachée, partie en ligne : même pas de jeu, au rythme de l'horloge d'arrière-plan. Trou de plus de 1,2 s (page gelée) : jeté, jamais rejoué en accéléré.
initFond(() => (mode === 'partie' && partie.active && !!(partie.multi || partie.ami)) || !!SALON.choix); // 31/12 : aussi pendant le choix du build
surFond(maintenant => {
  if (mode !== 'partie') return;
  let reste = (maintenant - avant) / 1000; avant = maintenant; if (reste > 1.2) reste = 0.05;
  for (; reste > 0.0005; reste -= 0.05) { const d = Math.min(0.05, reste), dt = d * vitesseJeu(d); t += dt; avancer(dt, maintenant - 1000 * (reste - d), 1000 * d); majLanceur(dt); majFx(dt); majEtincelles(dt); majTrainees(dt); }
});
function boucle(maintenant) {
  if (passageTrouvee() && mode === 'atelier') { avant = maintenant; requestAnimationFrame(boucle); return; } // 30/12 : la toupie de « Partie trouvée » passe : la scène de la page garde sa dernière image
  if (!boutiqueNette() && surveillerPerf(maintenant - avant, mode === 'partie')) { chauffeJeu.finie = false; chauffeJeu.essais = 0; if (chauffeJeu.decor) scene.add(chauffeJeu.decor); } // boutique plus fine sur téléphone (27/12) : elle a son propre repli, le réglage du jeu n'en pâtit pas
  if (mode === 'partie' && maintenant - avant > 50 && duelTempsReel()) // 31/12 : image lente en duel entre joueurs : le retard (0,25 s au plus) est joué avant l'image, par tranches
    for (let reste = Math.min(0.25, (maintenant - avant) / 1000); reste > 0.05; reste -= 0.05) { const d = Math.min(0.05, reste - 0.05), dt = d * vitesseJeu(d); avant = maintenant - 1000 * (reste - d); t += dt; avancer(dt, avant, 1000 * d, false); if (!duelTempsReel()) break; }
  const dtReel = Math.max(0, Math.min(0.05, (maintenant - avant) / 1000));
  // acceleration : tests auto ; facteurTemps : arrêt sur image et ralenti des gros chocs
  const fige = pausePouce(dtReel, mode === 'partie'); // 28/12 (tutoriel) : tout s'arrête ici (toupies, usure, gobelins, minuteurs, caméra) ; l'image et le dessin continuent
  const dt = fige ? 0 : dtReel * vitesseJeu(dtReel);
  avant = maintenant;
  majCoupDePouce(mode === 'partie');
  t += dt;
  animerBureau(t); majSkins(t);
  if (mode === 'atelier') {
    majAtelier(dt, t);
    majVitrineNeon(dt, t);
    if (!boutique3dPanne) try { // 26/12 : magasin 3D, à la boutique et pendant l'ouverture (boite() cache la boutique)
      boutique3d(enBoutique() || (!!ouverture && !$('ouverture').classList.contains('cache')));
      majBoutique3d(dt, t);
    } catch (e) { boutique3dPanne = true; try { boutique3d(false); } catch { /* déjà retiré */ } console.warn('boutique 3D en panne', e); }
    if (!boutique3dActive() && vitrineCam.layers.mask === 1 << COUCHE3D) vitrineCam.layers.set(0); // magasin retenu ou en panne : le décor de l'atelier redevient visible
    chaufferPendantAccueil(maintenant);
    rendre(vitrine, vitrineCam);
    placerPlaque();
  } else {
    avancer(dt, maintenant, 1000 * dtReel);
    preparerRenduCafards();
    majLanceur(dt);
    const suitGob = suiviActif() || duelActif(); // pendant le suivi, les textes sont placés après la caméra, sinon ils traînent d'une image
    if (!suitGob) majFx(dt);
    majEtincelles(dt); majTrainees(dt);
    if (PERF_SOLO_AVANT) majBarres(_interne.cafards, _interne.toupies);
    // Caméra : en duel, elle se rapproche des toupies une fois lancées
    const enJeuT = _interne.toupies.filter(x => x.lancee && !x.tombe);
    const duelEnCours = partie.type === 'duel' && partie.phase === 'jeu' && partie.botLance && enJeuT.length;
    let suivi = null;
    // Fin de duel : gros plan sur la (les) toupie(s) gagnante(s), dont le % devient les PV infligés
    const gagnantes = partie.type === 'duel' ? toupiesGagnantes() : [];
    const vueChute = partie.type === 'duel' && !partie.melee && partie.chuteVue && performance.now() < partie.chuteVue.fin; // 8/12 : ralenti de la chute, avant même le verdict
    const tombees = vueChute ? [...partie.mesToupies, ...partie.sesToupies].filter(x => x.lancee && x.tombe)
      : partie.type === 'duel' && partie.finAnim && performance.now() - partie.finAnim.t0 < partie.finAnim.chute ? toupiesTombees() : [];
    if (tombees.length) suivi = { x: tombees.reduce((a, x) => a + x.x, 0) / tombees.length, z: tombees.reduce((a, x) => a + x.z, 0) / tombees.length, ecart: 0, zoom: 0.15 }; // 1) la chute, au ralenti, en très gros plan
    else if (gagnantes.length) suivi = { x: gagnantes.reduce((a, x) => a + x.x, 0) / gagnantes.length, z: gagnantes.reduce((a, x) => a + x.z, 0) / gagnantes.length, ecart: 0, zoom: true };
    else if (duelEnCours) {
      const xs = enJeuT.map(x => x.x), zs = enJeuT.map(x => x.z);
      suivi = { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2,
        ecart: Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) };
    }
    if (suivi?.zoom) { // 14/12 : centre de la zone libre (sous la barre du duel, à gauche du tableau des joueurs sur grand écran)
      const W = fenetre.l, H = fenetre.h;
      if (globalThis.__ALLEGE_AVANT || maintenant - fenetre.lu > 250) { // 30/12 : la page est mesurée quatre fois par seconde, plus à chaque image
        const dh = document.getElementById('duelHud'); fenetre.lu = maintenant;
        fenetre.haut = dh && !dh.classList.contains('cache') ? dh.getBoundingClientRect().bottom + 6 : 70;
      }
      const haut = fenetre.haut, bas = H - 46;
      suivi.decal = { x: 0, y: H / 2 - (haut + bas) / 2 }; // 14/12 (Louis) : la toupie au CENTRE de l'écran en largeur (le tableau des joueurs peut la frôler) ; en hauteur, sous la barre du duel
    }
    const voirD = mode === 'partie' && partie.type === 'duel' && !partie.melee && ['jeu', 'bilan'].includes(partie.phase) && partie.lachees !== undefined && partie.adversaire;
    if (!DUEL_HUD_AVANT) UI.placerInterfaceDuel(!!voirD);
    const grosDuel = !!suivi?.zoom && duelActif() && cameraDuelSuit(); // fin de duel : la chute puis la gagnante, sans quitter la caméra basse
    majCamera(fige && !recadrePause() ? 0 : dtReel, suivi, !DUEL_HUD_AVANT && !!voirD && partie.phase === 'jeu' && lanceur.actif, gobelinsSuivis(),
      mode === 'partie' && duelEnCours && partie.lachees && !suivi?.zoom && cameraDuelSuit() ? enJeuT : grosDuel ? (tombees.length ? tombees : gagnantes) : null, grosDuel); // 25/12 : duel, toujours toutes les toupies à l'image
    if (suitGob) majFx(dt);
    if (!PERF_SOLO_AVANT) majBarres(_interne.cafards, _interne.toupies);
    { // Barres des deux camps en duel : % de rotation AU-DESSUS du seuil de chute (moyenne avec plusieurs toupies, = les PV en jeu)
      const dh = document.getElementById('duelHud');
      if (dh) { dh.classList.toggle('cache', !voirD);
        if (voirD) { const pct = globalThis.__PV_MOYENNE ? l => { const v = l.filter(t => t.lancee).map(t => t.tombe ? 0 : Math.max(0, t.rotation / t.rotationMax - t.s.seuilChute) / (1 - t.s.seuilChute)); return v.length ? v.reduce((a, x) => a + x, 0) / v.length : 1; }
          : l => { const v = l.filter(t => t.lancee); return v.length ? resteCamp(v) : 1; }; // 20/12 : EXACTEMENT les PV en jeu (somme ÷ √n, resteCamp)
          for (const [cls, j, l] of [['moi', partie.moi, partie.mesToupies], ['adv', partie.adversaire, partie.sesToupies]]) {
            const c = dh.querySelector('.' + cls), p = pct(l || []); const nomEl = c.querySelector('.dh-nom'); if (nomEl.textContent !== j.nom) nomEl.textContent = j.nom; const larg = `scaleX(${Math.min(1, p).toFixed(3)})`, barre = c.querySelector('i'); if (barre.style.transform !== larg) barre.style.transform = larg; // DOM : on n'écrit que ce qui change (moins de recalculs de mise en page par image)
            { const vv = (l || []).filter(t => t.lancee && !t.tombe), m = vv.reduce((a, t) => (!a || t.rotation > a.rotation ? t : a), null); // 4/12 : tr/min actuels et Endurance calculée (s) de la toupie la plus rapide
              { const txt = l?.some(t => t.lancee) ? `${Math.round(100 * p)} %` + (m ? ((globalThis.__ALLEGE_AVANT ? innerWidth : fenetre.l) > 600 ? ` · ${Math.round(m.rotation)} tr/min` : '') + ` · ${String(Math.round(tempsRotation(m.s, m.rotation, m.rotationMax) * 10) / 10).replace('.', ',')} s` : '') : ''; const pe = c.querySelector('.dh-pct'); if (pe.textContent !== txt) pe.textContent = txt; }; } } } } } // 5/12 : % de vie (= PV en jeu) d'abord
    { const bA = document.getElementById('accelerer'), voir = mode === 'partie' && partie.type === 'cafards' && partie.phase === 'jeu' && !tutoSobre();
      if (bA && bA.classList.contains('cache') === voir) bA.classList.toggle('cache', !voir); }
    { // 26/12 (Louis) : bouton 🎥 / 🗺️ pour changer de vue quand on veut (gobelins et duels, fin de duel comprise) ; caché en entraînement, au bilan, dans les menus. Sans : __SANS_BOUTON_VUE
      const bV = document.getElementById('vueCam'), bil = document.getElementById('bilan');
      const voir = !globalThis.__SANS_BOUTON_VUE && mode === 'partie' && !partie.entrainement && !tutoSobre() && !(bil && !bil.classList.contains('cache'))
        && (partie.type === 'cafards' ? partie.phase === 'jeu' && !globalThis.__CAMERA_GOBELINS_AVANT
          : partie.type === 'duel' && !globalThis.__CAMERA_DUEL_AVANT && (partie.phase === 'jeu' || (partie.phase === 'bilan' && (tombees.length > 0 || gagnantes.length > 0))));
      if (bV) { if (bV.classList.contains('cache') === voir) bV.classList.toggle('cache', !voir);
        const s = vueSuivie() ? 'suivie' : 'dessus'; if (voir && bV.dataset.vue !== s) majBoutonVue(bV, s); } }
    // Ronronnement des toupies : seulement pendant le jeu (silence dès que le lancer ou le duel est fini : bilan, boutique, défi)
    const enCours = mode === 'partie' && partie.phase === 'jeu' && !partie.resultat && !partie.ami?.verdictVu;
    const mesT = enCours ? (partie.mesToupies || []).filter(x => x.lancee && !x.tombe) : [];
    if (mesT[0]) chantPointe(PIECE_PAR_ID[mesT[0].equipe?.pointe]?.forme); // 16/12 : le chant de la rotation dépend de la pointe
    ronronPointe(mesT.length ? Math.max(...mesT.map(x => x.rotation / x.rotationMax)) : 0);
    // 16/12 : ambiance musicale selon l'écran / la phase, et fond sonore du bureau affiché
    choisirMusique(maintenant);
    ambianceBureau(mode === 'partie' ? bureauCourant() : globalThis.__AMBIANCE_MENUS ? save.bureau || 'bois' : null); // 17/12 (Louis : des bruits qui restent à la fin des parties) : le fond sonore du bureau s'arrête (en fondu) en quittant la partie ; avant : il continuait dans les menus
    const chauffe = prechaufferSolo();
    if (!jeuCacheParVS()) rendre(scene, camera);
    if (chauffe) for (const t of chauffe) t.mesh.racine.visible = false;
  }
  requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);

// ---------------------------------------------------------------- Fin de duel : le % de la toupie gagnante devient des PV perdus
// (Louis, 30/11) : zoom sur le % de la (des) toupie(s) gagnante(s), puis « −X PV » s'envole vers les cœurs du perdant.
// Toupies du camp gagnant encore debout (duel, ami, salon ; en mêlée : celles du 1er)
// 7/12 : toupie(s) du camp perdant (égalité : toutes), pour le gros plan sur la chute ; Mêlée : pas de gros plan de chute
function toupiesTombees() {
  const r = partie.resultat; if (!r || r.melee != null) return [];
  return (r.gagne == null ? [...partie.mesToupies, ...partie.sesToupies] : r.gagne ? partie.sesToupies : partie.mesToupies).filter(x => x.lancee && x.tombe);
}
// 7/12 : gerbes d'étincelles dorées autour de la gagnante, pendant le « VICTOIRE » (égalité : petites gerbes neutres)
function gerbesVictoire(gagne, duree) {
  const n = 5;
  for (let i = 0; i < n; i++) setTimeout(() => {
    for (const t of toupiesGagnantes()) etincelles(t.x, t.z, 18, gagne === false ? 0xff7a6a : 0xffd36b, 1.6);
    if (i === 0) secouer(0.004);
  }, (i * duree) / (n + 1));
}
function campGagnant() { // 20/12 : toutes les toupies du camp gagnant (le même tableau que resteCamp dans match.js)
  const r = partie.resultat; if (!r || r.gagne == null) return [];
  return (r.melee != null && partie.melee ? partie.melee.parId[r.melee] || [] : r.gagne ? partie.mesToupies : partie.sesToupies) || [];
}
function toupiesGagnantes() {
  return campGagnant().filter(x => x.lancee && !x.tombe);
}
function animerPV(gagne) {
  // Chronologie (Louis, 30/11 : plus longue, pour comprendre) :
  // 150 ms pop · 2 toupies : « 6 % + 5 % » puis « = 11 % » ; 1 toupie : compteur 0 → X (0,7 s)
  // · ~2,1 s le % devient « −X PV » (flash) et le TABLEAU des joueurs s'affiche (aussi sur téléphone)
  // · +0,6 s vol (0,65 s) vers la ligne du perdant · impact : ses PV descendent dans le tableau · tableau gardé 1,4 s.
  annulerPV();
  document.getElementById('verdict')?.classList.remove('visible'); // 13/12 : la bannière ne chevauche plus le compteur de %
  const r = partie.resultat || {}, egal = gagne == null, e = partie.multi?.e ?? etapeMatch(), mult = PARTIE_CFG.multDegats(e);
  const reste = egal ? null : (r.reste ?? partie.ami?.reste ?? 0), brut = Math.round((reste || 0) * 100);
  const deg = degatsPV(reste, e);
  const gagnantes = egal ? [] : toupiesGagnantes();
  const parToupie = gagnantes.map(t => Math.round(restePct(t) * 100));
  const nLances = egal ? 0 : campGagnant().length, multi = globalThis.__PV_MOYENNE ? parToupie.length > 1 : nLances > 1; // 20/12 : ÷ √(toupies lancées), tombées = 0 %
  const diviseur = globalThis.__PV_MOYENNE ? String(parToupie.length) : `√${nLances}`;
  const adv = partie.adversaire || partie.multi?.adv || null;
  const pv0 = new Map(partie.joueurs.map(j => [j.nom, j.vies])); // PV AVANT le coup (le retrait réel peut arriver pendant l'animation)
  const T = (f, ms) => animPV.timers.push(setTimeout(() => { if (partie.active) f(); else annulerPV(); }, ms));
  const etiquette = (html, cls = '') => { const el = document.createElement('div'); el.className = 'pv-vol ' + cls; el.innerHTML = html;
    Object.assign(el.style, { left: '50%', top: '36%' }); document.body.appendChild(el); animPV.els.push(el); return el; };
  const salon = document.getElementById('salon');
  const ligne = nom => [...salon.children].find(d => d.firstElementChild?.textContent === nom);
  // Les dégâts s'appliquent dans le TABLEAU des joueurs (affiché le temps de l'animation, même sur téléphone)
  const voler = (el, nom, moi) => {
    const l = ligne(nom); if (!l) { el.classList.add('fin'); return; }
    const rc = l.getBoundingClientRect();
    el.classList.add('vol'); Object.assign(el.style, { left: rc.left + rc.width / 2 + 'px', top: rc.top + rc.height / 2 + 'px' });
    T(() => {
      const v0 = pv0.get(nom) ?? 0, v1 = Math.max(0, Math.round(v0 - deg)), sp = l.lastElementChild, t0 = performance.now();
      const pas = () => { const k = Math.min(1, (performance.now() - t0) / 600); sp.textContent = '❤️' + Math.round(v0 + (v1 - v0) * k); if (k < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
      l.classList.remove('touche'); void l.offsetWidth; l.classList.add('touche');
      if (moi) { const h = document.getElementById('vies'); h.textContent = `❤️ ${v1}${innerWidth > 600 ? ` / ${partie.moi.pvMax || ''} PV` : ''}`; h.classList.remove('touche'); void h.offsetWidth; h.classList.add('touche'); }
      secouer(0.004); sfx.metal(0.9); el.classList.add('fin');
    }, 650);
  };
  const montrerTableau = () => salon.classList.add('montre'), cacherTableau = () => salon.classList.remove('montre');
  // 8/12 : le % se VIDE en gouttes qui volent jusqu'à la ligne du perdant ; ses PV descendent goutte après goutte
  const drainer = (el, nom, moi, ms = 1200, { compte = true, fin = true, sous = nom } = {}) => { // 13/12 : options (égalité : 2 drainages, sans compteur de %)
    const l = ligne(nom); if (!l) { el.classList.add('fin'); return; }
    const rc = l.getBoundingClientRect(), r0 = el.querySelector('b')?.getBoundingClientRect() || el.getBoundingClientRect();
    const N = 14, v0 = pv0.get(nom) ?? 0, v1 = Math.max(0, Math.round(v0 - deg)), sp = l.lastElementChild, b = el.querySelector('b');
    const de = { x: r0.left + r0.width / 2, y: r0.top + r0.height / 2 }, vers = { x: rc.left + rc.width / 2, y: rc.top + rc.height / 2 };
    const coup = (k, dernier, bruit) => { // la vie descend (2/01 : commun aux gouttes et aux autres animations)
      sp.textContent = '❤️' + Math.round(v0 + (v1 - v0) * k); l.classList.remove('touche'); void l.offsetWidth; l.classList.add('touche');
      if (bruit) sfx.metal?.(0.35);
      if (dernier) {
        if (moi) { const h = document.getElementById('vies'); h.textContent = `❤️ ${v1}${innerWidth > 600 ? ` / ${partie.moi.pvMax || ''} PV` : ''}`; h.classList.remove('touche'); void h.offsetWidth; h.classList.add('touche'); }
        secouer(0.004); sfx.metal(0.9); if (fin) { el.innerHTML = `💔 −${deg} PV<small>${esc(sous)}</small>`; el.classList.add('degats', 'flash'); T(() => el.classList.add('fin'), 700); }
      }
    };
    // 2/01 : l'animation de CELUI QUI FRAPPE, chez les deux joueurs (src/cosmetiques.js) ; par défaut, les gouttes ci-dessous
    const frappeur = moi ? (r.melee != null ? partie.joueurs.find(j => j.id === r.melee) : adv) : null, anim = moi ? animationDe(frappeur) : animEquipee(save);
    if (anim !== ANIM_PV_DEFAUT) {
      const qui = egal ? (moi ? partie.sesToupies : partie.mesToupies).filter(t => t.lancee) : gagnantes;
      jouerAnimationPV(anim, { rect: rc, T, els: animPV.els, coup: (k, dernier) => { if (b && compte) b.textContent = Math.round(brutDrain * (1 - k)) + ' %'; coup(k, dernier, true); },
        src: () => { const p = qui.slice(0, 6).map(t => surEcran([t])).filter(Boolean); return p.length ? p : [de]; } });
      return;
    }
    for (let i = 0; i < N; i++) T(() => {
      const g = document.createElement('div'); g.className = 'pv-goutte'; document.body.appendChild(g); animPV.els.push(g);
      const a = g.animate([{ left: de.x + 'px', top: de.y + 'px', transform: 'translate(-50%,-50%) scale(1.2)' },
        { left: (de.x + vers.x) / 2 + (Math.random() - 0.5) * 120 + 'px', top: Math.min(de.y, vers.y) - 40 + 'px', transform: 'translate(-50%,-50%) scale(1)', offset: 0.45 },
        { left: vers.x + 'px', top: vers.y + 'px', transform: 'translate(-50%,-50%) scale(.5)' }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
      const k = (i + 1) / N; if (b && compte) b.textContent = Math.round(brutDrain * (1 - k)) + ' %';
      a.onfinish = () => {
        g.remove(); coup(k, i === N - 1, i % 3 === 0);
      };
    }, (i * ms) / N);
  };
  animPV.fin = cacherTableau;
  if (egal) { // 13/12 (Louis) : plus de 2e « Égalité » ni de texte qui vole : « −5 PV chacun » au-dessus des toupies, puis les petites boules vont vers les DEUX lignes
    const el = etiquette(`<b>−${deg} PV</b><small>chacun : les deux toupies sont tombées ensemble</small>`, 'sur-toupie panneau-pv');
    const p = surEcran([...partie.mesToupies, ...partie.sesToupies].filter(t => t.lancee)); if (p) Object.assign(el.style, { left: Math.min(innerWidth - 180, Math.max(180, p.x)) + 'px', top: Math.max(130, p.y - 90) + 'px' });
    T(() => el.classList.add('gros'), 150);
    T(() => { montrerTableau(); sfx.metal?.(0.5); }, 900);
    T(() => { drainer(el, partie.moi.nom, true, 1200, { compte: false, fin: !adv, sous: 'chacun' }); if (adv) drainer(el, adv.nom, false, 1200, { compte: false, sous: 'chacun' }); }, 1500);
    T(cacherTableau, 4600);
    return;
  }
  // 7/12 (Louis) : ligne « minimum 5 PV » remise quand le minimum s'applique (elle avait disparu avec le minimum, le 3/12)
  const brutDrain = brut, mini = brut < PARTIE_CFG.degatsMin, base = mini ? `${brut} % → minimum ${PARTIE_CFG.degatsMin} PV` : `${brut} %`;
  const calcul = mult !== 1 ? `${base} × ${String(mult).replace('.', ',')} (étape ${e}${e >= 6 ? ', 6 et plus' : ''})` : mini ? base : `${brut} % de vie restante`;
  // 8/12 (Louis : « on revient sur notre toupie, les % affichés clairement, drainés, qui vont taper la vie de l'autre, avec un
  // affichage qui l'explique ») : le % naît AU-DESSUS de la toupie gagnante, s'explique, puis se vide goutte à goutte vers la ligne
  // du perdant dans le tableau, dont les PV descendent à chaque goutte.
  const perdant = gagne ? adv?.nom : partie.moi.nom, qui = gagne ? 'Ta toupie' : 'La toupie adverse';
  const el = etiquette(multi ? `<b>${(parToupie.length ? parToupie : [0]).join(' % + ')} %</b><small>${globalThis.__PV_MOYENNE ? `les ${parToupie.length} toupies : la moyenne` : `${nLances} toupies lancées : total ÷ √${nLances}`}</small>` : `<b>0 %</b><small>de rotation restante</small>`, 'sur-toupie panneau-pv');
  { // suit la toupie gagnante pendant que la caméra la rejoint, sans sortir de l'écran (8/12 : le texte était coupé en haut)
    const t0 = performance.now(), suivre = () => {
      const p = surEcran(gagnantes); if (!el.isConnected || !p) return;
      const w = el.offsetWidth, h = el.offsetHeight;
      Object.assign(el.style, { left: Math.min(innerWidth - w / 2 - 8, Math.max(w / 2 + 8, p.x)) + 'px', top: Math.min(innerHeight - h / 2 - 10, Math.max(70 + h / 2, p.y - Math.min(110, innerHeight * 0.13) - h / 2)) + 'px' });
      if (performance.now() - t0 < (multi ? 3400 : 2400)) requestAnimationFrame(suivre); // jusqu'au drainage
    };
    suivre(); }
  let tConv;
  if (multi) {
    T(() => el.classList.add('gros'), 150);
    T(() => { el.innerHTML = `<b>= ${brut} %</b><small>(${(parToupie.length ? parToupie : [0]).join(' + ')}) ÷ ${diviseur}</small>`; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }, 1300);
    tConv = 2500;
  } else {
    T(() => { // pop + compteur 0 → brut
      el.classList.add('gros'); const t0 = performance.now(), b = el.querySelector('b');
      const pas = () => { const k = Math.min(1, (performance.now() - t0) / 700); b.textContent = Math.round(brut * k) + ' %'; if (k < 1 && el.isConnected) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    }, 150);
    tConv = 1500;
  }
  T(() => { // l'explication
    el.innerHTML = `<b>${brut} %</b><small>${qui} tourne encore à ${brut} %</small><small class="pv-cible">→ ${gagne ? `<em>${esc(perdant || '')}</em> perd` : 'tu perds'} <em>${deg} PV</em></small>${mult !== 1 || mini ? `<small class="pv-calc">${calcul}</small>` : ''}`;
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); montrerTableau(); sfx.metal?.(0.5);
  }, tConv);
  T(() => drainer(el, perdant, !gagne), tConv + 1000);
  T(cacherTableau, tConv + 1000 + 1200 + 1500);
}
// Position à l'écran (px) au-dessus d'un groupe de toupies
function surEcran(l) {
  if (!l?.length) return null;
  const v = new THREE_V(l.reduce((a, t) => a + t.x, 0) / l.length, 0.035, l.reduce((a, t) => a + t.z, 0) / l.length).project(camera);
  const r = renderer.domElement.getBoundingClientRect();
  return v.z < 1 ? { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height } : null;
}
const animPV = { timers: [], els: [] };
function annulerPV() { animPV.timers.forEach(clearTimeout); animPV.els.forEach(x => x.remove()); animPV.fin?.(); animPV.timers = []; animPV.els = []; animPV.fin = null; }

// Bouton ⏩ (2/12, Louis) : accélère les manches contre les cafards (×1 → ×2 → ×3), garde le choix pour toute la partie
document.getElementById('accelerer')?.addEventListener('click', e => {
  e.stopPropagation(); partie.accelManuelle = ((partie.accelManuelle || 1) % 3) + 1;
  e.currentTarget.textContent = `⏩ ×${partie.accelManuelle}`; UI.son?.('choix', { volume: 0.5 });
});

// Bouton de vue (26/12, Louis) : l'icône dit la vue affichée ; un appui passe à l'autre, avec la transition douce de la caméra (camSuivi.js)
const TEXTES_VUE = { suivie: ['🎥 Suivie', 'Vue suivie : appuie pour passer en vue de dessus'], dessus: ['🗺️ Dessus', 'Vue de dessus : appuie pour suivre les toupies'] };
function majBoutonVue(b, s) { b.dataset.vue = s; b.textContent = TEXTES_VUE[s][0]; b.title = TEXTES_VUE[s][1]; b.setAttribute('aria-label', TEXTES_VUE[s][1]); b.setAttribute('aria-pressed', String(s === 'suivie')); }
document.getElementById('vueCam')?.addEventListener('pointerdown', e => e.stopPropagation()); // jamais un tir ni une visée
document.getElementById('vueCam')?.addEventListener('click', e => {
  e.stopPropagation(); basculerVue(); majBoutonVue(e.currentTarget, vueSuivie() ? 'suivie' : 'dessus'); UI.son?.('choix', { volume: 0.5 });
});

// ---------------------------------------------------------------- Missions (jour, semaine, mois)
const $m = id => document.getElementById(id);
let periodeMissions = 'jour';
const dureeRestante = p => { const ms = finPeriode(p) - new Date(), h = Math.floor(ms / 3600000), j = Math.floor(h / 24); return j >= 1 ? `${j} j ${h % 24} h` : `${h} h ${Math.floor((ms % 3600000) / 60000)} min`; };
// 25/12 : succès du début de jeu (src/succes.js) : onglet « Succès », en premier tant que les deux premiers paliers ne sont pas finis
const ouvrables = new Set(); // succès à boîte réclamés pendant cette visite : bouton « Ouvrir » (la boîte s'ouvre dans la boutique)
// 26/12 : un succès donne des écrous (plus de boîte, donc plus de bouton « Ouvrir ») ; avant : __RECOMPENSES_AVANT_26_12
const gainSucces = d => [d.ecrous ? d.ecrous + ' 🔩' : '', d.boites ? d.boites + ' 📦' : ''].filter(Boolean).join(' + ');
function htmlSucces() {
  const l = listeSucces();
  return PALIERS.map((nom, i) => { const p = l.filter(d => d.palier === i + 1), f = p.filter(d => d.atteint).length;
    return `<h3 class="succes-palier">${i + 1}. ${nom} <span class="petit">${f} / ${p.length}</span></h3>` + p.map(d => `<div class="mission succes ${d.recu ? 'recue' : d.atteint ? 'finie' : ''}">
    <div class="m-titre">${d.icone} <b>${d.nom}</b></div><div class="petit">${d.texte}</div>
    <div class="barre"><i style="width:${Math.round(100 * d.n / d.obj)}%"></i></div>
    <div class="m-bas"><span class="petit">${d.n} / ${d.obj}</span><span class="m-gain">${gainSucces(d)}</span>
    ${d.recu ? (ouvrables.has(d.id) && d.boites > 0 && save.boites > 0 ? '<button class="btn" data-ouvrir-boite disabled>📦 Ouvrir</button>' : '<span class="petit">✔ Reçu</span>') : d.atteint ? `<button class="btn" data-succes="${d.id}">Réclamer</button>` : ''}</div></div>`).join(''); }).join('');
}
// Petite notification des succès (le bandeau du jeu n'est visible qu'en partie) : une à la fois, quelques secondes
// 27/12 : bandeau court du lien cadeau : sans clic, retiré tout seul, ou dès qu'une partie ou le tutoriel démarre (aucune bulle cachée)
function bandeauCadeau(texte, emoji = '', duree = 4500) { // (émoji à part : icones.js le change en image, la phrase reste traduisible)
  document.getElementById('cadeauArrivee')?.remove();
  const b = document.createElement('div'); b.id = 'cadeauArrivee'; b.setAttribute('role', 'status'); document.body.appendChild(b);
  if (emoji) b.append(emoji + ' '); const s = document.createElement('span'); s.textContent = texte; b.append(s);
  requestAnimationFrame(() => b.classList.add('visible')); setTimeout(() => b.classList.remove('visible'), duree - 300); setTimeout(() => b.remove(), duree);
}
function annonceSucces(titre, sous = '', duree = 2600) {
  let t = document.getElementById('succesAnnonce');
  if (!t) { t = document.createElement('div'); t.id = 'succesAnnonce'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = `<b>${esc(titre)}</b>${sous ? `<small>${esc(sous)}</small>` : ''}`; t.classList.add('visible');
  clearTimeout(annonceSucces.t); annonceSucces.t = setTimeout(() => t.classList.remove('visible'), duree);
}
// 25/12 (Louis : « ça cache la toupie ») : la plaque passe dans la barre du haut, à côté du profil, pour TOUS les succès ;
// sur téléphone, l'icône et l'avancement seulement, le nom s'il reste de la place (ancien : __SUCCES_BARRE_AVANT, sur l'accueil)
const SUCCES_BARRE = !globalThis.__SUCCES_BARRE_AVANT;
function majPlaqueSucces() {
  const b = document.getElementById('succesPlaque'); if (!b) return;
  const p = !SUCCES_AVANT && save.tutoFait && (SUCCES_BARRE || !debutFini()) ? prochainSucces(SUCCES_BARRE) : null, r = SUCCES_AVANT ? 0 : aReclamerSucces();
  b.classList.toggle('cache', !p && !r);
  if (r) b.innerHTML = SUCCES_BARRE ? `🏆 <b class="nom">${r > 1 ? r + ' succès' : 'Succès'} à réclamer</b> <span>${r}</span>` : `🏆 <b>${r > 1 ? r + ' succès' : 'Succès'} à réclamer</b>`;
  else if (p) b.innerHTML = `${p.icone} <b${SUCCES_BARRE ? ' class="nom"' : ''}>${p.nom}</b> <span>${p.n} / ${p.obj}</span>`;
  if (!SUCCES_BARRE) return;
  const aria = r ? `${traduire(r > 1 ? '{n} succès à réclamer' : 'Succès à réclamer').replace('{n}', r)}. ${traduire('Ouvrir les succès')}`
    : p ? `${traduire('Succès')} : ${traduire(p.nom)}, ${p.n} / ${p.obj}. ${traduire('Ouvrir les succès')}` : '';
  if (aria) { b.setAttribute('aria-label', aria); b.title = aria; } else b.removeAttribute('aria-label');
  ajusterPlaque();
}
// Le nom ne s'affiche que s'il tient sur la ligne du profil (sinon : icône et avancement). Si même cela ne tient pas (petit écran
// et très gros nombres), la plaque passe sur une 2e ligne, sous le profil, et « Garder ma progression » descend d'autant.
function ajusterPlaque() {
  const b = document.getElementById('succesPlaque'), pr = document.getElementById('navProfil'); if (!b || !pr || !SUCCES_BARRE) return;
  const deuxLignes = () => b.offsetParent && b.getBoundingClientRect().top > pr.getBoundingClientRect().top + 4;
  b.classList.remove('court'); document.body.classList.remove('barre-2-lignes');
  if (deuxLignes() || b.scrollWidth > b.clientWidth + 1) b.classList.add('court');
  if (deuxLignes()) document.body.classList.add('barre-2-lignes');
}
if (SUCCES_BARRE) { // la plaque rejoint le profil (niveau, écrous, boîtes) dans une barre en haut de l'écran
  const nav = document.getElementById('nav'), pr = document.getElementById('navProfil'), pl = document.getElementById('succesPlaque');
  if (nav && pr && pl) { const w = document.createElement('div'); w.id = 'barreHaut'; nav.insertBefore(w, pr); w.append(pr, pl); }
  addEventListener('resize', ajusterPlaque); addEventListener('tc2-page', ajusterPlaque);
  let rafPlaque = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(rafPlaque); rafPlaque = requestAnimationFrame(ajusterPlaque); }); // écrous, niveau, boîtes qui changent
  ro.observe(pr); ro.observe(document.getElementById('barreHaut'));
}
let premiereVueMissions = true;
// 26/12 (chef de projet) : badge « 🎟️ Pass » au lieu de « ×2 » (les montants sont déjà doublés). Ancien badge : globalThis.__BADGE_X2_AVANT_26_12 = true
const BADGE_PASS = globalThis.__BADGE_X2_AVANT_26_12 ? `<b class="x2">×2</b>` : `<b class="x2 pass">🎟️ Pass</b>`;
function majMissions() {
  if (!SUCCES_AVANT) verifierSucces();
  const n = aReclamer() + (SUCCES_AVANT ? 0 : aReclamerSucces());
  document.querySelectorAll('.badge-missions').forEach(b => { b.textContent = n ? String(n) : ''; b.classList.toggle('cache', !n); });
  majPlaqueSucces();
  const el = $m('missionsListe'); if (!el) return;
  // 26/12 : phrase d'aide avec le pass (2 pièces par jour, boîte de 10) ; sans pass, le texte d'origine n'est pas touché
  const aide = $m('missionsAide');
  if (aide && (passActif() || aide.dataset.pass)) {
    const x = multiplicateurPass();
    aide.textContent = x > 1 ? `Récompenses : des écrous 🔩 ×${x} avec le pass (100 = 1 boîte). Toutes les missions du jour : 🧩 ${x} pièces de toupie. Tout le mois : 📦 une boîte de ${5 * x} pièces.`
      : 'Récompenses : des écrous 🔩 (100 = 1 boîte). Toutes les missions du jour : 🧩 1 pièce de toupie. Tout le mois : 📦 une boîte de 5 pièces.';
    aide.dataset.pass = x > 1 ? '1' : '';
  }
  if (premiereVueMissions) { premiereVueMissions = false; if (!SUCCES_AVANT && !debutFini()) periodeMissions = 'succes'; }
  const ongletSucces = SUCCES_AVANT ? '' : (k => `<button class="chip-skin ${periodeMissions === 'succes' ? 'on' : ''}" data-periode="succes">🏆 Succès${k ? ` <b class="badge">${k}</b>` : ''}</button>`)(aReclamerSucces());
  $m('missionsOnglets').innerHTML = (debutFini() ? '' : ongletSucces) + Object.entries(PERIODES).map(([p, P]) => { const k = aReclamerPeriode(p);
    return `<button class="chip-skin ${p === periodeMissions ? 'on' : ''}" data-periode="${p}">${P.nom}${k ? ` <b class="badge">${k}</b>` : ''}</button>`; }).join('') + (debutFini() ? ongletSucces : '');
  // 26/12 : aide écrite ici (un seul nœud de texte, traduit en entier ; ancien texte avec l'interrupteur) ; avec le pass, bonus du jour ×2 (30 🔩)
  if (aide && !RECOMPENSES_AVANT) { const x = multiplicateurPass(), j = (bonusMissions('jour')?.ecrous) || 15 * x;
    aide.textContent = x > 1 ? `Récompenses : des écrous 🔩 ×${x} avec le pass (100 = 1 boîte). Toutes les missions du jour : ${j} 🔩 de plus. Tout le mois : 📦 une boîte de ${5 * x} pièces.`
      : `Récompenses : des écrous 🔩 (100 = 1 boîte). Toutes les missions du jour : ${j} 🔩 de plus. Tout le mois : 📦 une boîte de 5 pièces.`; }
  else if (aide && !aide.dataset.pass) aide.textContent = 'Récompenses : des écrous 🔩 (100 = 1 boîte). Toutes les missions du jour : 🧩 1 pièce de toupie. Tout le mois : 📦 une boîte de 5 pièces.';
  if (periodeMissions === 'succes' && !SUCCES_AVANT) { $m('missionsTemps').textContent = RECOMPENSES_AVANT ? '🏆 Une boîte mystère par succès, à ouvrir dans la Boutique.' : '🏆 Des écrous 🔩 pour chaque succès, selon l\'effort (100 🔩 = 1 boîte mystère).'; el.innerHTML = htmlSucces();
    setTimeout(() => el.querySelectorAll('[data-ouvrir-boite]').forEach(b => { b.disabled = false; }), 700); return; } // (un double clic sur Réclamer n'ouvre pas la boutique)
  $m('missionsTemps').textContent = `⏳ Nouvelles missions dans ${dureeRestante(periodeMissions)}` + (passActif() ? ` · 🎟️ Pass de combat : ${joursRestants()} j restants` : '');
  el.innerHTML = missions(periodeMissions).map(m => `<div class="mission ${m.recue ? 'recue' : m.finie ? 'finie' : ''}">
    <div class="m-titre">${m.icone} ${m.texte}</div>
    <div class="barre"><i style="width:${Math.round(100 * m.n / m.obj)}%"></i></div>
    <div class="m-bas"><span class="petit">${m.n} / ${m.obj}</span><span class="m-gain">${[m.ecrous ? m.ecrous + ' 🔩' : '', m.boites ? m.boites + ' 📦' : '', m.piece ? (m.piece > 1 ? `🧩 ${m.piece} pièces de toupie` : '🧩 1 pièce de toupie') : ''].filter(Boolean).join(' + ') || '🎯 compte pour le bonus'}${m.x2 && (m.ecrous || m.boites || m.piece) ? ' ' + BADGE_PASS : ''}</span>
    ${m.recue ? '<span class="petit">✔ Reçue</span>' : m.finie && (m.ecrous || m.boites || m.piece) ? `<button class="btn" data-reclamer="${m.id}">Réclamer</button>` : m.finie ? '<span class="petit">✔ Réussie</span>' : ''}</div></div>`).join('')
    + (bo => bo ? `<div class="mission bonus ${bo.recu ? 'recue' : bo.dispo ? 'finie' : ''}"><div class="m-titre">🏆 Toutes les missions ${periodeMissions === 'mois' ? 'du mois' : 'du jour'}</div>
    <div class="barre"><i style="width:${Math.round(100 * bo.n / bo.obj)}%"></i></div>
    <div class="m-bas"><span class="petit">${bo.n} / ${bo.obj}</span><span class="m-gain">${bo.texte}${bo.x2 ? ' ' + BADGE_PASS : ''}</span>${bo.recu ? '<span class="petit">✔ Reçu</span>' : bo.dispo ? `<button class="btn" data-bonus="${periodeMissions}">Réclamer</button>` : ''}</div></div>` : '')(bonusMissions(periodeMissions));
}
initSucces(save, () => majMissions());
initMissions(save, () => majMissions());
$m('missionsOnglets').addEventListener('click', e => { const b = e.target.closest('[data-periode]'); if (b) { periodeMissions = b.dataset.periode; UI.son?.('choix', { volume: 0.5 }); majMissions(); } });
$m('missionsListe').addEventListener('click', e => {
  if (e.target.closest('[data-ouvrir-boite]')) { allerA('boutiqueMeta'); return; }
  const bs = e.target.closest('[data-succes]');
  if (bs) { const d = reclamerSucces(bs.dataset.succes); if (d) { if (d.boites) ouvrables.add(d.id); sauver(save); UI.son?.('piece'); annonceSucces(`🏆 ${d.nom}`, d.boites ? `+${d.boites} 📦 boîte mystère` : `+${d.ecrous} 🔩 écrous`); majMissions(); } return; }
  const bb = e.target.closest('[data-bonus]');
  if (bb) { const l = reclamerBonus(bb.dataset.bonus); if (l) { sauver(save); UI.son?.('piece'); if (!l.length && l.ecrous) UI.bandeau(`🎁 +${l.ecrous} 🔩`, 'Bonus reçu !', 2200); else UI.bandeau(l.length > 1 ? `📦 ${l.length} pièces de toupie !` : `🧩 ${l[0]?.nom || 'Pièce'}`, l.map(x => x.nom).join(' · ') || 'Bonus reçu !', 2600); atelier.rendre(); } return; }
  const b = e.target.closest('[data-reclamer]'); if (!b) return;
  const m = reclamer(b.dataset.reclamer);
  if (m) { sauver(save); UI.son?.('piece'); UI.bandeau(m.pieceGagnee ? `🧩 ${m.pieceGagnee.nom}` : `🎁 +${m.ecrous} 🔩${m.boites ? ` · +${m.boites} 📦` : ''}`, m.pieceGagnee ? 'Nouvelle pièce de toupie dans ta collection !' : 'Mission réussie !', 2200); atelier.rendre(); }
});
majMissions();
// 25/12 : au bilan d'une partie, une ligne courte par succès débloqué, avec Réclamer (jamais de fenêtre pendant une manche)
function succesAuBilan() {
  if (SUCCES_AVANT) return;
  verifierSucces(); const l = succesAAnnoncer(); if (!l.length) return;
  sauver(save);
  const act = document.querySelector('#finContenu .actions'); if (!act) return;
  const div = document.createElement('div'); div.className = 'recomp'; div.id = 'finSucces';
  // une seule ligne courte, même s'il y en a plusieurs (un seul bouton les réclame tous)
  div.innerHTML = `<div class="ligne-succes"><span>🏆 ${l.length > 1 ? `${l.length} succès débloqués` : 'Succès débloqué :'} <b>${l.length > 1 ? '' : l[0].nom}</b></span><button class="btn" data-succes-fin="${l.map(d => d.id).join(',')}">Réclamer${l.length > 1 ? ` (${l.length})` : ''}</button></div>`
    + (l.length > 1 ? `<div class="petit">${l.map(d => d.nom).join(' · ')}</div>` : '');
  act.before(div);
  div.addEventListener('click', e => {
    const b = e.target.closest('[data-succes-fin]'), o = e.target.closest('[data-ouvrir-fin]');
    if (o) { document.getElementById('retour')?.click(); allerA('boutiqueMeta'); return; }
    if (!b) return;
    const d = b.dataset.succesFin.split(',').map(id => reclamerSucces(id)).filter(Boolean);
    if (d.length) { sauver(save); UI.son?.('piece'); }
    const boitesFin = d.reduce((t, x) => t + (x.boites || 0), 0), ecrousFin = d.reduce((t, x) => t + (x.ecrous || 0), 0);
    b.outerHTML = boitesFin ? '<button class="btn second" data-ouvrir-fin disabled>📦 Ouvrir</button>' // (un 2e clic ne redonne rien : réclamé une seule fois)
      : `<span class="petit">${ecrousFin ? `✔ +${ecrousFin} 🔩` : '✔ Reçu'}</span>`; // 26/12 : des écrous, rien à ouvrir
    setTimeout(() => div.querySelectorAll('[data-ouvrir-fin]').forEach(x => { x.disabled = false; }), 700); // double clic : n'ouvre pas tout de suite
    majMissions();
  });
}
document.getElementById('succesPlaque')?.addEventListener('click', () => { periodeMissions = 'succes'; allerA('missions'); majMissions(); });
// Joueur existant : les succès déjà réussis sont annoncés une seule fois, calmement (une bannière, pas une pluie de fenêtres)
{ const n = save.tutoFait ? retroAAnnoncer() : 0; if (n) { sauver(save); setTimeout(() => annonceSucces(`🏆 ${n} succès déjà réussis !`, RECOMPENSES_AVANT ? 'Tes boîtes t\'attendent dans Missions → Succès' : 'Tes écrous t\'attendent dans Missions → Succès', 5000), 2500); } }

// Rotation du téléphone (paysage ↔ portrait) : les navigateurs mobiles annoncent la rotation AVANT d'avoir la nouvelle
// taille. On remet la page en place et on relance tous les recadrages plusieurs fois, jusqu'à ce que la taille soit la bonne.
let tailleVue = innerWidth + 'x' + innerHeight;
function apresRotation() {
  for (const d of [80, 300, 700, 1300]) setTimeout(() => {
    scrollTo(0, 0); if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
    const t = innerWidth + 'x' + innerHeight;
    if (t !== tailleVue || d === 1300) { tailleVue = t; dispatchEvent(new Event('resize')); if (mode === 'partie') UI.majHud?.(); }
  }, d);
}
addEventListener('orientationchange', apresRotation);
screen.orientation?.addEventListener?.('change', apresRotation);
window.visualViewport?.addEventListener('resize', () => { if (innerWidth + 'x' + innerHeight !== tailleVue) apresRotation(); });

// Accès pour les tests automatiques (Playwright) et le débogage dans la console
window.__tc2 = { VERSION, partie, chauffe: { get finie() { return chauffeJeu.finie; }, get essais() { return chauffeJeu.essais; } }, save: () => save, lancerDirect, majAccueil: () => { majMissions(); }, // (25/12 : essais de la barre du haut)
  ecranToupie() { const o = supportVitrine.children.find(c => c.visible); if (!o) return null; const c = renderer.domElement.getBoundingClientRect(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const v = new THREE_V();
    o.updateWorldMatrix(true, true); o.traverseVisible(m => { const a = m.isMesh && m.geometry?.attributes?.position; if (!a) return; const pas = Math.max(1, Math.floor(a.count / 4000));
      for (let i = 0; i < a.count; i += pas) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).project(vitrineCam); const px = c.x + (v.x + 1) / 2 * c.width, py = c.y + (1 - v.y) / 2 * c.height; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } });
    return x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null; }, acheter, interne: _interne, appliquerBureau, // (16/12 : tests des décors)
  ouvrirBoites(n = 1) { save.boites = Math.max(save.boites, n); allerA('boutiqueMeta'); boite(n); }, cliquerBoites, allerA, // tests visuels (6/12)
  boutique3d: () => ({ active: boutique3dActive(), panne: boutique3dPanne, couche: vitrineCam.layers.mask, ...mouvement3d(), ouv: etatOuverture(), ouverture: ouverture && { etape: ouverture.etape, n: ouverture.lots.length } }), // tests (26/12)
  // Démarre directement une manche donnée (ex. 3 = premier duel) sans passer par l'atelier
  demarrerTest(manche = 3, preparer) { // preparer(partie) : niveaux et mêlée posés avant la création des toupies (outils/mesure-fluidite.mjs)
    nouvellePartie({ ...save.equipe }, { mode: 'normale', nivPieces: { ...save.niveauxPieces }, terrain: save.terrain, bureau: save.bureau || 'bois', skins: skinsPortes() });
    modeleLanceur(save.equipe);
    partie.manche = manche;
    for (const e of ECRANS) UI.montrer(e, false);
    UI.montrer('hud');
    mode = 'partie';
    preparer?.(partie);
    commencerManche();
  },
  reset() { save = reinitialiser(); location.reload(); } };

// ---------------------------------------------------------------- Défier un ami (temps réel)
let defi = null, conn = null;
function finirDefi() { const c = conn; conn = null; try { c?.close(); } catch { /* déjà fermé */ } try { defi?.fermer(); } catch { /* rien */ } defi = null; }
// 25/12 (Louis) : plus de pseudo à saisir entre amis : celui du compte, sinon « Joueur » + 4 chiffres gardés sur l'appareil.
// Ancien (champ libre, save.pseudo) : globalThis.__PSEUDO_LIBRE_AVANT = true.
const PSEUDO_LIBRE_AVANT = !!globalThis.__PSEUDO_LIBRE_AVANT;
const monNom = () => PSEUDO_LIBRE_AVANT ? (save.pseudo || 'Joueur') : (pseudoCompte() || pseudoAppareil());
function majNomDefi() {
  $('defiNomVal').textContent = monNom();
  $('defiCreerCompte').classList.toggle('cache', PSEUDO_LIBRE_AVANT || !!pseudoCompte() || !comptesActifs());
}
$('defiCreerCompte').onclick = () => ouvrirCompte();
majNomDefi();
const statut = t => { $('statutDefi').textContent = t; };
// Salon d'attente multijoueur (2 à 8 joueurs, multi.js) : on crée, les amis entrent le code, l'hôte lance quand il veut
const profilMoi = () => ({ pseudo: monNom(), equipe: { ...save.equipe }, nivPieces: { ...save.niveauxPieces }, terrain: save.terrain, bureau: save.bureau || 'bois', skins: skinsPortes(), animPV: animEquipee(save) });
function majSalon({ ouvert = true } = {}) {
  $('ami').classList.toggle('en-salon', ouvert);
  $('salonAmi').classList.toggle('cache', !ouvert);
  if (ouvert) queueMicrotask(majAmis); else { salonFerme(); majAmis(); } // 28/12 : « Inviter » à côté des amis
  if (!ouvert) return;
  $('salonCode').textContent = SALON.code;
  const L = SALON.joueurs, c = compo(), noms = nomsDistincts(L.map(j => j.profil?.pseudo || 'Joueur')); // 28/12 : deux « Joueur1234 » → « Joueur1234 (2) »
  const ligne = (ic, txt, att = false) => `<div class="salon-joueur ${att ? 'attente' : ''}">${ic} ${txt}</div>`;
  $('salonJoueurs').innerHTML = !L.length ? ligne('⏳', 'Connexion au salon…', true)
    : L.map((j, k) => ligne(j.id === 'h' ? '👑' : '👤', esc(noms[k]) + ` <span class="petit">${j.id === SALON.id ? '(toi)' : ''}${j.id === 'h' ? ' (hôte)' : ''}</span>`)).join('')
      + (L.length < MAX_JOUEURS ? ligne('⏳', SALON.hote ? 'En attente de joueurs… donne-leur le code' : 'D\'autres joueurs peuvent encore arriver', true) : '');
  // 24/12 (Louis) : le mot « bot » n'est plus affiché ; l'hôte règle toujours les places remplies (ancien : __BOTS_VISIBLES)
  const BV = !!globalThis.__BOTS_VISIBLES, plur = n => n > 1 ? 's' : '';
  $('salonCompo').innerHTML = !L.length ? '' : BV ? `<b>${c.humains}</b> joueur${plur(c.humains)} + <b>${c.bots}</b> bot${plur(c.bots)}${c.force ? ' <span class="petit">(1 bot pour que chacun ait un adversaire)</span>' : ''}`
    : `<b>${c.humains}</b> joueur${plur(c.humains)} · <b>${c.humains + c.bots}</b> toupies en piste${c.force ? ' <span class="petit">(1 place remplie pour que chacun ait un adversaire)</span>' : ''}`;
  const melee = SALON.mode === 'melee';
  document.querySelectorAll('[data-mode-salon]').forEach(b => { b.classList.toggle('on', b.dataset.modeSalon === SALON.mode); b.disabled = !SALON.hote; });
  $('salonModeTexte').textContent = melee ? '🌪️ Mêlée : à chaque combat, TOUS les joueurs lancent en même temps dans la même arène, chacun depuis sa part du bord' + (BV ? ', avec ou sans bots' : '') + '. La moitié qui tombe la première perd ses vies.'
    : '⚔️ Duels : à chaque combat, des duels 1 contre 1 tirés au sort' + (BV ? ' (avec des bots si vous le voulez).' : '.');
  if (melee && L.length && !BV) $('salonCompo').innerHTML = `<b>${c.humains}</b> joueur${plur(c.humains)} · <b>${c.humains + c.bots}</b> toupies dans la même arène`;
  else if (melee && L.length) $('salonCompo').innerHTML = `<b>${c.humains}</b> joueur${c.humains > 1 ? 's' : ''}${c.bots ? ` + <b>${c.bots}</b> bot${c.bots > 1 ? 's' : ''}` : ''} dans la même arène <span class="petit">(${c.bots ? 'avec' : 'sans'} bots)</span>`;
  $('salonBotsLigne').classList.toggle('cache', !SALON.hote);
  $('salonBotsTexte').innerHTML = !BV ? (melee ? 'Remplir l\'arène jusqu\'à 8 toupies' : 'Remplir les places libres jusqu\'à 8 <span class="petit">(sinon : 1 place remplie seulement si vous êtes en nombre impair)</span>')
    : melee ? 'Ajouter des bots jusqu\'à 8 dans l\'arène' : 'Compléter avec des bots jusqu\'à 8 <span class="petit">(sinon : 1 bot seulement si vous êtes en nombre impair)</span>';
  $('salonBots').checked = SALON.bots;
  $('lancerDefi').classList.toggle('cache', !SALON.hote);
  $('lancerDefi').disabled = L.length < 2;
  $('lancerDefi').textContent = L.length < 2 ? '▶ Lancer la partie (attends au moins 1 joueur)' : `▶ Lancer la partie (${c.humains + c.bots} toupies)`;
  if (!SALON.hote && L.length) statut('✅ Tu es dans le salon. En attente que l\'hôte lance la partie…');
}
const CHOIX_BUILD = {
  save: () => save,
  montrer() { allerA('choixBuild'); selectionAtelier('ensemble', null); placerVitrine(0); },
  equiper(i) { if (i === save.buildActif || !save.builds[i]) return; changerBuild(save, i); sauver(save); majVitrine(); atelier.rendre(); },
  envoyer: ok => choisirMonBuild({ ...profilMoi(), build: save.buildActif }, ok),
};
const rappelsSalon = st => ({
  statut: st, erreur: t => { st(t); majSalon({ ouvert: false }); },
  salon: () => majSalon(),
  choix: c => ouvrirChoix(c, CHOIX_BUILD), finChoix: () => { fermerChoix(); if (mode === 'atelier') allerA('menu'); }, // 31/12
  demarrer() {
    fermerChoix(partie.moi?.equipe && SALON.liste?.find(j => j.id === SALON.id)?.build); // le build parti est celui que l'hôte a reçu
    if (rechercheEnCours()) { annulerRecherche(); fermerTout(); } // 30/12 : l'hôte de mon salon lance la partie pendant que je cherche
    majSalon({ ouvert: false }); statut('');
    modeleLanceur(save.equipe);
    for (const e of ECRANS) UI.montrer(e, false);
    controlesActifs(false);
    mode = 'partie';
    UI.montrer('hud');
  },
  hoteParti(raison) {
    if (mode === 'partie') { UI.bandeau(raison === 'coupure' ? '🔌 Connexion perdue' : '🔌 L\'hôte a quitté la partie', '', 2500); setTimeout(retourAtelier, 2500); }
    else { majSalon({ ouvert: false }); statut('L\'hôte a fermé le salon.'); }
  },
  parti: nom => { if (mode === 'partie') UI.bandeau(globalThis.__BOTS_VISIBLES ? `🔌 ${nom} ne répond plus : un bot le remplace` : `🔌 ${nom} ne répond plus : sa toupie continue seule`, '', 2500); },
  revenu: nom => { if (mode === 'partie') UI.bandeau(`✅ ${nom} est de retour`, '', 2000); },
  // 26/12 : l'hôte ne répond plus et personne ne le remplace : on reste dans la partie et on réessaie
  // 26/12 (retour en partie) : page rechargée ou fermée, on est revenu dans la partie : boutique rouverte telle quelle (sinon multi.js
  // relance la manche) ; toupie éliminée pendant l'absence : on le dit et on rentre
  reprise({ bilan, elimine } = {}) {
    if (elimine) { UI.bandeau('💥 Ta toupie a été éliminée pendant ton absence', '', 3000); if (matchClasse()) finMaPartie(); setTimeout(retourAtelier, 3000); return; }
    UI.bandeau('↩️ Te revoilà dans la partie !', '', 2200); UI.majHud();
    if (bilan) UI.afficherBilan(bilan, () => { const int = toucherInterets(); if (int > 0) UI.bandeau(`🐷 +${int} 💰 d'intérêts`, '', 1400); commencerManche(); });
  },
  coupure: oui => { if (mode === 'partie') UI.bandeau(oui ? '🔌 Connexion perdue, on te reconnecte…' : '✅ Reconnecté', '', oui ? 2600 : 1800); },
  // Migration d'hôte (16/12) : l'hôte est parti, un autre joueur arbitre la partie
  nouvelHote: (nom, moi) => { if (mode === 'partie') UI.bandeau(moi ? '👑 L\'hôte est parti : tu arbitres la partie' : `👑 L'hôte est parti : ${nom} arbitre la partie`, '', 2500); },
});
partieEnCours().then(r => { if (r) entrerMatch(r); else proposerReprise(); }); // 24/12 : partie classée en cours (page rechargée, fermée…) : on la reprend
// 26/12 (retour en partie) : partie entre amis (ou normale trouvée) quittée par une page rechargée ou fermée : on propose d'y revenir
// (le classé revient tout seul : le serveur sait si le match continue)
function proposerReprise() {
  const R = globalThis.__SANS_RETOUR_PARTIE ? null : repriseSauvee(); if (!R) return;
  if (R.classe && !R.classe.normale) { oublierReprise(); return; } // classé : plus de partie au serveur
  const c = document.createElement('div'); c.id = 'carteReprise';
  c.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;background:#14324a;color:#fff;border:2px solid #f7b801;border-radius:14px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.5);display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;max-width:calc(100vw - 24px);font-weight:600;text-align:center';
  c.innerHTML = '<div style="flex-basis:100%">Ta partie est peut-être encore en cours.</div><button data-oui style="min-height:44px;padding:0 14px;border-radius:10px;border:0;background:#f7b801;color:#14324a;font-weight:800">↩️ Revenir dans la partie</button><button data-non style="min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #fff8;background:transparent;color:#fff">Laisser tomber</button>';
  document.body.appendChild(c);
  c.querySelector('[data-non]').onclick = () => { oublierReprise(); c.remove(); };
  c.querySelector('[data-oui]').onclick = () => {
    if (pendantRecherche(() => c.querySelector('[data-oui]').click())) return;
    c.remove(); activerAudio(); UI.bandeau('↩️ Retour dans la partie…', '', 2500);
    rejoindreSalon(R.code, profilMoi(), { ...rappelsSalon(statut), erreur: t => UI.bandeau(t, '', 3500) }, R.classe || null);
  };
}
$('quitterSalon').onclick = () => { essaiDefi++; fermerSalon(); majSalon({ ouvert: false }); statut(''); };
$('salonBots').onchange = e => choisirBots(e.target.checked);
document.querySelectorAll('[data-mode-salon]').forEach(b => { b.onclick = () => choisirMode(b.dataset.modeSalon); });
$('lancerDefi').onclick = () => pendantRecherche(() => lancerMulti()) || lancerMulti();
function brancher(c, hote) {
  conn = c;
  statut(hote ? 'En attente de ton ami…' : 'Connexion à ton ami…');
  const moi = { pseudo: monNom(), equipe: { ...save.equipe }, nivPieces: { ...save.niveauxPieces }, terrain: save.terrain, bureau: save.bureau || 'bois', skins: skinsPortes(), animPV: animEquipee(save) };
  let lance = false, ami = null;
  majSalon({ hote });
  // Salon (Louis, 29/11) : quand l'ami arrive, la partie NE démarre PAS toute seule : l'hôte la lance quand il veut
  const lancer = () => {
    if (lance || !ami) return;
    lance = true; majSalon({ ouvert: false });
    statut('C\'est parti ! La partie commence…');
    demarrerAmi({ hote, envoyer: d => { try { c.send(d); } catch { /* coupé */ } }, moi, ami });
      modeleLanceur(save.equipe);
      for (const e of ECRANS) UI.montrer(e, false);
      controlesActifs(false);
      mode = 'partie';
      UI.montrer('hud');
      setTimeout(() => commencerManche(), 600); // chacun ses cafards ; on se retrouve au duel
  };
  $('lancerDefi').onclick = () => {
    if (!hote || !ami || lance) return;
    const m = { type: 'lancer-partie' }; // envoyé 3 fois : un message perdu sur le relais ne doit pas bloquer l'ami
    c.send(m); setTimeout(() => { try { c.send(m); } catch { /* coupé */ } }, 400); setTimeout(() => { try { c.send(m); } catch { /* coupé */ } }, 1200);
    lancer();
  };
  // On écoute AVANT l'ouverture (sinon le « bonjour » de l'ami peut arriver avant qu'on écoute, et se perdre)
  c.on('data', m => {
    if (m.type === 'bonjour') {
      if (!m.reponse) c.send({ type: 'bonjour', joueur: moi, reponse: true }); // on répond : il a peut-être raté le nôtre
      if (lance) return;
      ami = m.joueur && typeof m.joueur === 'object' ? { ...m.joueur, pseudo: nomRecu(m.joueur.pseudo, '') } : {}; // nom non fiable : 20 caractères
      majSalon({ hote, ami });
      if (hote) statut(`✅ ${ami.pseudo || 'Ton ami'} est dans ton salon. Lance la partie quand tu veux.`);
      else statut(`✅ Tu es dans le salon de ${ami.pseudo || 'ton ami'}. En attente qu'il lance la partie…`);
    } else if (m.type === 'lancer-partie') { if (!hote) lancer(); }
    else if (lance) messageAmi(m);
  });
  c.on('close', () => {
    if (conn !== c) return;
    if (mode === 'partie') { UI.bandeau('🔌 Ton ami s\'est déconnecté', '', 2500); setTimeout(retourAtelier, 2500); }
    else { ami = null; if (hote) { majSalon({ hote }); statut('Ton ami a quitté le salon.'); } else { majSalon({ ouvert: false }); statut('Le salon a été fermé.'); } }
  });
  c.on('error', e => statut('Erreur de connexion : ' + (e?.type || e?.message || e)));
  // État de la connexion directe : on dit clairement si le réseau la bloque
  c.on('iceStateChanged', etat => {
    if (etat === 'checking') statut('Connexion directe en cours…');
    if (etat === 'failed') statut('La connexion directe a échoué : un des réseaux la bloque (souvent la 4G/5G ou un Wi-Fi d\'entreprise). Essayez tous les deux sur le même Wi-Fi, ou réessayez.');
    if (etat === 'disconnected' && mode !== 'partie') statut('Connexion perdue, nouvelle tentative…');
  });
  const direBonjour = () => c.send({ type: 'bonjour', joueur: moi });
  if (c.open) direBonjour(); else c.on('open', direBonjour);
}
// Chaque tentative (créer / rejoindre) a un numéro : les messages et erreurs d'une tentative abandonnée n'écrasent plus
// ceux de la nouvelle (retour des testeurs : « Rejoindre » après « Créer » affichait l'erreur de la création)
let essaiDefi = 0;
$('creerDefi').onclick = async () => {
  if (pendantRecherche(() => $('creerDefi').click())) return;
  if (!save.tutoFait) { statut('🎓 Termine d\'abord le tutoriel (bouton TUTORIEL du menu).'); return; }
  activerAudio(); finirDefi(); statut('Création du salon…');
  const n = ++essaiDefi, st = t => { if (n === essaiDefi) statut(t); };
  try {
    await creerSalon(profilMoi(), { ...rappelsSalon(st), code(code) {
      $('codeDefi').classList.remove('cache'); $('codeTexte').textContent = code;
      $('salonAmi').prepend($('codeDefi')); majSalon();
      statut('Salon ouvert : donne le code à tes amis (jusqu\'à 8 joueurs).');
      const lien = location.origin + location.pathname + '?ami=' + code;
      $('copierLien').textContent = navigator.share ? '📤 Envoyer le lien' : '📋 Copier le lien';
      $('copierLien').onclick = () => {
        // Sur téléphone : la feuille de partage (SMS, WhatsApp…) ; sinon, copie dans le presse-papiers
        if (navigator.share) navigator.share({ title: 'Toupie Royale', text: traduire('Viens jouer à Toupie Royale ! Code :') + ' ' + code, url: lien }) /* 23/12 : nom public */.catch(() => {});
        else navigator.clipboard?.writeText(lien).then(() => statut('Lien copié : ' + lien), () => statut(lien));
      };
    } });
  } catch (e) { st('Impossible de créer le salon : ' + e.message); }
};
async function rejoindre(code) {
  if (pendantRecherche(() => rejoindre(code))) return;
  if (!save.tutoFait) { statut('🎓 Termine d\'abord le tutoriel (bouton TUTORIEL du menu).'); return; }
  activerAudio(); finirDefi(); statut('Connexion au salon ' + code.trim().toUpperCase() + '…');
  const n = ++essaiDefi, st = t => { if (n === essaiDefi) statut(t); };
  try { await rejoindreSalon(code, profilMoi(), rappelsSalon(st)); majSalon(); }
  catch (e) { st('Impossible de rejoindre : ' + e.message); majSalon({ ouvert: false }); }
}
$('rejoindreDefi').onclick = () => { const c = $('codeAmi').value.trim(); if (c.length >= 4) rejoindre(c); else statut('Entre le code de ton ami.'); };
// 28/12 : amis par pseudo (src/amis.js). Accueil visible, hors partie et hors recherche : le seul endroit où le jeu demande des nouvelles
brancherAmis({
  accueil: () => mode !== 'partie' && ecranActuel === 'menu' && !$('menu').classList.contains('cache') && !suiviEnCours(),
  salon: () => ($('ami').classList.contains('en-salon') && SALON.code && SALON.joueurs.length ? { code: SALON.code, joueurs: SALON.joueurs.map(j => j.profil?.pseudo || 'Joueur'), max: MAX_JOUEURS } : null),
  aller: () => allerA('ami'), rejoindre,
});
// Lien reçu d'un ami : …/?ami=CODE
const codeLien = new URLSearchParams(location.search).get('ami');
if (codeLien) { allerA('ami'); $('codeAmi').value = codeLien.toUpperCase(); rejoindre(codeLien); }

// ---------------------------------------------------------------- Entraînement (mannequin immobile, vie infinie)
document.getElementById('entrainement').addEventListener('click', () => {
  if (pendantRecherche(() => document.getElementById('entrainement').click())) return;
  activerAudio();
  demarrerEntrainement({ ...save.equipe }, { ...save.niveauxPieces }, save.bureau || 'bois', skinsPortes());
  UI.aide(AIDE); // comment lancer (retour des testeurs : rien ne l'indiquait à l'entraînement)
  modeleLanceur(save.equipe);
  for (const e of ECRANS) UI.montrer(e, false);
  controlesActifs(false);
  mode = 'partie';
  UI.montrer('hud');
  UI.majHud();
});

// ---------------------------------------------------------------- Boutique 3D : on clique sur un paquet du comptoir
import { PRODUITS } from './magasin3d.js';
import { acheterProduit, MONNAIE } from './progression.js';
let glisse = null;
let appui3d = null; // 26/12 : boîte du comptoir 3D visée quand le doigt (ou la souris) s'est posé
renderer.domElement.addEventListener('pointerdown', e => {
  if (boutique3dActive() && !ouverture) { const p = ndc(e); pointer3d(p.x, p.y); appui3d = appuyer3d(); }
  if (!ouverture) return; cliquerBoites(); glisse = { x: e.clientX, y: e.clientY }; });
{ // gestes du magasin 3D : survol, appui (la boîte s'enfonce), relâché
  addEventListener('pointermove', e => { if (!boutique3dActive()) return; if (e.target === renderer.domElement) { const p = ndc(e); pointer3d(p.x, p.y); } else if (e.pointerType === 'mouse') pointer3d(9, 9); }, { passive: true });
  const carte3d = e => e.target.closest?.('[data-produit]')?.dataset.produit;
  addEventListener('pointerover', e => { const id = carte3d(e); if (id && e.pointerType === 'mouse' && boutique3dActive()) setTimeout(() => survoler3d(id), 0); });
  addEventListener('pointerdown', e => { const id = carte3d(e); if (id && boutique3dActive()) appuyer3d(id); }, { passive: true });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (boutique3dActive()) relacher3d(e.pointerType !== 'mouse'); }, { passive: true });
}
renderer.domElement.addEventListener('pointermove', e => { // pièces sorties : glisser pour les faire pivoter
  if (!ouverture || !glisse || ouverture.etape < 4) return;
  tournerPieces(e.clientX - glisse.x, e.clientY - glisse.y); glisse = { x: e.clientX, y: e.clientY };
});
addEventListener('pointerup', () => { glisse = null; });
const enBoutique = () => !document.getElementById('boutiqueMeta').classList.contains('cache') && mode === 'atelier';
const ndc = e => { const r = renderer.domElement.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }; };
renderer.domElement.addEventListener('pointermove', e => {
  if (!enBoutique()) return;
  renderer.domElement.style.cursor = boutique3dActive() && mouvement3d().survol ? 'pointer' : '';
});
renderer.domElement.addEventListener('click', e => {
  if (!enBoutique()) return;
  const id = boutique3dActive() ? appui3d : null; appui3d = null;
  if (id === 'marche') versCarteMarche(); else if (id) proposerAchat(id); // 27/12 : l'étal du marché noir mène à sa carte
});
brancherEtal(etatMarche); // 27/12 : l'étal 3D suit les pièces de src/marcheNoir.js
// Les mêmes paquets en boutons dans le panneau (plus simple au doigt et au clavier)
// 26/12 : carte du pass de combat (cachée sans ?achats=1 ; achat inactif ; activation d'essai en local seulement)
function majCartePass() {
  const c = document.getElementById('cartePass'); if (!c) return;
  c.classList.toggle('cache', !achatsVisibles()); if (!achatsVisibles()) return;
  const px = document.getElementById('passPrix'); if (px) px.textContent = prixLocal(PASS.prix, true);
  const etat = document.getElementById('passEtat'); etat.textContent = passActif() ? `✅ Actif : encore ${joursRestants()} j` : '';
  document.getElementById('passEssai')?.classList.toggle('cache', !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname));
  const b = document.getElementById('passAcheter'); // 26/12 : actif seulement quand le paiement est branché (src/paiement.js)
  if (b && paiementPret()) { b.disabled = false; b.textContent = 'Acheter'; }
}
document.getElementById('passAcheter')?.addEventListener('click', e => { // 26/12 : fenêtre « achat définitif » avant Stripe (src/paiement.js)
  const b = e.currentTarget; b.disabled = true;
  payer('pass', { nom: `Pass de combat (${PASS.jours} jours)`, prix: prixLocal(PASS.prix) }).then(parti => { if (!parti) b.disabled = false; })
    .catch(() => { b.disabled = false; alert('Paiement indisponible pour l\'instant. Réessaie plus tard.'); });
});
document.getElementById('passEssai')?.addEventListener('click', () => { if (activerPassEssai()) { majCartePass(); majMissions(); } });
majCartePass();
// 26/12 : liens des pages légales (encore à trous) montrés dans Paramètres seulement quand les achats se voient
for (const id of ['titreLiensLegaux', 'liensLegauxParametres']) document.getElementById(id)?.classList.toggle('cache', !achatsVisibles());
lireLivraisons(save, sauver).then(r => { if (r) { majCartePass(); majMissions(); atelier.rendre(); majMarche(); // rien tant que PAIEMENT_ACTIF = false
  if (r.recus?.length) UI.bandeau(`🕶️ Reçu du marché noir : ${r.recus.map(x => x.piece.nom).join(', ')}`, 'Ta pièce est dans ta collection', 3000); } }); // 27/12 : pièces payées reçues
demarrerMarche({ get save() { return save; } }); // 27/12 : marché noir (src/marcheNoir.js)
// 26/12 : prix en euros à côté du prix en écrous, et accès aux chances réelles (cachés sans ?achats=1 ou avec __SANS_LOTS_EUROS_26_12)
function majLotsEuros() {
  const v = lotsEurosVisibles();
  for (const el of document.querySelectorAll('[data-euros]')) { el.textContent = `ou ${prixLocal(PRODUITS[el.dataset.euros].euros)}`; el.classList.toggle('cache', !v || MES_CARTONS); } // 2/01 : les prix en euros ont leur rangée
  for (const el of document.querySelectorAll('[data-prix-euros]')) el.textContent = prixLocal(PRODUITS[el.dataset.prixEuros].euros, true);
  document.getElementById('cartonsEuros')?.classList.toggle('cache', !v);
  document.getElementById('voirChances')?.classList.toggle('cache', !v);
  if (!v) document.getElementById('chancesBoites')?.classList.add('cache');
}
document.getElementById('voirChances')?.addEventListener('click', () => { const d = document.getElementById('chancesBoites'); d.innerHTML = htmlChances(save); d.classList.toggle('cache'); });
majLotsEuros();
document.getElementById('produitsMeta').addEventListener('click', e => { const b = e.target.closest('[data-produit]'); if (b) proposerAchat(b.dataset.produit, MES_CARTONS ? 'ecrous' : ''); });
document.getElementById('produitsEuros')?.addEventListener('click', e => { const b = e.target.closest('[data-produit]'); if (b && lotsEurosVisibles()) proposerAchat(b.dataset.produit, 'euros'); });
// Confirmation d'achat (7/12) : fenêtre centrée sur un voile — prix, solde après achat, « Acheter et ouvrir » en grand,
// « Acheter et garder » en second, ✕ / Échap / clic à côté pour annuler, Entrée pour acheter et ouvrir
function fermerAchat() { $('achatVoile').classList.add('cache'); removeEventListener('keydown', toucheAchat); choisir3d(null); } // 26/12 : la boîte choisie retourne sur la chaîne
function toucheAchat(e) { if ($('achatVoile').offsetParent === null) return fermerAchat(); if (e.key === 'Escape') fermerAchat(); else if (e.key === 'Enter' && $('confirmerAchat') && !$('confirmerAchat').disabled) { e.preventDefault(); $('confirmerAchat').click(); } }
function proposerAchat(id, monnaie = '') { // monnaie (2/01) : 'ecrous' ou 'euros' depuis les cartes ; vide (comptoir 3D) : les deux
  activerAudio(); UI.son?.('choix', { volume: 0.6 });
  const p = PRODUITS[id], ok = save.ecrous >= p.prix, el = $('achatPaquet'), nb = n => n.toLocaleString('fr-FR'), M = MONNAIE.icone, enE = monnaie !== 'euros', enEuros = lotsEurosVisibles() && p.euros && monnaie !== 'ecrous';
  el.innerHTML = `<button class="fermer" id="annulerAchat" aria-label="Annuler">✕</button>
    <div class="ap-icone">${p.pieces > 1 ? '📦📦' : '📦'}</div><div class="grand">${p.nom}</div><div class="ap-contenu">${p.desc}</div>
    <div class="ap-lignes">${enE ? `<div><span>Prix</span><b>${nb(p.prix)} ${M}</b></div>` : ''}${enEuros ? `<div><span>${enE ? 'Ou en euros' : 'Prix'}</span><b>${prixLocal(p.euros, true)}</b></div>` : ''}
      ${!enE ? '' : ok ? `<div><span>Ton solde après l'achat</span><b>${nb(save.ecrous - p.prix)} ${M}</b></div>` : `<div class="manque"><span>Il te manque</span><b>${nb(p.prix - save.ecrous)} ${M}</b></div>`}</div>
    ${enE ? `<button class="btn large" id="confirmerAchat" ${ok ? '' : 'disabled'}>${ok ? `📦 Acheter et ouvrir` : 'Pas assez d\'écrous'}</button>` : ''}
    ${lotsEurosVisibles() && p.euros ? `${!enEuros ? '' : boitesInterditesIci() ? '<div class="petit pays-interdit" id="paysInterdit">🇧🇪 Les boîtes payantes ne sont pas vendues en Belgique (là-bas, une boîte au contenu tiré au hasard compte comme un jeu de hasard). Le pass de combat, lui, reste disponible.</div>' : `<button class="btn second large" id="payerEuros"${paiementPret() ? '' : ' disabled'}>💶 Payer ${prixLocal(p.euros)}${paiementPret() ? '' : ' : bientôt'}</button>`}${enEuros && enLocal() ? '<button class="lien-test" id="essaiEuros">🧪 Recevoir et ouvrir sans payer (essai local)</button>' : ''}<button class="lien-chances" id="chancesAchat">🎲 Masquer les chances réelles</button><div class="chances" id="chancesAchatDetail">${htmlChances(save)}</div>${LIENS_LEGAUX}` : ''}
    ${!enE ? '' : ok ? `<button class="btn second large" id="garderAchat">📥 Acheter et garder pour plus tard</button>
      <div class="petit">Gardées, ${p.pieces > 1 ? 'elles s\'ajoutent' : 'elle s\'ajoute'} à ton stock (${save.boites} en ce moment) : bouton 📦 Ouvrir de la boutique.</div>` : '<div class="petit">Gagne des écrous en jouant des parties.</div>'}`;
  $('achatVoile').classList.remove('cache');
  choisir3d(id); // 26/12 : la boîte choisie vient se montrer à côté de la fenêtre
  $('achatVoile').onclick = e => { if (e.target.id === 'achatVoile') fermerAchat(); };
  addEventListener('keydown', toucheAchat);
  $('annulerAchat').onclick = fermerAchat;
  // 26/12 : lots en euros (caché, sans paiement). Chances calculées depuis le code ; essai de l'ouverture en local seulement
  // 26/12 : chances réelles affichées d'office (avant de payer) ; le bouton les replie
  if ($('chancesAchat')) $('chancesAchat').onclick = () => { const d = $('chancesAchatDetail'), c = d.classList.toggle('cache'); $('chancesAchat').textContent = c ? '🎲 Voir les chances réelles' : '🎲 Masquer les chances réelles';
    if (!c) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; // 26/12 : la fenêtre défile pour montrer toute la liste
  if ($('payerEuros') && paiementPret()) $('payerEuros').onclick = () => { // 26/12 : le serveur fixe le prix ; le jeu n'envoie que le produit
    const b = $('payerEuros'); b.disabled = true; // 26/12 : fenêtre « achat définitif » avant Stripe (src/paiement.js)
    payer({ paquet: 'petite', carton: 'grosse' }[p.id], { nom: p.nom, prix: prixLocal(p.euros), chances: htmlChances(save) }).then(parti => { if (!parti) b.disabled = false; })
      .catch(e => { if (e?.code === 'pays_interdit') { b.outerHTML = '<div class="petit pays-interdit" id="paysInterdit">🇧🇪 Les boîtes payantes ne sont pas vendues en Belgique (là-bas, une boîte au contenu tiré au hasard compte comme un jeu de hasard). Le pass de combat, lui, reste disponible.</div>'; return; } b.disabled = false; alert('Paiement indisponible pour l\'instant. Réessaie plus tard.'); });
  };
  if ($('essaiEuros')) $('essaiEuros').onclick = () => { if (!enLocal()) return; save.boites += p.pieces; fermerAchat(); sauver(save); atelier.rendre(); boite(p.pieces); };
  // Acheter et GARDER (30/11) : les boîtes vont au stock, pour les ouvrir plus tard (toutes d'un coup si on veut)
  if ($('garderAchat')) $('garderAchat').onclick = () => {
    if (!acheterProduit(save, p)) return;
    fermerAchat(); sauver(save); atelier.rendre();
    UI.son?.('piece'); UI.bandeau(`📥 +${p.pieces} boîte${p.pieces > 1 ? 's' : ''} en stock`, `Tu en as ${save.boites} à ouvrir`, 1800);
  };
  if ($('confirmerAchat')) $('confirmerAchat').onclick = () => {
    if (!acheterProduit(save, p)) return;
    fermerAchat(); sauver(save); atelier.rendre();
    UI.son?.('piece');
    boite(p.pieces);
  };
  (ok && enE ? $('confirmerAchat') : $('annulerAchat')).focus({ preventScroll: true });
}

// Numéro de version affiché au menu (empreinte de main.js) : permet de vérifier qu'on a bien la dernière version en ligne
document.getElementById('versionJeu').textContent = 'Version ' + (new URL(import.meta.url).searchParams.get('v') || 'locale');
motApresMiseAJour(UI.bandeau); // 26/12 : « ✨ Jeu mis à jour » après une actualisation

// 29/12 : …/?essai=forte-argent : la partie d'essai se lance toute seule, dès que la scène est prête (src/essais.js)
if (essai) {
  save.tutoFait = save.tutoRecompense = true; save.mode = 'normale'; window.__missions = null;
  afficherPastille(); addEventListener('pointerdown', activerAudio, { once: true }); // le son n'est permis qu'après un toucher
  sceneInitialePrete.catch(() => {}).then(() => demarrer({ direct: true }));
}
