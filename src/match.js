// Le déroulement d'une partie : salon de 8 joueurs (toi + bots), étapes de 3 LANCERS contre les cafards + 1 duel,
// économie entre les manches, vies, éliminations, classement final.
// La toupie choisie avant la partie est VERROUILLÉE jusqu'à la fin : en partie, on n'achète que des niveaux.
import { PARTIE, CAFARDS, ECONOMIE, BOUTIQUE, RAIL_XMAX, railZ, tirerRarete, ARENE_R, angleRail, RAIL_ANGLE_BASE, EQUILIBRE_17_12, RAPPORT_COUP, GOBELINS_MINI } from './config.js';
import { terrainDuel } from './data/terrains.js';
import { PIECE } from './data/pieces.js';
import { compterJoueur } from './compteur.js'; // 26/12 : compteur anonyme (défi entre amis)
import { noterArgent as noterReleve, noterAchat } from './releve.js';
import { essai, preparerEssai, noterDuel, noterGain } from './essais.js'; // 29/12 : partie d'essai par lien // 28/12 : relevé anonyme des vraies parties
import { BOTS_VISIBLES, pseudosAdversaires } from './data/pseudos.js';
import { MULTI_PERMANENT, AMELIO, STAT_ACHATS, NOMS_BOTS, MANCHE_PRIORITE, paquet, paquetChance, tirerOffresPour, inflation } from './data/boutique.js';
import { statsToupie, pvDepart, interets as interetsDe, interetsManche, VALEURS_FIXES, gainGobelin } from './stats.js';
import { ajouterCafard, viderCafards, cafards, majCafards } from './bugs.js';
import { especesVague, compositionEtape, nouveauxTypes, TYPES, payer } from './data/cafards.js';
import { creerToupieJeu, viderToupies, retirerToupie, lancerToupie, majToupies, enJeu, toupies, choisirTerrain, modeDuel, relaisFx, critPouvoirFx, flammeFx, majFlammesFx, coupDePouce, poussee, majLamesDeployees, ouvertureLames, majCharge } from './physics.js';
import { planPouce, decisionPouce } from './decisionPouce.js';
import { eclairFx, jetToile, creerLaser, pulserLaser, casserLaser, majPouvoirsFx } from './pouvoirsFx.js';
import { poserToile, toiles, viderToilesToupies } from './bugs.js';
import { creerBot, jouerLancerBot, finMancheBot, lancerDuelBot, duelSimule } from './bots.js';
import { lanceur, activerLanceur, lancerAutomatiquement, BONUS_PARFAIT } from './launcher.js';
import { railAdverse, decorTerrain, appliquerBureau, majRail, compilerEnAvance } from './scene.js';
import { BUREAUX } from './data/bureaux.js';
import { langue } from './i18n.js';
import { popup, tache, viderTaches, etincelles, etincellesChoc, geler, ralentir, pieceVolante, gerbe } from './fx.js';
import { FAMILLES, EFFETS } from './skins.js';
import { secouer } from './scene.js';
import { son, sfx, baisserMusique } from './audio.js';
// 15/12 (Louis) : AUGMENTES, comme dans TFT : avant les duels 1, 2 et 3, choix d'1 augmente sur 3 (même rareté pour tous : scénario)
import { noterCafards, noterEconomie, noterRelanceGratuite } from './augmentes.js'; // 17/12 soir
import { offresAugmente, choisirAugmenteBot, prendreAugmente, modAug, plusAug, prixAug, apresAchat, relancesGratuites, infliger, argentDuel, sauverPhenix, finMancheAug, rangAugmente } from './augmentes.js';
import { tirerScenario, SCENARIO, AUGMENTES } from './data/augmentes.js';
import { creerLectureDuel, recevoirInstantane, lireInstantanes, echantillonToupie, duelFluide } from './lecture-duel.js';
import { modelesEquipePrets, PERF_SOLO_AVANT, DUEL_PRECHARGE_AVANT } from './topMesh.js';

export const partie = { active: false };
const noterArgent = (p, source, x) => { noterReleve(p, source, x); noterGain(p, x); };
// 25/12 (Louis : « dans le tutoriel, plein de choses ne marchent pas ») : le tutoriel montre le jeu tel qu'il est (caméra de suivi,
// socle, ralenti de chute, coup fatal, accélération) ; il ne garde que ce qui protège le débutant (pas de chrono, bots maladroits
// qui n'achètent rien, terrain neutre, rien de compté). Ancien tutoriel « sobre » : globalThis.__TUTO_SOBRE_AVANT = true
export const tutoSobre = () => !!partie.tuto && !!globalThis.__TUTO_SOBRE_AVANT;
const DUEL_RESEAU_AVANT = !!globalThis.__DUEL_RESEAU_AVANT;
let ui = {}; // rappels vers l'interface (posés par main.js)
export function brancherInterface(u) { ui = u; }

import { melanger } from './outils.js';

// ---------------------------------------------------------------- Début de partie
// Tout ce qui est choisi à l'atelier (pièces, niveaux de pièces, terrain) est gelé jusqu'à la fin de la partie
export function nouvellePartie(equipe, { pseudo = 'Toi', mode = 'normale', nivPieces = {}, terrain = 'aucun', tuto = false, bureau = 'bois', skins = [], scenario = null } = {}) {
  // 24/12 (Louis) : pseudos inventés et plausibles au lieu de la liste fixe (ancien : __BOTS_VISIBLES)
  const NB = essai && mode === 'normale' ? 1 + essai.adversaires : PARTIE.joueurs;
  const noms = BOTS_VISIBLES ? melanger([...NOMS_BOTS]) : pseudosAdversaires(NB, { exclus: [pseudo] });
  const nivEquipe = Object.fromEntries(Object.values(equipe).map(id => [id, nivPieces[id] || 1]));
  const pv0 = pvDepart(PARTIE.pv, equipe, nivEquipe);
  const joueurs = [{ nom: pseudo, bot: false, vies: pv0, pvMax: pv0, equipe: Object.freeze({ ...equipe }), nivPieces: Object.freeze(nivEquipe),
    terrain, bureau, skins, niveaux: {}, achats: {}, elimine: false, place: 0 }];
  partie.bannies = [];
  partie.tuto = tuto;
  for (let i = 1; i < NB; i++) joueurs.push((b => Object.assign(b, { bureau: BUREAUX[Math.floor(Math.random() * BUREAUX.length)].id, skins: Object.values(b.equipe || {}).filter(() => Math.random() < 0.03) } /* skins des bots : rares, comme pour le joueur */))(creerBot(noms[i])));
  if (tuto) for (const j of joueurs) if (j.bot) j.habilete = 0.15; // tutoriel : bots maladroits
  // 25/12 : terrain neutre dans le tutoriel (avant, 35 % des bots y venaient avec un terrain : rebond, colle ou cuve changeaient le duel
  // sans que rien ne l'explique) ; leurs bureaux restent variés
  if (tuto && !globalThis.__TUTO_SOBRE_AVANT) for (const j of joueurs) if (j.bot) { j.terrain = 'aucun'; j.argent = PARTIE.argentSansTerrain; }
  const avecTerrain = terrain && terrain !== 'aucun';
  Object.assign(partie, {
    active: true, mode, joueurs, moi: joueurs[0], manche: 0, releve: null, lancerCafards: 0, ami: null, multi: null, melee: null, entrainement: null, numero: null, // numero : partie trouvée (30/12), le même chez tous
    argent: avecTerrain ? PARTIE.argentAvecTerrain : PARTIE.argentSansTerrain, resteInterets: 0,
    phase: 'attente', type: null, lancers: 0, tues: 0,
    adversaire: null, mesToupies: [], sesToupies: [], attenteRelance: 0, resultat: null, chrono: 0, gainsManche: 0,
    pouvoirTuto: null, bourseTuto: false, /* 25/12 : pouvoir offert dans la boutique du tutoriel (tirerOffres) */ combo: 0, dernierKill: -9, renfortT: 0, tempsJeu: 0, contacts: 0, forts: { coup: 0, duel: 0, combo: 0 }, // forts : moments forts de la partie (récap de fin, 4/12)
    // augmentes : scénario de raretés (le même pour tous ; en multijoueur, tiré par l'hôte), proposition en cours
    nbDuels: 0, /* 15/12 : remis à 0 à chaque partie (avant, il continuait d'une partie à l'autre) */ scenarioAug: tuto ? (globalThis.__TUTO_SOBRE_AVANT ? null : SCENARIO_TUTO) : scenario ? SCENARIO(scenario) : tirerScenario(), offreAug: null,
  });
  if (essai && mode === 'normale') { partie.argentBase = PARTIE.argentSansTerrain; preparerEssai(partie, pvDepart, PARTIE.pv); } else partie.essai = null;
  for (const j of joueurs) { j.aug = { ids: [], etat: {} }; j.tuesTotal = 0; j.victoires = 0; j.serie = 0; }
  return partie;
}

// Découpe d'une manche : étape, rang dans l'étape, nombre de manches de l'étape (3 lancers + duel, puis 2 + duel
// à partir de PARTIE.etapeCourte)
const lancersEtape = e => (e >= PARTIE.etapeCourte ? 2 : 3);
export function decoupe(m = partie.manche) {
  let e = 1, debut = 0;
  while (m >= debut + lancersEtape(e) + 1) { debut += lancersEtape(e) + 1; e++; }
  return { etape: e, rang: m - debut, n: lancersEtape(e) + 1, lancers: lancersEtape(e), debut };
}
export const etape = () => decoupe().etape;
export const typeManche = (m = partie.manche) => { if (partie.entrainement) return 'cafards'; const d = decoupe(m); return d.rang === d.n - 1 ? 'duel' : 'cafards'; };
// Numéro du lancer dans l'étape (1 à 3) pour une manche de cafards
export const lancerDansEtape = (m = partie.manche) => decoupe(m).rang + 1;
export const lancersDansEtape = (m = partie.manche) => decoupe(m).lancers;
export const vivants = () => partie.joueurs.filter(j => !j.elimine);
export const mesStats = () => statsToupie(partie.moi.equipe, partie.moi.niveaux, partie.moi.nivPieces);
const niv = id => partie.moi.niveaux[id] || 0;
const ach = id => partie.moi.achats?.[id] || 0; // nombre d'achats (prix et plafond)
// 9/12 : Nid au demi-cafard : la moitié de cafard en plus (ou en moins) arrive un lancer sur deux
export const capacite = () => { const n = mesStats().nid, e = Math.trunc(n), demi = n - e ? (partie.lancerCafards % 2 === 0 ? Math.sign(n) : 0) : 0; return Math.max(GOBELINS_MINI, CAFARDS.capacite + e + demi); }; // 15/12 (audit) : au moins 1 cafard (Nid ≥ −9), plus le minimum de 4 oublié
const chanceDore = () => mesStats().chanceDore;
// Adversaire du prochain duel : jamais deux fois de suite le même (s'il y a le choix)
function choisirAdversaire() {
  const bots = vivants().filter(j => j.bot);
  const autres = bots.filter(b => b !== partie.dernierAdversaire);
  return melanger(autres.length ? autres : bots)[0];
}

// ---------------------------------------------------------------- Points de vie en % (30/11)
// Rotation qui reste au camp gagnant : SOMME des toupies encore debout (Multi-lancer : les % s'additionnent)
// % AFFICHÉ (jauge au-dessus de la toupie, fx.js) : mesuré depuis le seuil de chute, pas depuis zéro (bug du 30/11 : 3 % affichés, 24 PV perdus)
// (30/11, Louis) en POINTS de % : tombe à 24 %, en a 30 % → 6 % affichés → 6 PV
// Arrondi au % entier : la somme des % affichés (une barre par toupie) = le total affiché = les PV retirés
// 5/12 (Louis : la barre montrait 56 %, la fin annonçait 42 %) : MÊME mesure que la barre du duel = part de la vie restante
// entre le seuil de chute (0 %) et la vitesse de départ (100 %)
export const restePct = x => { const sc = x.s?.seuilChute ?? 0; return Math.round(100 * Math.max(0, Math.min(1, (x.rotation / x.rotationMax - sc) / (1 - sc)))) / 100; };
// 5/12 (Louis : X % de vie = X PV) : plusieurs toupies → MOYENNE de leurs % (exactement la barre du duel)
// 20/12 (Louis : « le total des PV des toupies est divisé par la racine du nombre de toupies ») : SOMME des % des toupies debout ÷ √(toupies lancées)
// (60 % + 50 % → 110 ÷ √2 = 78 PV ; peut dépasser 100 %). Moyenne du 5/12 : globalThis.__PV_MOYENNE = true
export const diviseurCamp = n => globalThis.__PV_MOYENNE ? n : Math.sqrt(n);
export const resteCamp = l => l.length ? l.reduce((a, x) => a + (enJeu(x) ? restePct(x) : 0), 0) / diviseurCamp(l.length) : 0; // 5/12 (Louis : X % = X PV) : MOYENNE des toupies, exactement la barre du duel (une toupie tombée compte 0 %)
// PV = % restant au gagnant, AU MOINS PARTIE.degatsMin (7/12, Louis : minimum remis, il avait été retiré le 3/12), puis × multDegats
// (donc au moins 10 PV dès l'étape 6) ; reste = null → ÉGALITÉ : PARTIE.degatsMin PV chacun
export const degatsPV = (reste, e) => (reste == null ? PARTIE.degatsMin : Math.round(Math.max(PARTIE.degatsMin, 100 * reste) * PARTIE.multDegats(e)));
// Duel simulé (bots entre eux) : rotation restante au gagnant, d'après les duels mesurés (≈ 20 à 70 %)
export const resteSimule = () => 0.02 + Math.random() * 0.08; // duels entre bots (non joués) : vie restante du gagnant comme en simulation (~6 % en moyenne)

// ---------------------------------------------------------------- Manches
export function commencerManche({ differee = false } = {}) {
  partie.mancheAffichee = null;
  partie.type = typeManche();
  window.__fil?.(`manche ${partie.manche} (${partie.type})`);
  if (partie.entrainement) return mancheEntrainement();
  // Défi entre amis : chacun joue ses cafards de son côté ; au duel, on s'attend (les deux doivent être prêts)
  // Partie multijoueur (multi.js) : avant chaque duel, on attend que tous les joueurs soient prêts ; l'hôte forme les paires
  if (partie.multi && partie.type === 'duel' && !partie.multi.go) return attendreDuelMulti();
  // Multijoueur (2/12) : chaque lancer contre les cafards attend que TOUS les joueurs en vie aient fini leur boutique
  if (partie.multi && partie.type === 'cafards' && !partie.moi.elimine && partie.multi.synchro < partie.manche) {
    partie.phase = 'attente'; lanceur.actif = false; plateauVide();
    ui.minuteur?.('⏳ En attente des autres joueurs…', false);
    partie.multi.pretCafards(partie.manche); return;
  }
  if (partie.ami && partie.type === 'duel' && !partie.ami.go) return attendreDuelAmi();
  if (partie.ami) partie.ami.go = false;
  Object.assign(partie, { annonceMortSubite: false, gainsManche: 0, resultat: null, chrono: 0, combo: 0, renfortT: 0, tues: 0, contacts: 0, attenteRelance: 0,
    tempsLancer: 0, depuisLancer: 0, acceleration: 1, horloge: null, lanceEnvoye: false,
    monLancer: null, sonLancer: null, lachees: false, premiereChute: null, chuteVue: null, coupFatalVu: false, pouceEnvoye: false, pouceBots: [] });
  if (partie.ami) {
    const A = partie.ami;
    A.fantomes.clear();
    if (partie.type === 'duel' && !A.hote) {
      const precedentes = partie.multi ? (partie.multi.lecturesDuels ||= new Map()) : null;
      const pair = A.joueur.id;
      if (!DUEL_RESEAU_AVANT || !A.lecture) {
        A.lecture = creerLectureDuel(A.multi ? 100 : 50, DUEL_RESEAU_AVANT, precedentes?.get(pair) || A.lecture, performance.now());
        if (!DUEL_RESEAU_AVANT) precedentes?.set(pair, A.lecture);
      }
      if (DUEL_RESEAU_AVANT) A.lecture.dernier = null;
      A.verdictVu = false; A.finAuto = 0;
    }
  }
  if (!(partie.melee && partie.type === 'duel')) { angleRail(RAIL_ANGLE_BASE); majRail(RAIL_ANGLE_BASE); } // le rail normal (hors Mêlée)
  // Le plateau : on retire les toupies ; les cafards survivants restent d'un lancer à l'autre dans une même étape
  const nouvelleEtape = decoupe().rang === 0;
  viderToupies(); partie.mesToupies = []; partie.sesToupies = [];
  partie.reserve = null; partie.imagesAvantChauffe = 0;
  let bruitRenfort = false;
  if (partie.type === 'cafards') {
    if (nouvelleEtape) { viderCafards(); viderTaches(); }
    choisirTerrain(null); decorTerrain(null); modeDuel(false);
    appliquerBureau(partie.moi.bureau); // contre les cafards : toujours chez soi
    railAdverse.visible = false;
    partie.adversaire = null; partie.terrainDuel = null;
    partie.lancerCafards++;
    partie.vieBase = CAFARDS.vieCafard(partie.lancerCafards, etape());
    // Le bureau est rempli jusqu'à sa capacité (10 + Nid)
    const presents = cafards.filter(c => !c.mort).length;
    const manque = Math.max(0, capacite() - presents);
    especesVague(manque, etape()).forEach((type, i) => ajouterCafard({ vieBase: partie.vieBase, type, dore: Math.random() < chanceDore(), delai: i * 0.05 }));
    partie.renfort = manque;
    partie.evolution = nouvelleEtape && etape() > 1 ? nouveauxTypes(etape()) : null;
    if (manque) {
      if (differee) bruitRenfort = true;
      else son('chute', { volume: 0.4 });
    }
  } else if (partie.melee) {
    return debutMelee(); // Mêlée : tous les joueurs dans la même arène
  } else {
    viderCafards(); viderTaches();
    partie.adversaire = partie.ami ? partie.ami.joueur : partie.prochainAdversaire && !partie.prochainAdversaire.elimine ? partie.prochainAdversaire : choisirAdversaire();
    partie.dernierAdversaire = partie.adversaire;
    partie.prochainAdversaire = null;
    partie.terrainDuel = terrainDuel(partie.moi, partie.adversaire);
    // Comme dans TFT : au hasard, on joue chez soi ou chez l'adversaire (on voit le bureau de l'hôte).
    // Contre un ami, les deux jeux tirent la même chose : un duel sur deux chez l'hôte de la connexion.
    partie.nbDuels = (partie.nbDuels || 0) + 1;
    partie.chezMoi = partie.ami ? (partie.nbDuels % 2 === 1) === !!partie.ami.hote : Math.random() < 0.5;
    appliquerBureau(partie.chezMoi ? partie.moi.bureau : partie.adversaire.bureau || 'bois');
    choisirTerrain(partie.terrainDuel.terrain);
    decorTerrain(partie.terrainDuel.terrain, true);
    modeDuel(true);
    railAdverse.visible = true;
    prechargerDuel();
    partie.botLance = false;
    partie.botLanceDans = partie.ami ? 0 : 1 + Math.random() * 4; // le bot choisit son lancer pendant tes 7 s
  }
  partie.lancers = 1; // un seul lancer par manche
  lanceur.zoneParfait = mesStats().parfait;
  const go = () => {
    if (bruitRenfort) son('chute', { volume: 0.4 });
    partie.phase = 'jeu'; activerLanceur(partie.type === 'duel' || partie.lancerCafards === 1); partie.horloge = null; ui.manche?.();
  };
  if (differee) { partie.phase = 'preparation'; lanceur.actif = false; return go; }
  // Duel (hors mêlée ; aussi dans le tutoriel depuis le 5/12) : présentation « VS » (chacun appuie sur PRÊT, 6 s max) avant de lancer (3/12, Louis) ; le minuteur ne tourne pas pendant
  if (partie.type === 'duel' && !partie.melee && partie.adversaire && ui.presentation && !window.__tc2?.sansPresentation) {
    partie.phase = 'presentation'; lanceur.actif = false;
    // Duel contre un humain : chacun prévient l'autre quand il est prêt (envoi triple, comme les autres messages importants)
    const A = partie.ami, n = partie.vsN = (partie.vsN || 0) + 1;
    const reseau = A && !partie.adversaire.bot ? {
      envoyerPret: () => { const m = { type: 'vs-pret', n }; A.envoyer(m); setTimeout(() => partie.ami === A && A.envoyer(m), 400); setTimeout(() => partie.ami === A && A.envoyer(m), 1200); },
      surPretAdv: cb => { A.surVsPret = k => (k === n || A.multi) && cb(); if (A.vsPret === n || (A.multi && A.vsPret)) cb(); },
    } : null;
    ui.presentation(partie.moi, partie.adversaire, go, reseau);
  } else go();
}

// 5/12 (Louis : du lag au début des duels) : les toupies du duel sont créées AVANT le lancer, pendant l'écran VS, et dessinées
// sous le plateau (invisibles) : géométries, textures et shaders sont envoyés à la carte graphique avant que le combat parte.
// 27/12 : elles restent cachées le temps que leurs shaders se compilent en arrière-plan (avant : compilés d'un coup à la
// première image, qui se figeait), puis sont dessinées sous le plateau comme avant. Aussi pour la Mêlée (camp = id du joueur).
function prechargerDuel(camps = [[partie.moi, 'joueur'], [partie.adversaire, 'adverse']]) {
  partie.reserve = {};
  const toutes = [];
  for (const [j, camp] of camps) {
    if (!j) continue;
    const n = statsToupie(j.equipe, j.niveaux, j.nivPieces).toupies;
    partie.reserve[camp] = Array.from({ length: n }, () => {
      const t = creerToupieJeu(j.equipe, j.niveaux, camp, j.nivPieces, { duel: true, skins: j.skins || [] });
      t.mesh.racine.visible = DUEL_PRECHARGE_AVANT; t.mesh.racine.position.set(0, -0.25, 0); // sous le bureau : dessinée mais cachée
      toutes.push(t);
      return t;
    });
  }
  if (DUEL_PRECHARGE_AVANT) return;
  const reserve = partie.reserve;
  compilerEnAvance(toutes.map(t => t.mesh.racine)).then(() => {
    if (partie.reserve !== reserve) return;
    for (const t of toutes) if (!t.lancee && t.mesh.racine.position.y < 0) t.mesh.racine.visible = true; // géométries et textures envoyées avant le lâcher
  });
}

// On réutilise au premier lancer les vrais maillages dessinés une fois sous le plateau.
// Les premières images de l'arène passent avant cette préparation.
export function prechaufferSolo(pendantRecherche = false) {
  if (PERF_SOLO_AVANT || !partie.active || partie.phase !== (pendantRecherche ? 'preparation' : 'jeu') || partie.type !== 'cafards'
    || partie.ami || partie.multi || partie.entrainement || partie.reserve || partie.lancers !== 1
    || !modelesEquipePrets(partie.moi.equipe) || (!pendantRecherche && ++partie.imagesAvantChauffe < 4)) return null;
  const j = partie.moi;
  const n = statsToupie(j.equipe, j.niveaux, j.nivPieces).toupies;
  const joueur = Array.from({ length: n }, () => {
    const t = creerToupieJeu(j.equipe, j.niveaux, 'joueur', j.nivPieces, { skins: j.skins || [] });
    t.mesh.racine.position.y = -0.25;
    t.mesh.racine.visible = true;
    return t;
  });
  partie.reserve = { joueur };
  return joueur;
}

// Lance les N toupies d'un joueur (Multi-lancer : en éventail, chacune plus faible)
function lancerGroupe(joueur, camp, x, z, dx, dz, puiss) {
  const n = statsToupie(joueur.equipe, joueur.niveaux, joueur.nivPieces).toupies, liste = [];
  const a0 = Math.atan2(dz, dx);
  const reserve = partie.reserve?.[camp] || [];
  for (let i = 0; i < n; i++) {
    let t = reserve.shift();
    if (!t || !t.mesh.racine.parent || t.lancee) t = creerToupieJeu(joueur.equipe, joueur.niveaux, camp, joueur.nivPieces, { duel: partie.type === 'duel', skins: joueur.skins || [] });
    t.mesh.racine.visible = true; // 27/12 : une toupie de la réserve peut être encore cachée (shaders en cours de compilation)
    const a = a0 + (i - (n - 1) / 2) * 0.22;
    lancerToupie(t, x + (i - (n - 1) / 2) * 0.03, z, Math.cos(a), Math.sin(a), puiss);
    t.s.multCafards = modAug(joueur, 'cafards'); // augmentes Insecticide… (cafards seulement)
    t.s.plusCafards = plusAug(joueur, 'cafards'); // 27/12 : la même chose en dégâts fixes par coup (valeurs fixes)
    t.s.noterCafards = x => noterCafards(joueur, x); // 17/12 soir : ce que les augmentes ont apporté (socle)
    liste.push(t);
  }
  return liste;
}

// Appelé par le lanceur
export function lancer({ x, z, dx, dz, puissance: puiss, parfait }) {
  if (partie.phase !== 'jeu' || partie.lancers <= 0 || partie.mesToupies.some(enJeu) || partie.monLancer) return;
  partie.lancers--; lanceur.actif = false;
  sfx.lancer(puiss); sfx.ame(PIECE[partie.moi?.equipe?.ame]?.forme); // 16/12 : la signature sonore de l'âme
  if (parfait) { popup('PARFAIT !', x, z - 0.06, 'parfait'); sfx.parfait(); if (!partie.entrainement && !partie.tuto) window.__missions?.('parfait'); }
  ui.lance?.();
  const l = { x, z, dx, dz, puiss: Math.min(BONUS_PARFAIT, puiss) };
  if (partie.type === 'duel') {
    // Duel : le lancer est GARDÉ EN MÉMOIRE (angle, puissance) ; les deux toupies partent ensemble quand l'adversaire a lancé
    partie.monLancer = l;
    if (partie.melee) { lancerMelee(l); ui.hud?.(); return; }
    if (partie.ami && !partie.ami.hote) partie.ami.envoyer({ type: 'lancer', ...l }); // invité : c'est l'hôte qui lâche les toupies
    else tenterLacher();
    ui.hud?.();
    return;
  }
  partie.mesToupies = lancerGroupe(partie.moi, 'joueur', x, z, dx, dz, l.puiss);
  partie.pouceEnvoye = false;
  ui.hud?.();
}

// Les deux lancers sont prêts : les deux toupies partent en même temps
function tenterLacher() {
  if (partie.lachees || !partie.monLancer || !partie.sonLancer || partie.phase !== 'jeu') return;
  partie.lachees = true;
  const m = partie.monLancer, s = partie.sonLancer;
  partie.mesToupies = lancerGroupe(partie.moi, 'joueur', m.x, m.z, m.dx, m.dz, m.puiss);
  partie.sesToupies = lancerGroupe(partie.adversaire, 'adverse', s.x, s.z, s.dx, s.dz, s.puiss);
  partie.botLance = true;
  if (!partie.ami) prevoirPouceBot(partie.adversaire, partie.sesToupies, () => partie.mesToupies);
  sfx.lancer(Math.max(m.puiss, s.puiss));
  ui.minuteur?.('', false);
}
// Lancer par défaut de l'adversaire (en haut, tout droit) si son lancer n'arrive jamais
const lancerParDefaut = () => ({ x: 0, z: railZ(0, true) * 0.92, dx: 0, dz: 1, puiss: 0.55 });

function lancerBot() {
  const adv = partie.adversaire;
  const x = (Math.random() * 2 - 1) * RAIL_XMAX * 0.8;
  const z = railZ(x, true) * 0.92; // sur l'arc du haut, un peu vers l'intérieur
  const { tx, tz, puiss } = lancerDuelBot(adv, null); // il ne voit pas ton lancer : il vise le centre, avec son habileté
  partie.sonLancer = { x, z, dx: tx - x, dz: tz - z, puiss };
  tenterLacher();
}

// Le combo multiplie la prime. 21/12 (Louis : « Oui, rends-le linéaire ») : multiplicateur = x, LINÉAIRE et sans plafond (chaque cafard
// de la chaîne ajoute toujours autant). Ancien (au-delà de ×2, de moins en moins, en logarithme) : globalThis.__COMBO_LOG = true
export const multCombo = x => globalThis.__COMBO_LOG ? (x <= 2 ? x : 2 * (1 + Math.log(x / 2))) : x;
const rappels = {
  tue(c, t, crit, source, degats) {
    montrerDegatsGobelin(c, t, degats, crit);
    if (t.camp !== 'joueur' || partie.type !== 'cafards') return;
    // Combo : plusieurs cafards à la suite rapportent de plus en plus
    const st = mesStats(), fenetre = st.comboFenetre, bonusCombo = st.comboBonus;
    partie.combo = partie.tempsJeu - partie.dernierKill < fenetre ? partie.combo + 1 : 1;
    if (partie.forts && partie.combo > partie.forts.combo) partie.forts.combo = partie.combo;
    partie.dernierKill = partie.tempsJeu;
    // Doré et Combo s'AJOUTENT (Louis 29/11 : multipliés, ils faisaient exploser l'argent) : doré +80 %, combo +X %, total +80 % + X %
    const bonusDore = c.dore ? CAFARDS.multDore - 1 : 0, bonusChaine = multCombo(1 + bonusCombo * (partie.combo - 1)) - 1;
    // 17/12 (Louis : « bonus additifs, linéaires par rapport à la base ») : Prime, doré et Combo S'ADDITIONNENT (avant : Prime × (1 + doré + combo))
    // 17/12 soir (Louis) : « cafard × prime × doré × combo » : tout se MULTIPLIE (l'addition du 17/12 matin : globalThis.__ARGENT_ADDITIF = true)
    // 27/12 (Louis : valeurs fixes) : base du gobelin + 💰 fixes de Prime, doré et Combo (stats.js, gainGobelin) ; ancien : __MULTIPLICATIONS_27_12
    const brut = VALEURS_FIXES() ? gainGobelin(CAFARDS.prime * CAFARDS.primeEtape(etape()) * (c.t?.prime || 1), st, c.dore, partie.combo)
      : EQUILIBRE_17_12 && !globalThis.__ARGENT_ADDITIF ? CAFARDS.prime * CAFARDS.primeEtape(etape()) * (c.t?.prime || 1) * st.prime * (1 + bonusDore) * (1 + bonusChaine)
      : EQUILIBRE_17_12 ? CAFARDS.prime * CAFARDS.primeEtape(etape()) * (c.t?.prime || 1) * (st.prime + bonusDore + bonusChaine)
      : CAFARDS.prime * CAFARDS.primeEtape(etape()) * (c.t?.prime || 1) * st.prime * (1 + bonusDore + bonusChaine);
    // On garde les centimes : une Prime ×1,2 finit vraiment par rapporter plus
    const [gain, reste] = payer(partie.reste || 0, brut, c.t?.prime || 1); partie.reste = reste;
    partie.argent += gain; partie.gainsManche += gain; partie.tues++; noterArgent(partie, 'cafards', gain);
    if (c.dore && !partie.tuto) window.__missions?.('dores');
    if (gain > 0 && !partie.tuto) window.__missions?.('or', gain);
    if (gain > 0) pieceVolante(c.x, c.z, gain > 3 ? 3 : 1);
    tache(c.x, c.z, c.r * 1.3, c.dore ? 0x8a6a10 : 0x3a2a12);
    etincelles(c.x, c.z, c.dore ? 14 : 7, c.dore ? 0xffd700 : 0xc9a46a, 0.6);
    gerbe(c.x, c.z, t.effet, 5); // skin mythique : gerbe aux couleurs de la famille
    if (t.effet) sfx.skin(t.effet.famille, 0.3);
    secouer(c.dore ? 0.012 : 0.005);
    if (crit || c.t.vie >= 2) geler(35);
    popup((crit ? '💥 ' : '') + (gain ? '+' + gain + ' 💰' : '+' + brut.toFixed(1)) + (partie.combo > 2 ? ` · combo ×${partie.combo}` : ''), c.x, c.z, c.dore ? 'dore' : crit ? 'crit' : 'argent');
    son(c.dore ? 'piece' : c.t.vie >= 2 ? 'gros' : 'ecrase', { volume: 0.7, hauteur: 1 + Math.min(0.5, partie.combo * 0.04), pan: c.x / ARENE_R });
    ui.hud?.();
  },
  touche(c, t, degats, crit, source) {
    const E = partie.entrainement;
    if (E) { // entraînement : chaque coup affiche ses dégâts
      E.lancer += degats; E.coups++; E.meilleur = Math.max(E.meilleur, degats);
      popup(`${crit ? '💥 ' : ''}${degats.toFixed(1)}`, c.x, c.z, crit ? 'crit' : 'argent');
      sfx.choc(Math.min(1, degats / (4 * RAPPORT_COUP)), c.x / ARENE_R, partie.mesToupies[0]?.equipe?.couronne, 'cafard'); ui.entrainement?.(E);
      return;
    }
    if (!montrerDegatsGobelin(c, t, degats, crit) && crit && (source !== 'feu' || critFeuAffiche(c))) popup('💥 CRITIQUE', c.x, c.z, 'crit'); son('toc', { volume: 0.35, hauteur: 1.3 }); // 28/12 : feu, au plus un 💥 par gobelin toutes les 0,6 s
  },
  eclair() { son('critique', { volume: 0.35, hauteur: 1.6 }); },
  choc(a, b, perte, bloque, crit, contact) {
    const pct = (100 * perte) / b.rotationMax;
    if (b.camp !== 'joueur' || bloque) {
      partie.contacts++;
      // Impact : étincelles, arrêt sur image et secousse proportionnels à la force du choc
      const p = contact || { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
      // 5/12 (lag en duel) : nombre de particules plafonné, arrêt sur image réservé aux gros coups
      if (globalThis.__ETINCELLES_AVANT) etincelles(p.x, p.z, Math.min(22, 8 + Math.round(pct)), crit ? 0xfff27a : 0xffc46a, 0.8 + Math.min(pct, 30) / 10);
      gerbe(p.x, p.z, a.effet, Math.min(12, 6 + Math.round(pct / 2))); // skin de l'attaquant
      if (a.effet) sfx.skin(a.effet.famille, Math.min(1, 0.3 + pct / 15));
      if (pct >= 8 || crit) geler(Math.min(70, 20 + pct * 3));
      secouer(Math.min(0.02, 0.004 + pct * 0.0015));
      sfx.choc(Math.min(1, pct / 10), p.x / ARENE_R, a.equipe?.couronne, b.equipe?.couronne); // 16/12 : chaque couronne sonne selon SA matière (métal, bois, verre, or…)
      if (pct > 5) son('critique', { volume: 0.3, hauteur: 0.7, pan: p.x / ARENE_R });
    }
    // 26/12 (Louis : « petites étincelles ») : chaque contact, donné OU reçu, jaillit au point de contact (ni secousse ni arrêt sur image en plus)
    if (!globalThis.__ETINCELLES_AVANT) { const p = contact || { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; etincellesChoc(p.x, p.z, b.x - a.x, b.z - a.z, pct, bloque ? 'bouclier' : crit ? 'crit' : 'normal'); }
    if (partie.forts && a.camp === 'joueur' && !bloque && pct > partie.forts.coup) partie.forts.coup = pct;
    popup(bloque ? '🛡️ Bloqué' : `${crit ? '💥 ' : ''}−${Math.max(1, Math.round(pct))} %`, b.x, b.z, b.camp === 'joueur' ? 'degat-moi' : 'degat');
    if (partie.ami) { const p = contact || { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; partie.ami.envoyer({ type: 'choc', x: p.x, z: p.z, bx: b.x, bz: b.z, pct, crit, bloque, cible: b.camp }); }
  },
  mur() { son('toc', { volume: 0.25, hauteur: 0.6 }); },
  chute() { son('chute', { volume: 0.6 }); },
  // 14/12 (Louis : « le dernier contact qui l'a fait perdre, au ralenti ») : le coup fatal passe au ralenti DÈS l'impact
  coupFatal() {
    if (partie.type !== 'duel' || partie.melee || tutoSobre() || partie.resultat || partie.coupFatalVu) return;
    partie.coupFatalVu = true; const acc = window.__tc2?.acceleration || 1;
    geler(90 / acc); ralentir(0.15, 1.1 / acc); secouer(0.012); sfx.metal?.(1);
  },
};

// ---------------------------------------------------------------- Temps limités
// 15 s pour lancer (sinon la toupie part toute seule, avec la jauge du moment) ; une fois lancée, si une toupie tourne
// encore après 10 s, le temps accélère progressivement (jusqu'à ×5) : personne n'attend le dernier.
// Les minuteurs suivent l'HORLOGE RÉELLE (pas le temps de jeu, qui ralentit sur un appareil lent) ; __tc2.acceleration pour les tests
function minuteurs(dt, lancees) {
  const now = performance.now(), d = Math.min(1, (now - (partie.horloge ?? now)) / 1000) * (window.__tc2?.acceleration ?? 1);
  partie.horloge = now;
  const duel = partie.type === 'duel', limite = partie.tuto ? 999 : duel ? PARTIE.tempsLancerDuel : PARTIE.tempsLancer; // tutoriel : on prend son temps
  const pret = duel ? !!partie.monLancer : lancees; // j'ai fait mon lancer
  if (partie.entrainement && !pret) { ui.minuteur?.('🎯 Entraînement : lance quand tu veux', false); return; }
  const parti = duel ? !!partie.lachees : lancees; // les toupies sont parties
  if (!parti) partie.tempsLancer += d;
  if (!pret) {
    const reste = Math.ceil(limite - partie.tempsLancer);
    ui.minuteur?.(`⏱️ ${Math.max(0, reste)} s pour lancer`, reste <= 3);
    if (reste <= 3 && reste > 0 && reste !== partie.dernierTic) { partie.dernierTic = reste; sfx.tic(1 - reste / 3); }
    if (partie.tempsLancer >= limite && lanceur.actif) {
      lancerAutomatiquement();
    }
    return;
  }
  if (!parti && partie.melee) { // Mêlée : mon lancer est prêt, j'attends ceux des autres (l'arbitre lance d'office les retardataires)
    ui.minuteur?.(`⏳ Lancer prêt — en attente des autres joueurs (${Object.keys(partie.melee.lancers || {}).length || '…'}/${partie.melee.N})…`, false);
    if (partie.melee.autorite && partie.tempsLancer > limite + 3) lacherMelee();
    return;
  }
  if (!parti) { // duel : mon lancer est prêt, j'attends celui d'en face
    ui.minuteur?.(`⏳ Lancer prêt — en attente de ${partie.adversaire?.nom || 'l\'adversaire'}…`, false);
    if (partie.ami?.hote && !partie.sonLancer && partie.tempsLancer > limite + 3) { partie.sonLancer = lancerParDefaut(); tenterLacher(); }
    if (!partie.ami && !partie.sonLancer && partie.tempsLancer > limite) lancerBot(); // le bot ne traîne jamais plus que toi
    return;
  }
  partie.depuisLancer += d;
  const surplus = partie.depuisLancer - PARTIE.accelererApres;
  partie.acceleration = surplus > 0 && !partie.resultat && partie.premiereChute == null ? Math.min(PARTIE.accelerationMax, 1 + surplus * 0.6) : 1; // (vitesse d'affichage, pas une stat) ; 8/12 : retour à ×1 dès la 1re chute, sinon le ralenti de la chute passait en ×8 (invisible)
  if (partie.type === 'cafards' && !partie.resultat) {
    const auto = PARTIE.accelCafards.reduce((v, [t, x]) => (partie.depuisLancer >= t ? x : v), 1); // ×2 puis ×3 d'office, très tôt (8/12)
    partie.acceleration = Math.max(partie.acceleration, auto, partie.accelManuelle || 1); // bouton ⏩ (2/12)
  }
  ui.minuteur?.(partie.acceleration > 1.05 ? `⏩ Accéléré ×${Math.round(partie.acceleration)}` : '', false);
}

// ---------------------------------------------------------------- Boucle
const GOBELINS_EN_PAUSE = !!globalThis.__GOBELINS_EN_PAUSE;
let elPause = null; const menuPause = () => { elPause ??= document.getElementById('pause'); return !!elPause && !elPause.classList.contains('cache'); };
export function majPartie(dt, t) {
  if (!partie.active) return;
  partie.tempsJeu += dt;
  majCafards(dt, t, partie.mesToupies.filter(enJeu));
  if (GOBELINS_EN_PAUSE || !menuPause()) sfx.gobelins?.(cafards, ARENE_R, partie.phase === 'jeu'); // menu de pause affiché : les gobelins se taisent (24/12 ; ancien : __GOBELINS_EN_PAUSE) // 24/12 : voix des gobelins (Artiste, audio.js) ; hors du jeu (bilan, fin) : ni ricanement ni piège
  if (partie.melee && partie.type === 'duel') { majMelee(dt); return; }
  if (partie.ami && !partie.ami.hote && partie.type === 'duel') {
    if (DUEL_RESEAU_AVANT) majInvite(dt);
    else if (partie.phase === 'jeu') minuteurs(dt, !!partie.lachees);
    return;
  }
  if (partie.phase !== 'jeu') { majToupies(dt, rappels); return; }
  if (partie.type === 'duel' && partie.botLanceDans > 0 && !partie.botLance) {
    partie.botLanceDans -= dt;
    if (partie.botLanceDans <= 0) lancerBot();
  }
  // Duel tranché (Louis, 30/11) : la toupie perdante finit sa chute, mais le % des toupies encore debout est FIGÉ
  // (il ne descend plus pendant l'animation des PV : ce qui est affiché = ce qui est infligé)
  const fige = partie.type === 'duel' && partie.resultat;
  if (fige) for (const t of [...partie.mesToupies, ...partie.sesToupies]) if (enJeu(t) && !t.fige) { t.fige = true; t.rotFige = t.rotation; } // immobile : ni déplacement, ni rotation, ni usure
  majToupies(dt, rappels);
  pouceBots(dt);
  if (DUEL_RESEAU_AVANT && partie.ami && partie.type === 'duel') envoyerEtat();
  const mes = partie.mesToupies, lancees = mes.length > 0, toutesTombees = lancees && !mes.some(enJeu);
  minuteurs(dt, lancees);

  if (partie.type === 'cafards') {
    // Le lancer est fini quand toutes mes toupies sont tombées (ou qu'il n'y a plus de cafards)
    // 17/12 (Louis : une toupie à 0 % de perte de vitesse est possible, très rarement) : garde-fou, le lancer finit après dureeMaxDuel s de jeu
    if (lancees && (toutesTombees || !cafards.some(c => !c.mort) || (globalThis.__ARRET_300S && mes.some(t => t.age > PARTIE.dureeMaxDuel)))) { // 17/12 soir (Louis) : plus d'arrêt au bout de 300 s (le temps accélère : accelCafards, config.js) ; ancien : globalThis.__ARRET_300S = true
      partie.attenteRelance += dt;
      if (partie.attenteRelance > 0.8) finLancer();
    }
  } else {
    const ses = partie.sesToupies, saTombe = ses.length > 0 && !ses.some(enJeu);
    if (lancees && ses.length) partie.chrono += dt;
    // Au chrono : on compare la MEILLEURE toupie de chaque camp (additionner avantageait le Multi-lancer : 2 toupies = 2 fois plus de « force »)
    const force = (l, toutes = false) => l.reduce((a, x) => Math.max(a, toutes || enJeu(x) ? x.rotation / x.rotationMax : 0), 0);
    // 7/12 (Louis : « quand une toupie tombe, le combat se met en pause ») : le % des toupies debout est RELEVÉ à l'instant de la
    // 1re chute ; pendant les 0,3 s d'attente de l'égalité elles s'usent encore un peu, puis on les remet à cette valeur et on fige.
    if ((toutesTombees || saTombe) && !partie.resultat && partie.premiereChute == null) {
      partie.premiereChute = partie.chrono;
      for (const t of [...mes, ...ses]) if (enJeu(t)) t.rotChute = t.rotation;
      if (!tutoSobre()) { const acc = window.__tc2?.acceleration || 1; ralentir(PARTIE.ralentiChute, PARTIE.dureeRalentiChute / 1000 / acc); partie.chuteVue = { fin: performance.now() + (PARTIE.dureeRalentiChute + 300) / acc }; sfx.metal?.(0.7);
        // 14/12 : POURQUOI elle tombe : un coup reçu juste avant (« coup fatal ») ou l'usure (« à bout de souffle »)
        const tombees = [...mes, ...ses].filter(t => t.lancee && t.tombe), parChoc = tombees.some(t => t.dernierChoc != null && t.age - Math.max(t.dernierChoc, t.derniereLameRecue ?? -9) < 0.6); // (27/12 : coup de lame compris)
        ui.causeChute?.(parChoc ? 'choc' : 'usure', toutesTombees && saTombe ? null : toutesTombees); } // 8/12 : ralenti + gros plan sur la chute (main.js)
    }
    // Le premier camp dont toutes les toupies se sont arrêtées a perdu. ÉGALITÉ si l'autre tombe aussi moins de
    // 0,3 s après (ou en même temps) : les deux joueurs perdent leurs vies. On attend donc 0,3 s avant de trancher.
    const egalite = toutesTombees && saTombe;
    if ((toutesTombees || saTombe) && !partie.resultat && (egalite || partie.chrono - partie.premiereChute >= PARTIE.fenetreEgalite)) {
      const gagne = egalite ? null : saTombe; // null = égalité
      for (const t of [...mes, ...ses]) if (enJeu(t)) { if (t.rotChute != null) t.rotation = t.rotChute; t.fige = true; t.rotFige = t.rotation; }
      partie.resultat = { gagne, egalite, reste: egalite ? null : resteCamp(gagne ? mes : ses) };
      if (partie.forts && partie.chrono > partie.forts.duel) partie.forts.duel = partie.chrono;
      if (!egalite) victoireSet(gagne ? mes : ses); // set complet de skins : feu d'artifice de la famille pour le vainqueur
      partie.finReel = performance.now() + Math.max(0, (partie.chuteVue?.fin ?? 0) - performance.now()) + PARTIE.dureeFinDuel / (window.__tc2?.acceleration ?? 1); // 14/12 : après le temps de la chute (cause), puis verdict, puis PV
      ui.finDuel?.(gagne); // (plus de ralenti : l'image est figée, la critique l'a jugé noyé dans le zoom)
    } else if (partie.chrono > PARTIE.dureeMaxDuel && !partie.resultat) { // garde-fou anti-bug (une toupie finit toujours par tomber)
      { const g = force(mes) >= force(ses); partie.resultat = { gagne: g, tempsEcoule: true, reste: resteCamp(g ? mes : ses) }; }
      partie.finReel = performance.now() + PARTIE.dureeFinDuel / (window.__tc2?.acceleration ?? 1);
      ui.finDuel?.(partie.resultat.gagne);
    }
    // Verdict rendu : on enchaîne vite, en temps RÉEL (le ralenti et un appareil lent n'allongent pas l'attente)
    if (partie.resultat && performance.now() >= partie.finReel) finDuel();
  }
}

// ---------------------------------------------------------------- Fins de manche
function finLancer() {
  if (partie.entrainement) return finLancerEntrainement();
  partie.phase = 'bilan';
  lanceur.actif = false;
  partie.moi.tuesTotal = (partie.moi.tuesTotal || 0) + (partie.tues || 0); // missions des augmentes
  terminerManche({ type: 'cafards', tues: partie.tues, restants: cafards.filter(c => !c.mort).length, lancer: lancerDansEtape(), sur: lancersDansEtape() });
}

function finDuel() {
  partie.phase = 'bilan';
  lanceur.actif = false;
  if (partie.multi && !partie.ami) { partie.multi.finDuel(partie.resultat.gagne); return; } // multijoueur contre un bot : l'hôte tranche les vies
  if (partie.ami) { finDuelAmi(partie.resultat.gagne); return; }
  const adv = partie.adversaire, deg = degatsPV(partie.resultat.reste, etape());
  const gagne = partie.resultat.gagne;
  // augmentes (Tout ou rien, Bouée, Sursis, Vampire…) : PV réellement retirés
  const rA = gagne !== false ? infliger(gagne === true ? partie.moi : null, adv, deg) : null; // victoire ou égalité : l'adversaire perd ses vies
  const rM = gagne !== true ? infliger(gagne === false ? adv : null, partie.moi, deg) : null; // défaite ou égalité : toi aussi
  noterDuel(partie, { etape: etape(), adversaire: adv.nom, strategie: adv.strategie, gagne, reste: partie.resultat.reste, perdus: rM?.degats || 0, enleves: rA?.degats || 0 });
  { const x = argentDuel(partie.moi, gagne); partie.argent += x; noterArgent(partie, 'duel', x); } adv.argent = (adv.argent || 0) + argentDuel(adv, gagne == null ? null : !gagne);
  terminerManche({ type: 'duel', gagne, adversaire: adv.nom, degats: gagne === true ? rA.degats : rM ? rM.degats : deg, notesAug: [...(rA?.notes || []).filter(n => n === 'vampire'), ...(rM?.notes || [])], tempsEcoule: !!partie.resultat.tempsEcoule,
    contacts: partie.contacts, duree: partie.chrono });
}

function terminerManche(bilan) {
  const e = etape();
  // Pendant ce temps, les bots jouent aussi : leur lancer contre les cafards, ou leurs duels entre eux (simulés)
  const bots = partie.multi ? [] : vivants().filter(j => j.bot); // multijoueur : c'est l'hôte qui fait jouer les bots
  if (bilan.type === 'cafards') for (const b of bots) jouerLancerBot(b, partie.lancerCafards, e);
  else {
    const autres = melanger(bots.filter(b => b !== partie.adversaire));
    for (let i = 0; i + 1 < autres.length; i += 2) {
      const a = autres[i], b = autres[i + 1], g = duelSimule(a, b), p = g === a ? b : a;
      infliger(g, p, degatsPV(resteSimule(), e)); g.argent += argentDuel(g, true); p.argent += argentDuel(p, false);
    }
  }
  if (!partie.tuto) for (const b of bots) finMancheBot(b, partie.manche + 1, e); // tutoriel : les bots n'achètent rien
  // Revenus de fin de manche + intérêts
  const [interets, reste] = ECONOMIE.interetsAuPret ? [0, partie.resteInterets] // 17/12 : touchés au bouton Prêt (toucherInterets)
    : calculVersementInterets(); partie.resteInterets = reste; // fraction reportée (8/12)
  partie.argent += ECONOMIE.revenuManche + interets; noterArgent(partie, 'revenu', ECONOMIE.revenuManche); noterArgent(partie, 'interets', interets);
  partie.interetsAToucher = !!ECONOMIE.interetsAuPret;
  if (!partie.tuto) window.__missions?.('or', ECONOMIE.revenuManche + interets);
  const fa = partie.moi.aug ? finMancheAug(partie.moi, partie.argent) : { argent: 0, faites: [] }; partie.argent += fa.argent; noterArgent(partie, 'augmentes', fa.argent); // augmentes : Pluie d'or, placements, missions
  Object.assign(bilan, { revenu: ECONOMIE.revenuManche, interets, gains: partie.gainsManche, argentAug: fa.argent, missionsAug: fa.faites });
  const phenix = vivants().filter(j => j.vies <= 0 && sauverPhenix(j)); // augmente Phénix : revient avant d'être éliminé
  if (phenix.length) bilan.phenix = phenix.map(j => j.nom);
  // Éliminations (les joueurs éliminés en même temps se partagent la place la plus basse)
  const tombes = vivants().filter(j => j.vies <= 0);
  const place = vivants().length - tombes.length + 1;
  for (const j of tombes) { j.elimine = true; j.place = place; j.vies = 0; }
  bilan.elimines = tombes.filter(j => j.bot).map(j => j.nom);

  if (partie.moi.elimine) return finPartie(partie.moi.place);
  if (vivants().length === 1) { partie.moi.place = 1; return finPartie(1); }
  partie.mancheAffichee = partie.manche;
  partie.manche++;
  bilan.prochaine = typeManche();
  // Aperçu du prochain lancer (et de l'évolution des cafards après un duel)
  if (bilan.prochaine === 'cafards') {
    const nouvelle = decoupe().rang === 0;
    bilan.apercu = {
      lancer: lancerDansEtape(), sur: lancersDansEtape(),
      capacite: capacite(),
      restants: nouvelle ? 0 : cafards.filter(c => !c.mort).length,
      vie: CAFARDS.vieCafard(partie.lancerCafards + 1, etape()),
      especes: Object.keys(compositionEtape(etape())),
      evolution: nouvelle && etape() > 1 ? nouveauxTypes(etape()) : null,
    };
  }
  if (bilan.prochaine === 'duel') preparerAugmente(bilan);
  if (bilan.prochaine === 'duel') {
    partie.prochainAdversaire = partie.multi ? null : partie.ami ? partie.ami.joueur : choisirAdversaire(); // multijoueur : paires tirées par l'hôte
    bilan.adversaireSuivant = partie.prochainAdversaire;
    // 27/12 : l'écran VS se prépare pendant la boutique (multijoueur : chaque adversaire possible, les paires ne sont pas encore tirées)
    if (!partie.melee && !partie.multi?.melee) ui.prechargerPresentation?.([[partie.moi, true], ...(partie.prochainAdversaire ? [partie.prochainAdversaire] : (partie.joueurs || []).filter(j => j !== partie.moi && !j.elimine)).map(j => [j, false])]);
  }
  // Conseils : les stats qui contrent les espèces du prochain lancer
  partie.conseils = bilan.apercu ? [...new Set(bilan.apercu.especes.flatMap(t => TYPES[t].contre || []))] : [];
  partie.relances = 0;
  tirerOffres();
  partie.dernierBilan = bilan; partie.multi?.sauver?.(); // 26/12 : retour en partie (multi.js) : copie dès la boutique, qui se rouvrira telle quelle
  ui.bilan?.(bilan);
}

function finPartie(place) {
  // Si tu es éliminé, les bots restants finissent leur partie (duels simulés) pour un vrai classement
  let e = etape();
  while (!partie.multi && vivants().length > 1 && partie.moi.elimine) {
    e++;
    const v = melanger(vivants());
    for (let i = 0; i + 1 < v.length; i += 2) { const g = duelSimule(v[i], v[i + 1]); infliger(g, g === v[i] ? v[i + 1] : v[i], degatsPV(resteSimule(), e)); }
    for (const j of vivants()) if (j.vies <= 0) sauverPhenix(j);
    const tombes = vivants().filter(j => j.vies <= 0), pl = vivants().length - tombes.length + 1;
    for (const j of tombes) { j.elimine = true; j.place = pl; j.vies = 0; }
  }
  // 25/12 : en multijoueur, l'éliminé (l'hôte surtout, qui envoie le classement) ne met pas les survivants 1ers : la partie continue
  if (!partie.multi || vivants().length === 1 || globalThis.__PLACES_FIN_AVANT) for (const j of vivants()) j.place = 1;
  partie.phase = 'fin';
  partie.active = false;
  lanceur.actif = false;
  ui.fin?.({ place, mode: partie.mode });
}

// ---------------------------------------------------------------- Augmentes (15/12)
// Avant les duels 1 à 3 : le joueur reçoit 3 propositions dans la rareté du scénario (il choisit dans l'écran de boutique),
// les bots choisissent tout de suite. Duel n° = duels déjà joués + 1.
// 25/12 (Louis : voir les améliorations dans le tutoriel) : UN choix, avant le 2e duel, en Prisme avec la Jumelle parmi les 3 (on la
// voit tout de suite : 2 toupies à chaque lancer) ; pas de chrono ni de relance ; les bots du tutoriel n'en prennent aucune.
const SCENARIO_TUTO = { lettre: 'T', suite: [null, 'prisme', null], proba: 0, tuto: true };
export const duelQuiVient = () => etape(); // étape = 1 + duels passés : le duel qui vient est celui de l'étape en cours (marche aussi en Mêlée)
function preparerAugmente(bilan) {
  const k = rangAugmente(duelQuiVient()), sc = partie.scenarioAug;
  if (k < 0 || !sc || partie.moi.elimine || (partie.moi.aug?.ids.length || 0) > k) return;
  const tier = sc.suite[k]; if (!tier) return;
  const offres = offresAugmente(partie.moi, tier);
  if (sc.tuto && !offres.includes('jumelle')) offres[0] = 'jumelle';
  partie.offreAug = { rang: k, tier, offres, relance: !sc.tuto };
  bilan.augmente = partie.offreAug;
  if (sc.tuto) { window.__tuto?.('offreAug'); return; }
  if (!partie.multi) for (const b of vivants().filter(j => j.bot && (j.aug?.ids.length || 0) <= k)) b.argent += prendreAugmente(b, choisirAugmenteBot(b, offresAugmente(b, tier)));
}
// Le joueur choisit (id) ; sans id : la 1re proposition (temps écoulé)
export function choisirAugmente(id) {
  const o = partie.offreAug; if (!o) return false;
  if (!o.offres.includes(id)) id = o.offres[0];
  { const x = prendreAugmente(partie.moi, id); partie.argent += x; noterArgent(partie, 'augmentes', x); }
  partie.offreAug = null;
  sfx.achat?.(); window.__tuto?.('augmente');
  return id;
}
// 1 relance gratuite par choix : 3 nouvelles propositions (autres que les 3 premières si possible)
export function relancerAugmente() {
  const o = partie.offreAug; if (!o || !o.relance) return false;
  const pris = new Set([...(partie.moi.aug?.ids || []), ...o.offres]);
  const pool = AUGMENTES.filter(a => a.tier === o.tier && !pris.has(a.id)).map(a => a.id);
  o.offres = pool.length >= 3 ? melanger(pool).slice(0, 3) : offresAugmente(partie.moi, o.tier);
  o.relance = false;
  son('choix');
  return true;
}

// ---------------------------------------------------------------- Boutique
// Offres tirées au hasard à chaque manche (comme une boutique d'auto-battler) : on choisit, on ne coche pas tout.
// 4 offres complètement au hasard (toupie, lanceur ou bureau), chacune avec une rareté tirée selon la Chance.
// La priorité de terrain n'est pas une offre : elle a son bouton à part.
export function tirerOffres() {
  if (!BOUTIQUE.offres) { partie.offres = null; return; }
  partie.offres = tirerOffresPour(partie.moi.achats, mesStats().veine, partie.bannies);
  // 25/12 (Louis : faire découvrir un pouvoir) : tutoriel, boutique d'après le 1er duel : une offre est toujours un pouvoir bien visible,
  // commun, au prix normal ; le Laser, sinon (banni) le premier pouvoir visible non banni. Pour qu'il soit payable, la bourse est
  // complétée une fois jusqu'à son prix (19 💰 ; le débutant a de 8 à 19 💰 à ce moment-là). Ancien : __TUTO_SOBRE_AVANT
  if (partie.tuto && !globalThis.__TUTO_SOBRE_AVANT && partie.type === 'duel' && partie.nbDuels === 1 && partie.offres?.length) {
    const p = ['laser', 'feu', 'arc', 'toile', 'tornade'].find(id => !partie.bannies?.includes(id));
    if (p && !partie.offres.some(o => o.id === p)) partie.offres[partie.offres.length - 1] = { id: p, rarete: 'commune' };
    partie.pouvoirTuto = p || null;
    if (p && !partie.bourseTuto) { partie.bourseTuto = true; const prix = prixAmelio(p, 'commune'); if (prix != null && partie.argent < prix) partie.argent = prix; }
  }
}
// Bannir une amélioration : elle ne sortira plus jamais en offre de toute la partie (gratuit, mais sa case reste
// vide jusqu'au prochain tirage : ce n'est pas une relance gratuite). Un seul bannissement par partie.
export const BANNISSEMENTS_MAX = 1;
export const peutBannir = () => (partie.bannies?.length || 0) < BANNISSEMENTS_MAX;
export function bannir(id) {
  partie.bannies ||= [];
  if (!partie.offres || !peutBannir() || partie.bannies.includes(id)) return false;
  partie.bannies.push(id);
  partie.offres = partie.offres.filter(o => o.id !== id);
  son('choix');
  return true;
}

export const prixRelance = () => { const g = relancesGratuites(partie.moi), n = partie.relances || 0; return n < g ? 0 : BOUTIQUE.relance(n - g); }; // augmentes : relances gratuites
export function relancerOffres() {
  const prix = prixRelance();
  if (partie.argent < prix) { son('refus'); return false; }
  if (prix === 0) noterRelanceGratuite(partie.moi, BOUTIQUE.relance(Math.max(0, (partie.relances || 0) - relancesGratuites(partie.moi)))); // 17/12 soir : apport du Dé pipé
  partie.argent -= prix;
  partie.relances = (partie.relances || 0) + 1;
  tirerOffres();
  son('choix');
  return true;
}

// La priorité de terrain n'est disponible qu'avec un terrain choisi, et à partir de la 3e manche
export const interetsPrevus = () => interetsDe(partie.argent, mesStats(), ECONOMIE.interetPour);
const calculVersementInterets = (stats = mesStats()) =>
  interetsManche(partie.argent, stats, ECONOMIE.interetPour, partie.resteInterets);
export function apercuInterets() {
  const stats = mesStats();
  return { montant: calculVersementInterets(stats)[0], taux: stats.tauxInteret, argent: partie.argent, report: partie.resteInterets || 0 };
}
// 17/12 (Louis) : intérêts de la Tirelire versés quand on appuie sur Prêt, sur l'argent gardé après les achats (une fois par manche)
export function toucherInterets() {
  if (!partie.interetsAToucher) return 0;
  partie.interetsAToucher = false;
  const [x, reste] = calculVersementInterets(); partie.resteInterets = reste;
  partie.argent += x; noterArgent(partie, 'interets', x);
  if (x && !partie.tuto) window.__missions?.('or', x);
  return x;
}
export const prioriteDispo = () => partie.moi.terrain !== 'aucun' && partie.manche >= MANCHE_PRIORITE;

export function prixAmelio(id, rarete = 'commune', cible = null) {
  if (cible) { const pq = paquetChance(cible, partie.moi.achats); return pq ? prixAug(partie.moi, pq.prix) : null; } // 18/12 : Chance au-delà de 100 %
  const a = AMELIO[id], n = ach(id);
  if (id === 'priorite' && !prioriteDispo()) return null;
  return n >= a.max ? null : id === 'priorite' ? paquet(a, n, rarete).prix : id === 'multi' && MULTI_PERMANENT ? paquet(a, n, rarete).prix /* 29/12 (Louis) : jamais de réduction */ : prixAug(partie.moi, paquet(a, n, rarete).prix); // augmentes : Soldes, Tout gratuit
}
export const niveauxAchat = (id, rarete = 'commune', cible = null) => ((cible ? paquetChance(cible, partie.moi.achats) : paquet(AMELIO[id], ach(id), rarete))?.niveaux || 0);

// Acheter une offre : les niveaux gagnés dépendent de sa rareté (et son prix, voir paquet()) ; ensuite les offres sont relancées (gratuit)
export function acheter(id, rarete = 'commune', cible = null) {
  // 18/12 (étape 4) : offre de Chance au-delà de 100 % → ses points ×3,5 vont à la stat cible (montrée sur l'offre), qui compte l'achat
  if (id === 'veine' && cible && AMELIO[cible] && !globalThis.__CHANCE_PLAFOND) id = cible; else cible = null;
  const prix = prixAmelio(id, rarete, cible);
  if (prix == null || partie.argent < prix) { son('refus'); return false; }
  const pq = cible ? paquetChance(cible, partie.moi.achats) : paquet(AMELIO[id], ach(id), rarete);
  const idAchats = cible ? 'veine' : id; // 18/12 (Louis) : l'achat de Chance au-delà de 100 % est compté pour la Chance, pas pour la stat tirée
  if (id !== 'priorite') noterEconomie(partie.moi, Math.round(pq.prix * inflation(partie.moi.achats)), prix); // 17/12 soir : apport des Soldes…
  partie.argent -= prix; noterAchat(partie, idAchats === 'veine' && cible ? 'veine>' + id : id, pq.niveaux, prix);
  partie.moi.niveaux[id] = niv(id) + pq.niveaux;
  partie.moi.achats = { ...(partie.moi.achats || {}), [idAchats]: ach(idAchats) + pq.achats };
  if (id !== 'priorite') apresAchat(partie.moi, id === 'multi' && MULTI_PERMANENT);
  sfx.achat();
  if (!partie.tuto) window.__missions?.('achats');
  if (id !== 'priorite' && partie.offres) tirerOffres();
  return true;
}

export function abandonner() {
  viderCafards(); viderToupies(); viderTaches();
  choisirTerrain(null); decorTerrain(null); modeDuel(false);
  railAdverse.visible = false;
  partie.mesToupies = []; partie.sesToupies = []; partie.adversaire = null;
  partie.active = false;
  partie.phase = 'fin';
  lanceur.actif = false;
}

// Pour les tests automatiques
export const _interne = { cafards, toupies };
export { TYPES };

// ---------------------------------------------------------------- Défi entre amis (temps réel, pair à pair)
// L'HÔTE calcule toute la physique et envoie l'état ~20 fois par seconde ; l'INVITÉ envoie seulement son lancer et
// affiche des « fantômes » des toupies. Chacun se voit EN BAS du plateau : l'invité voit tout en miroir (x → −x, z → −z).
// Partie : comme une vraie partie à 2 (3 lancers contre ses cafards, boutique, puis duel), 5 vies, 1 vie par duel perdu (2 à partir de l'étape 6).
export function demarrerAmi({ hote, envoyer, moi, ami }) {
  // augmentes : même scénario de raretés des deux côtés, calculé à partir des deux profils et du jour (aucun message en plus)
  const graine = [JSON.stringify(moi.equipe) + (moi.pseudo || ''), JSON.stringify(ami.equipe) + (ami.pseudo || '')].sort().join('|') + new Date().toISOString().slice(0, 10);
  let h = 2166136261; for (let i = 0; i < graine.length; i++) { h ^= graine.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  if (!globalThis.__SANS_COMPTEUR_26_12) compterJoueur();
  nouvellePartie(moi.equipe, { pseudo: moi.pseudo || 'Toi', nivPieces: moi.nivPieces, terrain: moi.terrain, bureau: moi.bureau, skins: moi.skins || [], scenario: tirerScenario(h / 4294967296).lettre });
  const joueurAmi = { aug: { ids: [], etat: {} }, tuesTotal: 0, victoires: 0, serie: 0, nom: ami.pseudo || 'Ton ami', bot: false, vies: pvDepart(PARTIE.pv, ami.equipe, ami.nivPieces || {}), pvMax: pvDepart(PARTIE.pv, ami.equipe, ami.nivPieces || {}), equipe: ami.equipe, nivPieces: ami.nivPieces,
    terrain: ami.terrain || 'aucun', bureau: ami.bureau || 'bois', skins: ami.skins || [], animPV: ami.animPV, niveaux: {}, achats: {}, elimine: false, place: 0 };
  partie.joueurs = [partie.moi, joueurAmi];
  partie.ami = { hote, envoyer, joueur: joueurAmi, dernierEnvoi: 0, fantomes: new Map(), etat: null, moiPret: false, luiPret: false, go: false };
  partie.mode = 'ami';
}
export function quitterAmi() { partie.ami = null; }

let tEnvoi = 0;
// Une lecture et un contrôle de publication par image, même quand les sous-pas sont gelés.
export function majReseauDuel(dt, h) {
  const A = partie.ami;
  if (DUEL_RESEAU_AVANT || !partie.active || !A || partie.type !== 'duel') return;
  if (A.hote && partie.phase === 'jeu') envoyerEtat(h);
  else if (!A.hote && (partie.phase === 'jeu' || partie.phase === 'bilan')) majInvite(dt);
}
// 31/12 : duel entre joueurs, page visible : le jeu avance de tout le temps écoulé, même quand l'appareil affiche peu d'images (avant : 50 ms au plus par image,
// donc un duel au ralenti pour les deux dès que l'hôte passait sous 20 images par seconde)
export const duelTempsReel = () => duelFluide() && !DUEL_RESEAU_AVANT && !!partie.ami && partie.active && partie.type === 'duel' && partie.phase === 'jeu';
// Positions intermédiaires de l'hôte, une toutes les 31 ms au moins (h : heure réelle de ce pas de jeu) ; elles partent avec chaque état (voir lecture-duel.js)
const traces = [];
export function tracerDuel(h) {
  if (!partie.ami?.hote || !duelTempsReel()) { traces.length = 0; return; }
  const d = traces.at(-1); if (d && h >= d.h && h - d.h < 31) return;
  if (d && (h < d.h || h - d.h > 1000)) traces.length = 0;
  const v = []; for (const l of [partie.mesToupies, partie.sesToupies]) for (const t of l) if (t.lancee) v.push(Math.round(t.x * 1e4), Math.round(t.z * 1e4), Math.round(t.vx * 1e3), Math.round(t.vz * 1e3));
  traces.push({ h, j: partie.tempsJeu, v }); if (traces.length > 12) traces.shift();
}
function envoyerEtat(h) {
  const fluide = duelFluide() && !DUEL_RESEAU_AVANT && Number.isFinite(h), now = fluide ? h : performance.now();
  if (Math.abs(now - tEnvoi) < (fluide ? 48 : partie.ami?.multi ? 100 : 50)) return; // multijoueur : 10 fois/s (le relais public freine au-delà)
  tEnvoi = now;
  const liste = [];
  for (const [camp, l] of [['joueur', partie.mesToupies], ['adverse', partie.sesToupies]]) l.forEach((t, i) => {
    if (t.lancee) liste.push([camp, i, +t.x.toFixed(4), +t.z.toFixed(4), +(t.rotation / t.rotationMax).toFixed(3), t.tombe ? 1 : 0,
      +t.mesh.inclinaison.rotation.x.toFixed(3), +t.mesh.inclinaison.rotation.z.toFixed(3), +t.vx.toFixed(3), +t.vz.toFixed(3),
      +ouvertureLames(t).toFixed(3), t.charge | 0]); // 27/12 : ouverture du moment (28/12 : 0 au seuil de chute), pour les Lames déployables de l'invité ; puis Amplification : nombre de charges (27/12 soir)
  });
  // Le résultat du duel voyage aussi dans l'état (si le message « fin » se perd sur le relais, l'invité conclut quand même)
  // h : horloge de l'hôte (ms) ; j : temps de JEU de l'hôte (s) — l'invité interpole sur ces horloges, pas sur l'heure d'arrivée (gigue du réseau)
  const p = fluide ? traces.filter(x => x.h < now - 1 && x.h > now - 170 && x.v.length === 4 * liste.length).map(x => [Math.round(now - x.h), Math.round(1000 * (partie.tempsJeu - x.j)), ...x.v]) : null;
  partie.ami.envoyer({ type: 'etat', ...(p?.length ? { p } : {}), h: Math.round(now), j: +partie.tempsJeu.toFixed(3), t: liste, phase: partie.phase, fin: partie.resultat ? { gagneHote: partie.resultat.gagne, reste: partie.resultat.reste } : null });
}

// Messages reçus de l'ami
export const relaisEmote = { f: null }; // 17/12 soir : émoticônes du défi à 2 (src/emotes.js)
export function messageAmi(m) {
  const A = partie.ami;
  if (!A) return;
  if (m.type === 'emote') { relaisEmote.f?.(A.joueur?.nom || 'Adversaire', m.e); return; }
  if (m.type === 'vs-pret') { A.vsPret = m.n; A.surVsPret?.(m.n); return; } // présentation VS : l'adversaire est prêt
  if (m.type === 'pouce') { // 26/12 : Coup de pouce de l'invité. L'hôte calcule la physique : il vérifie (une fois par lancer, nombres finis) et applique, en miroir
    if (A.hote && partie.type === 'duel' && partie.phase === 'jeu' && partie.lachees && !partie.resultat && Number.isFinite(m.dx) && Number.isFinite(m.dz)
      && Math.abs(m.dx) < 10 && Math.abs(m.dz) < 10 && coupDePouce(partie.sesToupies, -m.dx, -m.dz)) effetPouce(partie.sesToupies);
    return;
  }
  if (A.hote && m.type === 'lancer' && partie.type === 'duel' && partie.phase === 'jeu' && !partie.sonLancer) {
    // Le lancer de l'invité arrive dans SON repère : on le retourne (il est en face de nous), et on attend le nôtre
    partie.sonLancer = { x: -m.x, z: -m.z, dx: -m.dx, dz: -m.dz, puiss: m.puiss };
    tenterLacher();
  } else if (A.hote && m.type === 'pret-duel') {
    A.joueur.niveaux = m.niveaux || {}; if (m.aug) A.joueur.aug = m.aug; A.luiPret = true; tenterDuelAmi();
  } else if (!A.hote && m.type === 'go-duel') {
    if (!DUEL_RESEAU_AVANT && (partie.type !== 'duel' || partie.phase !== 'attente')) return;
    A.joueur.niveaux = m.niveaux || {}; if (m.aug) A.joueur.aug = m.aug; A.go = true; A.moiPret = false; A.verdictVu = false; A.finAuto = 0; A.lasers = new Map();
    if (DUEL_RESEAU_AVANT && A.lecture) { A.lecture.tampon.length = 0; A.lecture.dernier = null; }
    commencerManche();
    if (DUEL_RESEAU_AVANT) preparerFantomes(A);
  } else if (!A.hote && m.type === 'etat') {
    if (!DUEL_RESEAU_AVANT && (!duelAmiActif() || (m.t?.length && !partie.monLancer))) return;
    A.lecture ||= creerLectureDuel(A.multi ? 100 : 50, DUEL_RESEAU_AVANT);
    recevoirInstantane(A.lecture, m, performance.now());
  } else if (!A.hote && m.type === 'fx' && partie.type === 'duel') {
    if (DUEL_RESEAU_AVANT || duelAmiActif() && partie.monLancer) effetRecu(A, m);
  } else if (!A.hote && m.type === 'choc') {
    if (!DUEL_RESEAU_AVANT && (!duelAmiActif() || !partie.monLancer)) return;
    // Vu de l'invité : tout est en miroir, et « joueur » / « adverse » sont inversés
    const pct = m.pct, moiTouche = m.cible === 'adverse';
    if (globalThis.__ETINCELLES_AVANT) etincelles(-m.x, -m.z, 8 + (DUEL_RESEAU_AVANT ? Math.round(pct) : Math.min(14, Math.round(pct))), m.crit ? 0xfff27a : 0xffc46a, 0.8 + pct / 10);
    else etincellesChoc(-m.x, -m.z, m.x - m.bx, m.z - m.bz, pct, m.bloque ? 'bouclier' : m.crit ? 'crit' : 'normal'); // (le message existant suffit : aucun champ ajouté)
    if (DUEL_RESEAU_AVANT) geler(Math.min(90, 30 + pct * 6));
    secouer(Math.min(0.02, 0.004 + pct * 0.0015));
    sfx.metal(Math.min(1, pct / 10), -m.x / ARENE_R);
    popup(m.bloque ? '🛡️ Bloqué' : `${m.crit ? '💥 ' : ''}−${Math.max(1, Math.round(pct))} %`, -m.bx, -m.bz, moiTouche ? 'degat-moi' : 'degat');
  } else if (!A.hote && m.type === 'fin') {
    if (partie.type === 'duel' && (DUEL_RESEAU_AVANT || partie.phase === 'jeu' && partie.monLancer)) {
      if (!DUEL_RESEAU_AVANT && A.lecture) A.lecture.fini = true;
      A.reste = m.reste; finDuelAmi(inverse(m.gagneHote));
    }
  }
}

const duelAmiActif = () => partie.type === 'duel' && (partie.phase === 'jeu' || partie.phase === 'presentation');
const poseInvite = {};
// Invité : pas de physique, on suit l'état envoyé par l'hôte (fantômes lissés)
function majInvite(dt) {
  const A = partie.ami;
  if (DUEL_RESEAU_AVANT && partie.phase === 'jeu') minuteurs(dt, !!partie.lachees);
  const e = A.lecture?.dernier?.m;
  if (!e) return;
  // Résultat connu par l'état de l'hôte : verdict tout de suite ; si le message « fin » n'arrive pas, on conclut seul
  if (e.fin && partie.phase === 'jeu') {
    if (!A.verdictVu) { A.verdictVu = true; A.reste = e.fin.reste; partie.resultat = { gagne: inverse(e.fin.gagneHote), reste: e.fin.reste }; ui.finDuel?.(inverse(e.fin.gagneHote)); A.finAuto = performance.now() + PARTIE.dureeFinDuel + 1500; } // 7/12 : attend l'animation entière (avant : 3 s, coupait la fin)
    else if (performance.now() > A.finAuto) { A.reste = e.fin.reste; finDuelAmi(inverse(e.fin.gagneHote)); return; }
  }
  const lecture = lireInstantanes(A.lecture, performance.now());
  if (!lecture) return;
  const { s0, s1, k, cible } = lecture;
  for (const v1 of s1.m.t) {
    const precedent = s0 === s1 ? v1 : s0.m.t.find(v => v[0] === v1[0] && v[1] === v1[1]);
    if (!DUEL_RESEAU_AVANT && (!precedent && k < 1 || cible < s0.h)) continue;
    const { x, z, ratio, tombe, ix, iz } = echantillonToupie(precedent || v1, v1, lecture, poseInvite, DUEL_RESEAU_AVANT);
    const [campHote, i] = v1;
    const camp = campHote === 'joueur' ? 'adverse' : 'joueur', cle = camp + i;
    let f = A.fantomes.get(cle);
    if (!f) {
      const reserve = DUEL_RESEAU_AVANT ? A.prepares : partie.reserve;
      f = reserve?.[camp]?.shift() || creerFantome(A, camp);
      f.mesh.racine.visible = true;
      lancerToupie(f, -x, -z, 0, -1, 0.5);
      A.fantomes.set(cle, f);
      partie.lachees = true; if (camp === 'adverse') partie.botLance = true; // la caméra suit le duel
      (camp === 'joueur' ? partie.mesToupies : partie.sesToupies).push(f);
    }
    // traînée de feu redessinée ici (visuelle) : l'hôte n'envoie pas chaque flamme
    if (f.s.feu && !tombe && f.__px != null) { f.__fd = (f.__fd || 0) + Math.hypot(-x - f.__px, -z - f.__pz); if (f.__fd > 0.03) { f.__fd = 0; flammeFx(-x, -z, f.s.rayon * 0.9, f.s.feuDuree); } }
    f.__px = -x; f.__pz = -z;
    f.x = -x; f.z = -z; f.vx = 0; f.vz = 0;
    f.rotation = ratio * f.rotationMax; f.tombe = tombe;
    f.mesh.racine.position.set(f.x, 0, f.z);
    f.mesh.racine.visible = !tombe;
    f.mesh.inclinaison.rotation.set(-ix, 0, -iz);
    f.mesh.rotor.rotation.y += dt * (6 + 30 * ratio);
    majLamesDeployees(f, v1[10] ?? ouvertureLames(f)); // 27/12 : lames ouvertes comme chez l'hôte
    majCharge(f, tombe ? false : v1[11] | 0); // 27/12 : Amplification, même niveau que chez l'hôte (27/12 soir : nombre de charges)
  }
  majPouvoirsFx(dt); majFlammesFx(dt);
  for (const [id, l] of A.lasers || []) { l.t += dt; if (l.t >= l.duree) { casserLaser(l.g, false); A.lasers.delete(id); } else pulserLaser(l.g, Math.min(1, l.duree - l.t), dt); }
}

// Hôte d'un duel entre humains : chaque effet (éclair, laser, toile) est aussi envoyé à l'invité
relaisFx.f = (k, d) => { if (partie.ami?.hote && partie.type === 'duel' && partie.phase === 'jeu') partie.ami.envoyer({ type: 'fx', k, d }); };
// 28/12 : critique d'un pouvoir en duel (éclair, laser, feu) ou d'une toile : le même 💥 que les coups critiques, relayé à l'invité (l'hôte calcule tout).
// Le feu tire souvent : au plus un 💥 par cible toutes les 0,6 s (temps réel), rien de nouveau n'est créé (popup existant).
const dernierCritFeu = new Map(), critFeuAffiche = cle => { // cle : un gobelin (noté sur lui) ou le camp de la toupie brûlée
  const t = performance.now() / 1000, avant = typeof cle === 'object' ? cle.critFeuVu : dernierCritFeu.get(cle);
  if (t - (avant ?? -9) < 0.6) return false; if (typeof cle === 'object') cle.critFeuVu = t; else dernierCritFeu.set(cle, t); return true; };
// 30/12 (Louis : « voir les dégâts qu'on inflige, même contre les gobelins », comme à l'entraînement) : chaque coup, éclair, laser ou paquet de feu de NOS toupies
// affiche ses dégâts sous le gobelin (l'argent du gobelin écrasé reste au-dessus). Avant (« 💥 CRITIQUE » seul) : globalThis.__SANS_DEGATS_GOBELINS = true
const nbDegats = n => { const s = Math.max(0.1, n).toFixed(1); return langue === 'fr' ? s.replace('.', ',') : s; };
function montrerDegatsGobelin(c, t, degats, crit) {
  if (globalThis.__SANS_DEGATS_GOBELINS || partie.type !== 'cafards' || t?.camp !== 'joueur' || !(degats > 0)) return false;
  popup(`${crit ? '💥 ' : ''}${nbDegats(degats)}`, c.x, c.z + 0.035, crit ? 'crit degat-gobelin' : 'degat-gobelin'); return true;
}
critPouvoirFx.f = (x, z, source, camp) => {
  if (source === 'feu' && !critFeuAffiche(camp ?? 'toupie')) return;
  popup('💥 CRITIQUE', x, z, 'crit'); relaisFx.f?.('crit', { x, z });
};
// Invité : toupies « fantômes » créées AVANT le lancer (créer les maillages en plein duel faisait un à-coup)
function creerFantome(A, camp) {
  const j = camp === 'joueur' ? partie.moi : A.joueur;
  const f = creerToupieJeu(j.equipe, j.niveaux, camp, j.nivPieces, { duel: true, skins: j.skins || [] });
  f.mesh.racine.visible = false; return f;
}
function preparerFantomes(A) {
  A.prepares = { joueur: [], adverse: [] };
  for (const camp of ['joueur', 'adverse']) {
    const j = camp === 'joueur' ? partie.moi : A.joueur, n = statsToupie(j.equipe, j.niveaux, j.nivPieces).toupies || 1;
    for (let i = 0; i < n; i++) A.prepares[camp].push(creerFantome(A, camp));
  }
}
// Invité : effets reçus de l'hôte (en miroir, camps inversés), joués avec les mêmes visuels (pouvoirsFx.js)
const campInverse = c => (c === 'joueur' ? 'adverse' : c === 'adverse' ? 'joueur' : c);
function effetRecu(A, m) {
  const d = m.d; const n = (globalThis.__fxRecus ||= {}); n[m.k] = (n[m.k] || 0) + 1; // compteur pour les tests (effets vus par l'invité)
  if (m.k === 'e') eclairFx({ x: -d.ax, z: -d.az }, { x: -d.bx, z: -d.bz });
  else if (m.k === 'j') jetToile({ x: -d.dx, z: -d.dz }, -d.x, -d.z, campInverse(d.camp), 0.3, () => poserToile(-d.x, -d.z, d.r, d.vie, campInverse(d.camp), 0));
  else if (m.k === 'l') (A.lasers ||= new Map()).set(d.id, { g: creerLaser({ x: -d.a.x, z: -d.a.z }, { x: -d.b.x, z: -d.b.z }), t: 0, duree: d.duree }); // (6/12 : en multijoueur, la liste n'existait pas → aucun laser)
  else if (m.k === 'crit') popup('💥 CRITIQUE', -d.x, -d.z, 'crit'); // 28/12 : critique d'un pouvoir, calculé par l'hôte
  else if (m.k === 'pouce') effetPouceEn(-d.x, -d.z); // 26/12 : Coup de pouce (le sien ou le mien, calculé par l'hôte)
  else if (m.k === 'lc') { const l = A.lasers?.get(d.id); if (l) { casserLaser(l.g, d.eclate); A.lasers.delete(d.id); } }
  else if (m.k === 'p') { let w = null, bd = 0.05; for (const o of toiles) { const q = Math.hypot(o.x + d.x, o.z + d.z); if (q < bd && !o.prise) { bd = q; w = o; } } if (w) { w.prise = { x: -d.tx, z: -d.tz }; w.used = true; } }
}

// Duel entre amis : on attend que les deux aient fini leurs lancers et leur boutique (les améliorations achetées
// sont échangées pour que chacun voie la vraie toupie de l'autre), puis l'hôte donne le départ
// Plateau vidé pendant une ATTENTE (7/12, Louis : « bug d'affichage entre les parties ») : rien n'avance pendant l'attente
// (lasers, toiles et lasers de l'ami ne vieillissent qu'en jeu), donc tout ce que le lancer précédent a laissé restait figé.
// Toupies, lasers, flammes, effets, toiles des toupies et lasers reçus de l'ami ; les cafards (et leurs toiles) restent.
function plateauVide() {
  viderToupies(); partie.mesToupies = []; partie.sesToupies = [];
  viderToilesToupies();
  for (const [, l] of partie.ami?.lasers || []) casserLaser(l.g, false);
  partie.ami?.lasers?.clear?.();
}
// ---------------------------------------------------------------- Multijoueur (multi.js)
function attendreDuelMulti() {
  partie.phase = 'attente'; lanceur.actif = false;
  plateauVide();
  ui.minuteur?.('⏳ En attente des autres joueurs…', false);
  partie.multi.pret();
}
export function afficherAttente(texte) { if (partie.phase === 'attente') ui.minuteur?.(texte, false); }
export function conclureDuelMulti(bilan) { partie.phase = 'bilan'; lanceur.actif = false; const x = argentDuel(partie.moi, bilan.gagne); partie.argent += x; noterArgent(partie, 'duel', x); terminerManche(bilan); }
function attendreDuelAmi() {
  const A = partie.ami;
  partie.phase = 'attente'; lanceur.actif = false;
  plateauVide();
  A.moiPret = true;
  A.envoyer({ type: 'pret-duel', niveaux: partie.moi.niveaux, aug: partie.moi.aug });
  ui.minuteur?.(`⏳ En attente de ${A.joueur.nom} (il finit ses lancers)…`, false);
  if (A.hote) tenterDuelAmi();
}
function tenterDuelAmi() {
  const A = partie.ami;
  if (!A?.hote || !A.moiPret || !A.luiPret || partie.phase !== 'attente') return;
  A.moiPret = A.luiPret = false; A.go = true;
  A.envoyer({ type: 'go-duel', niveaux: partie.moi.niveaux, aug: partie.moi.aug });
  commencerManche();
}

// Verdict vu par l'invité (null = égalité, valable pour les deux)
const inverse = g => (g == null ? null : !g);
// Fin d'un duel entre amis (gagne : vu de CE joueur) : vies, puis bilan et boutique comme d'habitude
function finDuelAmi(gagne) {
  const A = partie.ami;
  if (partie.phase === 'bilan' && !A.hote) return;
  partie.phase = 'bilan'; lanceur.actif = false;
  if (A.hote) { // envoyé 3 fois : un message perdu sur le relais ne doit pas bloquer l'invité
    const m = { type: 'fin', gagneHote: gagne, reste: partie.resultat?.reste ?? null };
    A.envoyer(m); setTimeout(() => partie.ami === A && A.envoyer(m), 500); setTimeout(() => partie.ami === A && A.envoyer(m), 1500);
  } else if (!A.verdictVu) ui.finDuel?.(gagne);
  if (partie.multi) { partie.multi.finDuel(gagne); return; } // multijoueur : l'hôte de la partie tranche les vies
  const deg = degatsPV(A.hote ? partie.resultat?.reste : A.reste, etape());
  // augmentes : chacun connaît celles de l'autre (envoyées avec « pret-duel » / « go-duel ») et fait le même calcul
  const rA = gagne !== false ? infliger(gagne === true ? partie.moi : null, A.joueur, deg) : null; // null = égalité : les deux perdent
  const rM = gagne !== true ? infliger(gagne === false ? A.joueur : null, partie.moi, deg) : null;
  { const x = argentDuel(partie.moi, gagne); partie.argent += x; noterArgent(partie, 'duel', x); }
  terminerManche({ type: 'duel', gagne, adversaire: A.joueur.nom, degats: gagne === true ? rA.degats : rM ? rM.degats : deg, notesAug: rM?.notes || [], contacts: partie.contacts, duree: partie.chrono });
}

// ---------------------------------------------------------------- Entraînement : un mannequin immobile à vie infinie
// On lance autant qu'on veut ; chaque coup affiche ses dégâts ; ni chrono, ni boutique, ni adversaire.
export function demarrerEntrainement(equipe, nivPieces, bureau = 'bois', skins = []) {
  nouvellePartie(equipe, { nivPieces, bureau, skins });
  partie.mode = 'entrainement';
  partie.entrainement = { lancer: 0, coups: 0, meilleur: 0, meilleurLancer: 0, lancers: 0 };
  partie.joueurs = [partie.moi];
  commencerManche();
}
function mancheEntrainement() {
  Object.assign(partie, { annonceMortSubite: false, resultat: null, chrono: 0, tues: 0, attenteRelance: 0, tempsLancer: 0, depuisLancer: 0, acceleration: 1, horloge: null,
    monLancer: null, sonLancer: null, lachees: false, type: 'cafards' });
  viderToupies(); partie.mesToupies = []; partie.sesToupies = [];
  choisirTerrain(null); decorTerrain(null); modeDuel(false); railAdverse.visible = false;
  if (!cafards.some(c => c.t.fixe)) { viderCafards(); viderTaches(); ajouterCafard({ vieBase: 1, type: 'mannequin', x: 0, z: -0.12 }); }
  partie.entrainement.lancer = 0; partie.entrainement.coups = 0;
  partie.lancers = 1; partie.phase = 'jeu';
  activerLanceur(); lanceur.zoneParfait = mesStats().parfait;
  ui.entrainement?.(partie.entrainement);
}
function finLancerEntrainement() {
  const E = partie.entrainement;
  E.lancers++; E.meilleurLancer = Math.max(E.meilleurLancer, E.lancer);
  ui.entrainement?.(E, true);
  partie.phase = 'bilan';
  setTimeout(() => { if (partie.entrainement === E && partie.active) commencerManche(); }, 900);
}

// Effet de victoire d'un set complet (4 pièces de toupie, même famille de skin) : purement visuel
function victoireSet(toupiesGagnantes) {
  const t = toupiesGagnantes.find(x => x.famSet);
  if (!t) return;
  const e = EFFETS[t.famSet];
  for (let k = 0; k < 4; k++) setTimeout(() => { for (const c of e.couleurs) etincelles(t.x, t.z, 10, c, 2.2); }, k * 180);
  popup(`✨ Set ${FAMILLES[t.famSet].nom} !`, t.x, t.z, 'dore');
}

// ---------------------------------------------------------------- Mêlée (multijoueur, bots au choix) : tous dans la même arène
// Bots (8/12) : l'arbitre choisit leur lancer dès le début de la mêlée (depuis leur part du bord, vers le centre, selon leur habileté).
// Chaque joueur lance depuis SA part du bord (360° / nombre de joueurs) ; chacun se voit en bas (repère tourné de theta).
// L'ARBITRE (un des joueurs) calcule la physique de toutes les toupies et envoie l'état 10 fois/s ; à la fin, l'ordre des
// chutes décide : la moitié tombée la première perd ses vies (comme un duel : la moitié des joueurs perd à chaque étape).
const tourner = (x, z, a) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
const versGlobal = (l, a) => { const [x, z] = tourner(l.x, l.z, a), [dx, dz] = tourner(l.dx, l.dz, a); return { x, z, dx, dz, puiss: l.puiss }; };
const joueurId = id => (id === partie.melee.moiId ? partie.moi : partie.joueurs.find(j => j.id === id));
function debutMelee() {
  const M = partie.melee;
  viderCafards(); viderTaches();
  partie.adversaire = { nom: `Mêlée à ${M.N}`, bureau: partie.moi.bureau, equipe: partie.moi.equipe, niveaux: {}, nivPieces: partie.moi.nivPieces };
  partie.terrainDuel = { terrain: null, de: null }; partie.chezMoi = true;
  appliquerBureau(partie.moi.bureau);
  choisirTerrain(null); decorTerrain(null, true); modeDuel(true);
  angleRail(Math.PI / M.N); majRail(Math.PI / M.N); // ma part du bord
  railAdverse.visible = false;
  Object.assign(M, { lancers: {}, chutes: {}, parId: {}, etat: null, fantomes: new Map(), fin: null, tEnvoi: 0 });
  partie.pouceEnvoye = false; partie.pouceBots = [];
  if (!DUEL_PRECHARGE_AVANT) prechargerDuel(M.ids.map(id => [joueurId(id), id === M.moiId ? 'joueur' : id])); // 27/12 : pas d'écran VS ici, compilées pendant qu'on vise
  if (M.autorite) M.ids.forEach((id, k) => { const b = joueurId(id); if (!b?.bot) return;
    const xm = Math.min(RAIL_XMAX * 0.8, railZ(0) * Math.tan(Math.PI / M.N) * 0.7), x = (Math.random() * 2 - 1) * xm, z = railZ(x) * 0.92;
    const { tx, tz, puiss } = lancerDuelBot(b, null); // repère du bot : il est « en bas » comme un joueur, il vise le centre
    M.lancers[id] = versGlobal({ x, z, dx: tx - x, dz: -tz - z, puiss }, M.angles[k]); });
  partie.lancers = 1; partie.phase = 'jeu';
  activerLanceur(true); lanceur.zoneParfait = mesStats().parfait;
  ui.manche?.();
}
function lancerMelee(l) {
  const M = partie.melee, g = versGlobal(l, M.theta);
  if (M.autorite) recevoirLancerMelee(M.moiId, g); else M.envoyer(M.autoriteId, { type: 'm-lancer', e: M.e, ...g });
}
function recevoirLancerMelee(id, g) {
  const M = partie.melee;
  if (!M || partie.lachees) return;
  M.lancers[id] = { x: g.x, z: g.z, dx: g.dx, dz: g.dz, puiss: g.puiss };
  if (M.ids.every(i => M.lancers[i])) lacherMelee();
}
// Toutes les toupies partent ensemble (un retardataire part tout droit depuis le milieu de sa part du bord)
function lacherMelee() {
  const M = partie.melee;
  if (!M || partie.lachees) return;
  partie.lachees = true; partie.sesToupies = [];
  M.ids.forEach((id, k) => {
    const j = joueurId(id); if (!j) return;
    let l = M.lancers[id];
    if (!l) { const a = M.angles[k]; const [x, z] = tourner(0, railZ(0) * 0.92, a), [dx, dz] = tourner(0, -1, a); l = { x, z, dx, dz, puiss: 0.55 }; }
    const ts = lancerGroupe(j, id === M.moiId ? 'joueur' : id, l.x, l.z, l.dx, l.dz, l.puiss);
    M.parId[id] = ts;
    if (id === M.moiId) partie.mesToupies = ts; else partie.sesToupies.push(...ts);
    if (j.bot) prevoirPouceBot(j, ts, () => Object.entries(M.parId).filter(([i]) => i !== id).flatMap(([, l]) => l));
  });
  partie.botLance = true;
  sfx.lancer(0.9); ui.minuteur?.('', false);
}
function majMelee(dt) {
  const M = partie.melee;
  if (!M.autorite) return majMeleeInvite(dt);
  if (partie.phase !== 'jeu') { majToupies(dt, rappels); return; }
  majToupies(dt, rappels);
  pouceBots(dt);
  minuteurs(dt, partie.mesToupies.length > 0);
  if (!partie.lachees || M.fin) return;
  partie.chrono += dt;
  const now = performance.now();
  if (now - M.tEnvoi > 100) {
    M.tEnvoi = now;
    const t = [];
    for (const [id, ts] of Object.entries(M.parId)) ts.forEach((o, i) => { if (o.lancee) t.push([id, i, +o.x.toFixed(4), +o.z.toFixed(4), +(o.rotation / o.rotationMax).toFixed(3), o.tombe ? 1 : 0, +ouvertureLames(o).toFixed(3), o.charge | 0]); });
    M.envoyer('tous', { type: 'm-etat', e: M.e, t });
  }
  for (const [id, ts] of Object.entries(M.parId)) if (M.chutes[id] == null && !ts.some(enJeu)) M.chutes[id] = partie.chrono;
  const debout = M.ids.filter(id => M.chutes[id] == null), derniere = Math.max(0, ...Object.values(M.chutes));
  if ((debout.length <= 1 && partie.chrono - derniere >= PARTIE.fenetreEgalite) || partie.chrono > PARTIE.dureeMaxDuel) {
    const force = id => (M.parId[id] || []).reduce((a, o) => Math.max(a, enJeu(o) ? o.rotation / o.rotationMax : 0), 0);
    const tc = id => M.chutes[id] ?? Infinity;
    const ordre = [...M.ids].sort((a, b) => (tc(a) === tc(b) ? force(b) - force(a) : tc(b) - tc(a))); // du dernier debout au premier tombé
    const perdants = ordre.slice(ordre.length - Math.floor(M.ids.length / 2));
    const d = { type: 'm-fin', e: M.e, ordre, perdants, reste: resteCamp(M.parId[ordre[0]] || []) };
    window.__tc2Melee = { chrono: +partie.chrono.toFixed(2), chutes: { ...M.chutes }, debout, ordre }; // pour les tests
    M.envoyer('tous', d); setTimeout(() => M.envoyer('tous', d), 500); setTimeout(() => M.envoyer('tous', d), 1500);
    M.rapporter(d);
    finMelee(d);
  }
}
// Les autres joueurs : pas de physique, on affiche l'état de l'arbitre (tourné pour que chacun se voie en bas)
function majMeleeInvite(dt) {
  const M = partie.melee;
  if (partie.phase === 'jeu') minuteurs(dt, partie.mesToupies.length > 0);
  if (partie.lachees) partie.chrono += dt;
  const e = M.etat;
  if (!e) return;
  const nouvelEtat = e !== M.etatVu; M.etatVu = e;
  for (const [id, i, x, z, ratio, tombe, ouverture, charge] of e.t) {
    const cle = id + '|' + i, [lx, lz] = tourner(x, z, -M.theta);
    let f = M.fantomes.get(cle);
    if (!f) {
      const j = joueurId(id); if (!j) continue;
      f = partie.reserve?.[id === M.moiId ? 'joueur' : id]?.shift() || creerToupieJeu(j.equipe, j.niveaux, id === M.moiId ? 'joueur' : id, j.nivPieces, { duel: true, skins: j.skins || [] });
      f.mesh.racine.visible = true;
      lancerToupie(f, lx, lz, 0, -1, 0.5);
      M.fantomes.set(cle, f);
      partie.lachees = true; partie.botLance = true;
      (id === M.moiId ? partie.mesToupies : partie.sesToupies).push(f);
    }
    const k = 1 - Math.exp(-18 * dt);
    f.x += (lx - f.x) * k; f.z += (lz - f.z) * k;
    f.rotation = ratio * f.rotationMax; f.tombe = tombe;
    f.mesh.racine.position.set(f.x, 0, f.z);
    f.mesh.racine.visible = !tombe;
    f.mesh.rotor.rotation.y += dt * (6 + 30 * ratio);
    majLamesDeployees(f, ouverture ?? ouvertureLames(f)); // 27/12 : Lames déployables
    majCharge(f, tombe ? false : charge | 0); // 27/12 : Amplification (27/12 soir : nombre de charges)
    if (nouvelEtat && !globalThis.__ETINCELLES_AVANT) etincellesMeleeInvite(M, f, id, ratio, tombe);
  }
}
// 26/12 : l'invité de la mêlée n'a pas de physique. Un choc se reconnaît à une perte de rotation plus forte que l'usure,
// toupie adverse collée : étincelles entre les deux (rien de neuf sur le réseau, rien de changé au jeu).
function etincellesMeleeInvite(M, f, id, ratio, tombe) {
  const baisse = f.ratioVu == null ? 0 : f.ratioVu - ratio; f.ratioVu = ratio;
  const usure = f.usureVue ?? 0; f.usureVue = usure + (Math.max(0, Math.min(baisse, 0.01)) - usure) * 0.3;
  if (tombe || baisse - usure < 0.004 || performance.now() - (f.chocVu || 0) < 120) return;
  let o = null, dmin = Infinity;
  for (const [cle, g] of M.fantomes) { if (g === f || g.tombe || cle.startsWith(id + '|')) continue; const d = Math.hypot(g.x - f.x, g.z - f.z); if (d < dmin) { dmin = d; o = g; } }
  if (!o || dmin > (f.s.rayon + o.s.rayon) * 1.35 + 0.01) return;
  f.chocVu = performance.now();
  const k = o.s.rayon / (f.s.rayon + o.s.rayon);
  etincellesChoc(o.x + (f.x - o.x) * k, o.z + (f.z - o.z) * k, f.x - o.x, f.z - o.z, 100 * (baisse - usure), 'normal');
}
function finMelee(d) {
  const M = partie.melee;
  if (!M || M.fin) return;
  M.fin = d;
  const gagne = !d.perdants.includes(M.moiId), rang = d.ordre.indexOf(M.moiId) + 1;
  partie.resultat = { gagne, reste: d.reste, melee: d.ordre[0] };
  for (const ts of Object.values(M.parId)) for (const o of ts) if (enJeu(o)) { o.fige = true; o.rotFige = o.rotation; } // image figée
  ralentir(0.25, 0.6);
  ui.finDuel?.(gagne);
  ui.minuteur?.(`🌪️ Tu finis ${rang === 1 ? '1er' : rang + 'e'} sur ${M.N}${gagne ? ' : tu gardes tes vies' : ' : tu perds des vies'}`, false);
  setTimeout(() => { if (partie.melee === M) { partie.phase = 'attente'; partie.multi?.finDuel(gagne); } }, 2200);
}
// Messages de la Mêlée (multi.js)
export function messageMelee(de, d) {
  const M = partie.melee;
  if (!M || d.e !== M.e) return;
  if (d.type === 'm-lancer' && M.autorite) recevoirLancerMelee(de, d);
  else if (d.type === 'm-etat' && !M.autorite) M.etat = d;
  else if (d.type === 'm-fin') finMelee(d);
  else if (d.type === 'm-pouce' && M.autorite && partie.lachees && !M.fin && Number.isFinite(d.dx) && Number.isFinite(d.dz) && Math.abs(d.dx) < 10 && Math.abs(d.dz) < 10) {
    if (coupDePouce(M.parId[de], d.dx, d.dz)) effetPouce(M.parId[de]); // 26/12 : l'arbitre applique le Coup de pouce d'un joueur (une fois par lancer)
  }
}

// ---------------------------------------------------------------- Coup de pouce (26/12, Louis)
// Une fois par lancer, un geste relance ses toupies debout dans une direction (physics.js, coupDePouce). Celui qui calcule la
// physique l'applique : moi (gobelins, duel contre un bot, hôte d'un duel entre amis, arbitre d'une mêlée) ; sinon on l'envoie.
// Sans : globalThis.__SANS_COUP_DE_POUCE = true (ni geste, ni stat, ni bots).
const pouceDistant = () => (partie.ami && !partie.ami.hote && partie.type === 'duel') || (partie.melee && !partie.melee.autorite);
const poucesPermis = mes => Math.max(1, ...mes.filter(enJeu).map(t => t.s?.pouces || 1)); // 30/12 : gestes par lancer (1, ou 2 avec la Couronne à deux réacteurs)
// Gestes restants et gestes du lancer, pour le repère 👆
export function poucesRestants() {
  const mes = (partie.mesToupies || []).filter(enJeu), total = poucesPermis(mes);
  return { total, reste: Math.max(0, pouceDistant() ? total - (+partie.pouceEnvoye || 0) : Math.max(0, ...mes.map(t => (t.s?.pouces || 1) - (t.poucesFaits || 0)))) };
}
export function pouceDispo() {
  if (globalThis.__SANS_COUP_DE_POUCE || !partie.active || partie.phase !== 'jeu' || partie.resultat || partie.melee?.fin) return false;
  const mes = partie.mesToupies || [];
  if (pouceDistant()) return (+partie.pouceEnvoye || 0) < poucesPermis(mes) && mes.some(enJeu); // pouceEnvoye : nombre de gestes envoyés
  return mes.some(t => enJeu(t) && !t.fige && !t.pouceFait);
}
// Le repère 👆 : visible pendant que mes toupies tournent ; « utilisé » une fois le geste fait
export const pouceEtat = () => {
  if (globalThis.__SANS_COUP_DE_POUCE || !partie.active || partie.phase !== 'jeu' || !(partie.mesToupies || []).some(enJeu)) return null;
  return pouceDispo() ? 'dispo' : 'utilise';
};
// (dx, dz) : direction du geste sur le plateau, dans le repère affiché
export function utiliserPouce(dx, dz) {
  if (!pouceDispo() || !Number.isFinite(dx) || !Number.isFinite(dz) || Math.hypot(dx, dz) < 1e-6) return false;
  const n = Math.hypot(dx, dz); dx /= n; dz /= n;
  if (partie.ami && !partie.ami.hote && partie.type === 'duel') { // invité : l'hôte applique (effet renvoyé par l'hôte)
    partie.pouceEnvoye = (+partie.pouceEnvoye || 0) + 1; partie.ami.envoyer({ type: 'pouce', dx: +dx.toFixed(4), dz: +dz.toFixed(4) }); sfx.pouce?.(); return true;
  }
  if (partie.melee) {
    const M = partie.melee, [gx, gz] = tourner(dx, dz, M.theta);
    if (!M.autorite) { partie.pouceEnvoye = (+partie.pouceEnvoye || 0) + 1; M.envoyer(M.autoriteId, { type: 'm-pouce', e: M.e, dx: +gx.toFixed(4), dz: +gz.toFixed(4) }); effetPouce(partie.mesToupies); return true; }
    if (coupDePouce(partie.mesToupies, gx, gz)) { effetPouce(partie.mesToupies); return true; }
    return false;
  }
  if (!coupDePouce(partie.mesToupies, dx, dz)) return false;
  effetPouce(partie.mesToupies);
  return true;
}
function effetPouceEn(x, z) { etincelles(x, z, 12, 0x9fe8ff, 1.2); popup('👆', x, z - 0.05, 'pouce'); sfx.pouce?.(); }
function effetPouce(liste) { for (const t of liste || []) if (enJeu(t)) effetPouceEn(t.x, t.z); }
// Bots : un geste crédible, ni parfait ni instantané. Au bout de 1 à 3 s, s'il y gagne (sa toupie a ralenti), il relance vers
// la toupie ennemie la plus proche, avec une erreur de visée qui dépend de son habileté. Les moins habiles l'oublient parfois.
// 28/12 (Louis) : le geste a un sens, selon les stats des deux toupies : forcer le choc s'il l'avantage, l'éviter sinon (src/decisionPouce.js, docs/DECISION-POUCE.md).
// Un plan par lancer (oubli, erreur, réaction), puis une décision toutes les 0,1 s de jeu tant que le geste n'est pas fait. Duel et mêlée seulement :
// contre les gobelins, les bots n'ont pas de vraie toupie (jouerLancerBot, bots.js).
const DECISION_POUCE_AVANT = () => !!(globalThis.__DECISION_POUCE_AVANT_28_12 || globalThis.__POUCE_AVANT_27_12); // Ancien geste (vers la toupie la plus proche, au bout de 1 à 3 s) : globalThis.__DECISION_POUCE_AVANT_28_12 = true
const PAS_DECISION_POUCE = 0.1, DELAI_2E_POUCE = 0.8; // s : le temps de relever le doigt et de regarder avant le 2e geste
function prevoirPouceBot(b, ts, cibles) {
  if (globalThis.__SANS_COUP_DE_POUCE || !b || !ts?.length) return;
  const h = Math.min(1, Math.max(0, b.habilete ?? 0.5));
  if (!DECISION_POUCE_AVANT()) {
    const plan = planPouce(h, Math.random), L = partie.pouceBots ||= [];
    if (!plan.oublie) L.push({ b, ts, cibles, plan, temps: 0, dans: PAS_DECISION_POUCE * (1 + (L.length % 6) / 6) }); // décalés : en mêlée, les bots ne calculent pas tous sur la même image
    return;
  }
  if (Math.random() > 0.35 + 0.6 * h) return; // il n'y pense pas à chaque lancer
  (partie.pouceBots ||= []).push({ b, ts, cibles, t: 1 + Math.random() * 2, h, attente: 0 });
}
// 27/12 : les élans s'additionnent. Pour aller vers (cx, cz) (unitaire), le bot choisit le geste u tel que vitesse + élan × u pointe vers la cible :
// il annule d'abord sa vitesse de côté, puis met le reste vers la cible. Si l'élan ne suffit pas (toupie trop rapide dans une
// autre direction), il tourne sa toupie au plus près de la cible (tangente : le plus grand virage possible avec cet élan).
function viserPouce(t, cx, cz) {
  const a = poussee(t); if (a < 1e-6) return [cx, cz];
  const vp = t.vx * cx + t.vz * cz, qx = t.vx - vp * cx, qz = t.vz - vp * cz, q = Math.hypot(qx, qz), v = Math.hypot(t.vx, t.vz);
  if (q < a) { const lam = vp + Math.sqrt(a * a - q * q); if (lam > 1e-9) return [(lam * cx - t.vx) / a, (lam * cz - t.vz) / a]; } // vitesse après = lam × cible
  const ang = Math.asin(Math.min(1, a / v)), si = Math.sin(ang) * (Math.sign(t.vx * cz - t.vz * cx) || 1), co = Math.cos(ang);
  const ux = t.vx / v, uz = t.vz / v, m = Math.sqrt(Math.max(0, v * v - a * a));
  return [((ux * co - uz * si) * m - t.vx) / a, ((ux * si + uz * co) * m - t.vz) / a];
}
function pouceBots(dt) {
  const L = partie.pouceBots; if (!L?.length || partie.resultat) return;
  for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i];
    if (p.plan) {
      p.temps += dt; p.dans -= dt; if (p.dans > 0) continue;
      p.dans = Math.max(0, p.dans + PAS_DECISION_POUCE);
      const mes = p.ts.filter(t => enJeu(t) && !t.fige && !t.pouceFait);
      if (!mes.length) { L.splice(i, 1); continue; } // tombée, ou geste déjà fait
      const d = decisionPouce({ mes, cibles: (p.cibles() || []).filter(t => enJeu(t) && !t.fige), duel: true, temps: p.temps, plan: p.plan });
      if (!d) continue; // il garde son geste
      if (coupDePouce(p.ts, d.dx, d.dz)) effetPouce(p.ts);
      if (p.ts.some(t => enJeu(t) && !t.fige && !t.pouceFait)) p.dans = Math.max(p.dans, DELAI_2E_POUCE); else L.splice(i, 1); // 30/12 : il lui reste un geste (Couronne à deux réacteurs)
      continue;
    }
    p.t -= dt; if (p.t > 0) continue;
    const miennes = p.ts.filter(t => enJeu(t) && !t.fige && !t.pouceFait);
    if (!miennes.length) { L.splice(i, 1); continue; }
    const ratio = Math.min(...miennes.map(t => Math.hypot(t.vx, t.vz) / Math.max(1e-6, t.vPouce0 || t.s.vitesse)));
    p.attente += dt;
    if (globalThis.__POUCE_AVANT_27_12 && ratio > Math.min(1, miennes[0].s.pouce || 0) * 0.9 && p.attente < 4) continue; // il attend que ça vaille le coup (4 s au plus) ; 27/12 : plus besoin (les élans s'additionnent)
    const cx = miennes.reduce((a, t) => a + t.x, 0) / miennes.length, cz = miennes.reduce((a, t) => a + t.z, 0) / miennes.length;
    let best = null, bd = Infinity; for (const c of p.cibles() || []) if (enJeu(c)) { const d = Math.hypot(c.x - cx, c.z - cz); if (d < bd) { bd = d; best = c; } }
    L.splice(i, 1);
    if (!best) continue;
    const err = (1 - p.h) * 0.6 * (Math.random() - 0.5); // erreur d'angle (radians)
    const a = Math.atan2(best.z - cz, best.x - cx) + err;
    const [ux, uz] = globalThis.__POUCE_AVANT_27_12 ? [Math.cos(a), Math.sin(a)] : viserPouce(miennes[0], Math.cos(a), Math.sin(a));
    if (coupDePouce(p.ts, ux, uz)) effetPouce(p.ts);
  }
}
