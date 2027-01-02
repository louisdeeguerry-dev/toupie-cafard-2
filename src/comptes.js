// 23/12 (Louis, sortie publique : « une fois arrivé sur le site, il faut qu'on crée un compte pour pouvoir, quand on revient, rester
// connecté et garder notre progression ») : comptes joueurs (Supabase) et sauvegarde en ligne.
// - Configuration vide (src/comptes-config.js) : RIEN ne change, le jeu marche comme avant (porteComptes rend la main tout de suite).
// - 24/12 (Louis : « on joue tout de suite et le compte sert à garder sa progression ») : JEU SANS COMPTE par défaut. La partie reste dans le
//   navigateur (joueur = null) ; le compte est proposé après la 1re partie (proposerCompte) et par le bouton de l'accueil (ouvrirCompte), et
//   reprend la progression locale. Ancien écran obligatoire à l'arrivée : globalThis.__COMPTE_OBLIGATOIRE = true.
// - Une fois connecté, on le reste au retour ; session refusée par le serveur : l'écran de connexion revient avant l'accueil.
// - La sauvegarde de save.js reste dans localStorage (copie locale) ; elle est envoyée en ligne, regroupée, après chaque changement.
// - Deux appareils : un numéro de version côté base ; on n'écrase jamais en silence une sauvegarde plus récente (le joueur choisit).
// - Deux comptes sur le même navigateur : la copie locale est marquée du compte (CLE_META), jamais reprise par un autre compte.
// - Panne réseau : on joue sur la copie locale, l'envoi repart au retour du réseau.
// Tests en local seulement (localhost) : localStorage 'tc2-comptes-factices' = '1' → service FACTICE (réponses simulées, pas de réseau),
// 'tc2-factice-hors-ligne' = '1' → panne réseau simulée (cas joués le 23/12 : création, retour connecté, reprise, conflit, changement
// de compte, panne réseau, suppression ; voir PROMPTS.md).
import { comptesConfigures, SUPABASE_URL, SUPABASE_CLE_PUBLIQUE } from './comptes-config.js';
import { pseudoReserve } from './data/pseudos.js'; // 28/12 : « Joueur » + chiffres, réservé aux joueurs sans compte
import { estLocal, CLE_SAUVEGARDE, surSauvegarde, corrigerMonnaie } from './save.js';
import { t, demarrerLangue } from './i18n.js';
import { fusionSucces } from './succes.js';
import { fusionBoitesRang } from './progression.js';
import { fusionRecompensesMois } from './recompensesRang.js'; // 29/12 : récompenses de fin de mois, jamais données deux fois // 25/12 : boîtes de rang du classé, jamais données deux fois
import { fusionCosmetiques } from './cosmetiques.js'; // 2/01 : rien de possédé ne se perd
import { fusionCadeaux } from './cadeaux.js'; // 27/12 : cadeau du lien (?cadeau=insta), jamais donné deux fois
import * as origines from './origines.js'; // 27/12 : journal de progression : lignée, copies écartées, envoi (compte connecté seulement)

const CLE_META = 'toupie-cafard-2-compte'; // { uid, version, enAttente } : à qui est la copie locale, et sa version en ligne
const CLE_SANS_COMPTE = 'toupie-cafard-2-v1-sans-compte'; // progression d'avant les comptes, gardée de côté si le compte avait déjà la sienne
const DELAI_ENVOI = 4000, RELANCE = 30000;
const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const ecrire = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage bloqué */ } };
const brut = k => { try { return localStorage.getItem(k); } catch { return null; } };
const $ = id => document.getElementById(id);

export const factice = () => !comptesConfigures() && estLocal() && brut('tc2-comptes-factices') === '1';
export const comptesActifs = () => comptesConfigures() || factice();

// ---------------------------------------------------------------- Services (même interface : vrai Supabase, ou factice pour les tests)
const erreur = (code, message = code) => Object.assign(new Error(message), { code });

const DELAI_SESSION = 4000;
async function serviceSupabase() {
  if (!window.supabase?.createClient) await new Promise((ok, ko) => { // client officiel supabase-js 2.121.0 (vendor/, MIT), chargé à la demande
    const s = document.createElement('script');
    s.src = 'vendor/supabase.min.js?v=2.121.0'; s.onload = ok; s.onerror = () => ko(erreur('reseau', 'supabase-js introuvable'));
    document.head.appendChild(s);
  });
  // 24/12 : tests en local seulement (localhost) : localStorage 'tc2-test-hors-ligne' = '1' → le vrai service devient injoignable (panne simulée)
  const panne = estLocal() ? (...a) => (brut('tc2-test-hors-ligne') === '1' ? Promise.reject(new TypeError('Failed to fetch (panne simulée)')) : fetch(...a)) : undefined;
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_CLE_PUBLIQUE, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'toupie-cafard-2-session' }, ...(panne ? { global: { fetch: panne } } : {}) });
  const verifier = ({ data, error }) => { if (error) throw erreur(error.code || (error.status ? 'serveur' : 'reseau'), error.message); return data; };
  const qui = u => u && { uid: u.id, email: u.email, pseudo: u.user_metadata?.pseudo || '' };
  return {
    // 24/12 (Louis : « on rentre une seule fois les codes et une fois qu'on est connecté, on reste connecté ») : supabase-js 2.121.0, quand le jeton
    // d'une heure a expiré et que son renouvellement échoue, renvoie session null + une erreur : réseau (AuthRetryableFetchError : la session RESTE
    // dans le stockage), refus du serveur (session effacée par supabase-js), ou renouvellement fait au même moment par un autre onglet
    // (AuthRefreshDiscardedError : on relit). Seul le refus du serveur vaut « pas de session » ; le réseau lève 'reseau' (le jeu continue).
    // Ancien comportement (toute erreur = écran de connexion) : globalThis.__COMPTES_SESSION_STRICTE = true
    async session() {
      if (globalThis.__COMPTES_SESSION_STRICTE) return qui(verifier(await sb.auth.getSession()).session?.user);
      for (let essai = 0; essai < 3; essai++) {
        // supabase-js relance lui-même un renouvellement qui échoue faute de réseau (~18 s mesurées) : au-delà de 4 s, on joue sur la copie locale ; il continue en fond
        const r = await Promise.race([sb.auth.getSession(), new Promise(ok => setTimeout(() => ok(null), DELAI_SESSION))]);
        if (!r) throw erreur('reseau', 'renouvellement trop long');
        const { data, error } = r;
        if (data?.session) return qui(data.session.user);
        if (!error) return null;
        if (window.supabase.isAuthRefreshDiscardedError?.(error)) continue; // un autre onglet vient de renouveler : sa session est dans le stockage
        if (window.supabase.isAuthRetryableFetchError?.(error)) throw erreur('reseau', error.message);
        return null; // refusée par le serveur
      }
      throw erreur('reseau', 'renouvellement concurrent');
    },
    async inscrire(pseudo, email, mdp) {
      if (!verifier(await sb.rpc('pseudo_libre', { p_pseudo: pseudo }))) throw erreur('pseudo_pris');
      const d = verifier(await sb.auth.signUp({ email, password: mdp, options: { data: { pseudo } } }));
      if (!d.session) throw erreur('confirmation'); // confirmation par e-mail activée dans Supabase (elle doit être coupée au début)
      return qui(d.session.user);
    },
    async connecter(email, mdp) { return qui(verifier(await sb.auth.signInWithPassword({ email, password: mdp })).user); },
    async deconnecter() { await sb.auth.signOut({ scope: 'local' }); },
    async jeton() { return (await sb.auth.getSession()).data?.session?.access_token || null; }, // 27/12 : notifications liées au compte (effacées avec lui)
    // 24/12 : sans les relances automatiques de supabase-js (service injoignable au démarrage : le jeu attendait ~8 s au lieu de ~1 s ; on relance déjà nous-mêmes). Ancien : globalThis.__COMPTES_RELANCES_AUTO = true
    async lireSauvegarde() { const q = sb.from('sauvegarde').select('donnees, version').maybeSingle(); const d = verifier(await (globalThis.__COMPTES_RELANCES_AUTO ? q : q.retry(false))); return d && { donnees: d.donnees, version: d.version }; },
    async ecrireSauvegarde(donnees, versionAttendue) { return verifier(await sb.rpc('enregistrer_sauvegarde', { p_donnees: donnees, p_version_attendue: versionAttendue })); },
    async supprimerCompte() { verifier(await sb.rpc('supprimer_mon_compte')); await sb.auth.signOut({ scope: 'local' }).catch(() => {}); },
    // 25/12 : « Mot aux développeurs » (docs/supabase/messages.sql) : 'ok', 'trop_court', 'trop_long' ou 'limite'
    async envoyerMessage(texte, version, langue) { return verifier(await sb.rpc('envoyer_message', { p_texte: texte, p_version: version, p_langue: langue })); },
    // 26/12 : paiements (docs/supabase/achats.sql, supabase/functions/) : fin du pass (ms, 0 = aucun), boîtes payées / remboursées
    async finDePass() { const d = verifier(await sb.rpc('ma_fin_de_pass')); return d ? Date.parse(d) || 0 : 0; },
    async mesAchats() { return verifier(await sb.rpc('mes_achats')); }, // { fin, boites } : total cumulé, rien n'est remis à zéro
    async creerPaiement(produit, accord, langue, piece) { // le jeu n'envoie que le produit et l'accord « pas de remboursement » : le prix est fixé par le serveur
      let fuseau = ''; try { fuseau = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* rien */ } // 26/12 : indice de pays (Belgique)
      const { data, error } = await sb.functions.invoke('paiement-creer', { body: piece ? { produit, piece, accord, langue, fuseau } : { produit, accord, langue, fuseau } });
      if (error?.context?.json) { let d = null; try { d = await error.context.clone().json(); } catch { /* corps illisible */ } if (d?.erreur === 'pays_interdit' || /^marche_[a-z_]+$/.test(d?.erreur || '')) throw erreur(d.erreur); } // 27/12 : refus du marché noir (marche_deja, marche_en_cours…)
      if (error || !data?.url) throw erreur('paiement', error?.message || 'sans adresse'); return data.url;
    },
    async rpc(nom, args = {}) { return verifier(await sb.rpc(nom, args)); }, // 24/12 : parties classées (src/classe.js)
  };
}

// Service factice (local seulement) : la « base » est dans localStorage 'tc2-factice-base', comme un serveur ; la session de cet
// « appareil » dans 'tc2-factice-session'. Mêmes règles que docs/supabase/schema.sql (pseudo unique, versions, taille).
function serviceFactice() {
  const BASE = 'tc2-factice-base', SESSION = 'tc2-factice-session';
  const base = () => lire(BASE) || { comptes: {}, sauvegardes: {} };
  const reseau = async () => { await new Promise(r => setTimeout(r, 120)); if (brut('tc2-factice-hors-ligne') === '1') throw erreur('reseau', 'Failed to fetch (factice)'); };
  const qui = uid => { const c = Object.values(base().comptes).find(x => x.uid === uid); return c && { uid, email: c.email, pseudo: c.pseudo }; };
  // 24/12 : un 2e compte factice dans un autre onglet (tests du classé à plusieurs) : sessionStorage 'tc2-factice-session' prime sur localStorage
  const sess = () => { try { const v = sessionStorage.getItem(SESSION); if (v) return JSON.parse(v); } catch { /* rien */ } return lire(SESSION); };
  return {
    async finDePass() { return 0; }, async mesAchats() { return { fin: null, boites: 0, marche: {} }; }, // pas de paiement en factice
    async creerPaiement() { throw erreur('paiement', 'factice'); },
    async session() { const uid = sess(); return uid ? qui(uid) || null : null; },
    async rpc(nom, args = {}) { await reseau(); if (brut('tc2-factice-muet') === nom) await new Promise(() => {}); /* essais : serveur muet pour cet appel */ const uid = sess(); return (await import('./classeFactice.js')).appeler(nom, args, uid && qui(uid)); }, // faux serveur du classé
    async inscrire(pseudo, email, mdp) {
      await reseau(); const b = base();
      if (pseudoReserve(pseudo)) throw erreur('pseudo_reserve');
      if (Object.values(b.comptes).some(c => c.pseudo.toLowerCase() === pseudo.toLowerCase())) throw erreur('pseudo_pris');
      if (b.comptes[email]) throw erreur('user_already_exists');
      const uid = 'factice-' + Math.random().toString(36).slice(2, 10);
      b.comptes[email] = { uid, email, pseudo, mdp }; ecrire(BASE, b); ecrire(SESSION, uid); return qui(uid);
    },
    async connecter(email, mdp) { await reseau(); const c = base().comptes[email]; if (!c || c.mdp !== mdp) throw erreur('invalid_credentials'); ecrire(SESSION, c.uid); return qui(c.uid); },
    async deconnecter() { ecrire(SESSION, null); },
    async lireSauvegarde() { await reseau(); const uid = lire(SESSION); return base().sauvegardes[uid] || null; },
    async ecrireSauvegarde(donnees, versionAttendue) {
      await reseau(); const b = base(), uid = lire(SESSION), cur = b.sauvegardes[uid];
      if (JSON.stringify(donnees).length > 262144) throw erreur('trop_gros');
      if ((cur?.version || 0) !== versionAttendue) return { ok: false, version: cur?.version || 0 };
      b.sauvegardes[uid] = { donnees, version: versionAttendue + 1 }; ecrire(BASE, b); return { ok: true, version: versionAttendue + 1 };
    },
    async supprimerCompte() {
      await reseau(); const b = base(), uid = lire(SESSION);
      for (const [e, c] of Object.entries(b.comptes)) if (c.uid === uid) delete b.comptes[e];
      delete b.sauvegardes[uid]; ecrire(BASE, b); ecrire(SESSION, null);
      ecrire('tc2-factice-messages', (lire('tc2-factice-messages') || []).filter(m => m.joueur !== uid)); // comme on delete cascade
    },
    // mêmes règles que envoyer_message (messages.sql) ; messages dans localStorage 'tc2-factice-messages'
    async envoyerMessage(texte, version, langue) {
      await reseau(); const uid = lire(SESSION); if (!uid || !qui(uid)) throw erreur('non_connecte');
      if (brut('tc2-factice-sans-messages') === '1') throw erreur('PGRST202', 'Could not find the function public.envoyer_message'); // essai : base sans messages.sql
      const v = nettoyerMessage(texte);
      if (v.length < 5) return 'trop_court';
      if (v.length > 1000) return 'trop_long';
      const tous = lire('tc2-factice-messages') || [], jour = d => new Date(d).toLocaleDateString('fr-CA', { timeZone: 'Europe/Paris' });
      if (tous.filter(m => m.joueur === uid && jour(m.cree_le) === jour(Date.now())).length >= 3) return 'limite';
      tous.push({ joueur: uid, texte: v, version: String(version || '').replace(/[^0-9A-Za-z._+-]/g, '').slice(0, 40) || null,
        langue: String(langue || '').replace(/[^A-Za-z-]/g, '').slice(0, 10) || null, cree_le: Date.now() });
      ecrire('tc2-factice-messages', tous); return 'ok';
    },
  };
}

// Nettoyage du texte, comme envoyer_message (messages.sql) : le compteur et le bouton suivent la longueur que le serveur comptera
const nettoyerMessage = s => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[\x01-\x09\x0B-\x1F\x7F\u200B-\u200F\u2028-\u202E\u2066-\u2069\uFEFF]/g, '')
  .replace(/\n{4,}/g, '\n\n\n').replace(/^[ \n\t]+|[ \n\t]+$/g, '');

// ---------------------------------------------------------------- Synchronisation
let lueEnLigne = false; // 27/12 : la 1re lecture de la sauvegarde en ligne a réussi (cadeau du lien : src/cadeaux.js)
export const cadeauPermis = () => !joueur || lueEnLigne; // sans compte : tout de suite ; compte connecté : après la 1re synchronisation
let service = null, joueur = null, minuteur = 0, envoiEnCours = null, conflitOuvert = false;
const meta = () => lire(CLE_META) || {};
const majMeta = m => ecrire(CLE_META, { ...meta(), ...m });
// 25/12 (Louis : tutoriel redemandé alors qu'il était fait) : quand une copie en remplace une autre, le tutoriel reste fait s'il
// l'est d'un côté ; sa récompense (3 boîtes) n'est donnée qu'une fois par compte : gagnée sans compte et pas encore dans le compte,
// le compte la reçoit. donnees : la copie gardée (objet, ou chaîne JSON) ; autres : celles qu'elle remplace (même compte, ou progression
// SANS compte de ce navigateur ; jamais celle d'un autre compte). Renvoie la copie (modifiée ou non) et s'il faut la renvoyer.
const TUTO_FUSION_AVANT = !!globalThis.__TUTO_FUSION_AVANT;
function fusionTuto(donnees, autres, recompenseSansCompte = false) {
  if (TUTO_FUSION_AVANT) return { donnees, change: false };
  const lu = x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch { return null; } };
  const d0 = lu(donnees); if (!d0 || typeof d0 !== 'object') return { donnees, change: false };
  const d = { ...d0 }; if (d0.succes && typeof d0.succes === 'object') d.succes = JSON.parse(JSON.stringify(d0.succes));
  let change = false;
  for (const [i, a] of autres.entries()) {
    const o = lu(a); if (!o || typeof o !== 'object') continue;
    // 25/12 : succès (compteurs, atteints, reçus) ; boîtes réclamées sans compte données au compte, depuis la copie
    // sans compte de CE moment seulement (i = 0), jamais depuis celle mise de côté plus tôt (déjà passée à un compte)
    if (fusionSucces(d, o, recompenseSansCompte && i === 0)) change = true;
    if (o.tutoFait && !d.tutoFait) { d.tutoFait = true; change = true; }
    // 1er duel fini mais tutoriel pas fini (connexion sans avoir rechargé) : la marque passe, main.js donne la récompense au chargement
    if (o.tutoDuel1 && !d.tutoFait && !d.tutoDuel1) { d.tutoDuel1 = true; change = true; }
    if (o.tutoRecompense && !d.tutoRecompense) {
      d.tutoRecompense = true; change = true;
      if (recompenseSansCompte) d.boites = (d.boites || 0) + 3; // gagnée sans compte : le compte reçoit les 3 boîtes
    }
  }
  return { donnees: change ? (typeof donnees === 'string' ? JSON.stringify(d) : d) : donnees, change };
}
// 25/12 : une copie écartée peut avoir reçu des boîtes de rang (classé) : la gardée les note aussi (sinon le rang les redonnerait)
const boitesDe = brutOuObjet => { try { return typeof brutOuObjet === 'string' ? JSON.parse(brutOuObjet) : brutOuObjet; } catch { return null; } };
const rangsDe = (d, remplacees) => { let c = false; if (d) for (const r of remplacees) { const o = boitesDe(r); if (fusionBoitesRang(d, o)) c = true; if (!globalThis.__SANS_CADEAU_LIEN && fusionCadeaux(d, o)) c = true; if (fusionRecompensesMois(d, o)) c = true; if (fusionCosmetiques(d, o)) c = true; } return c; }; // 27/12 : et les cadeaux du lien (même règle)
// 27/12 : journal de progression : copie reprise d'en ligne = nouvelle lignée ; boîtes de la fusion notées « fusion » ; copies remplacées
// notées « ecarte ». true si d a changé (jamais rien si le suivi est coupé).
const suiviCopie = (d, remplacees, reprise) => {
  if (globalThis.__SANS_SUIVI_BOITES || !d || typeof d !== 'object' || !d.collection) return false;
  if (reprise) origines.nouvelleLignee(d);
  origines.rapprocher(d, 'fusion'); origines.ecarter(d, remplacees);
  return true;
};
const journal = () => { if (joueur && service && meta().uid === joueur.uid) origines.envoyerJournal(l => service.rpc('suivi_boites_envoyer', { p_lignes: l })); };
const garderIci = remplacees => { // copie de l'appareil gardée : tutoriel et boîtes de rang des copies remplacées
  remplacees = remplacees.filter(Boolean);
  const f = fusionTuto(brut(CLE_SAUVEGARDE), remplacees);
  const d = boitesDe(f.donnees); const rangs = rangsDe(d, remplacees);
  const suivi = suiviCopie(d, remplacees, false);
  if (f.change || rangs || suivi) ecrire(CLE_SAUVEGARDE, d); // (ecrire encode : jamais deux fois)
};
const prendre = (enLigne, uid, remplacees = [], recompenseSansCompte = false) => { // la sauvegarde en ligne devient la copie locale
  remplacees = remplacees.filter(Boolean);
  const f = fusionTuto(enLigne.donnees, remplacees, recompenseSansCompte);
  const corrigee = corrigerMonnaie(f.donnees); // 24/12 : monnaie de l'ancien mode test (save.js) ; corrigée = à renvoyer
  const d = boitesDe(f.donnees); const rangs = rangsDe(d, remplacees);
  const suivi = suiviCopie(d, remplacees, true);
  ecrire(CLE_SAUVEGARDE, rangs || suivi ? d : f.donnees); ecrire(CLE_META, { uid, version: enLigne.version, enAttente: corrigee || f.change || rangs }); // fusion : renvoyée en ligne
};

// Envoi de la copie locale ; versionAttendue : la version en ligne sur laquelle elle s'appuie (null = celle de CLE_META)
// (le choix d'un conflit se fait HORS du verrou d'envoi : garder « cet appareil » relance un envoi)
async function envoyer(versionAttendue = null) {
  if (!envoiEnCours) envoiEnCours = envoiBrut(versionAttendue).finally(() => { envoiEnCours = null; });
  const r = await envoiEnCours;
  if (r !== 'conflit') return r;
  await conflit(); return !meta().enAttente;
}
function envoiBrut(versionAttendue) {
  return (async () => {
    const m = meta(); let local = brut(CLE_SAUVEGARDE);
    if (!joueur || m.uid !== joueur.uid || !m.enAttente || !local) return true; // rien à envoyer (copie absente : le jeu la recrée)
    let donnees; try { donnees = JSON.parse(local); } catch { return true; }
    // 25/12 : garde-fou : jamais d'envoi d'une copie abîmée (pas un objet de sauvegarde avec collection et equipe)
    if (!donnees || typeof donnees !== 'object' || Array.isArray(donnees) || !donnees.collection || !donnees.equipe) { console.warn('Sauvegarde locale illisible : pas d\'envoi'); return true; }
    if (corrigerMonnaie(donnees)) { ecrire(CLE_SAUVEGARDE, donnees); local = brut(CLE_SAUVEGARDE); } // 24/12 : jamais d'envoi de l'ancienne monnaie
    try {
      const r = await service.ecrireSauvegarde(donnees, versionAttendue ?? (m.version || 0));
      if (r?.ok) { if (brut(CLE_SAUVEGARDE) === local) majMeta({ version: r.version, enAttente: false }); else majMeta({ version: r.version }); return true; }
      return 'conflit'; // plus récente en ligne (autre appareil)
    } catch (e) { if (e.code === 'trop_gros') console.warn('Sauvegarde trop grosse pour être envoyée', e); return false; } // réseau : on réessaiera
  })();
}
const planifier = () => { clearTimeout(minuteur); minuteur = setTimeout(() => envoyer().finally(journal), DELAI_ENVOI); };

function demarrerSynchro() {
  surSauvegarde(() => { if (!meta().enAttente) majMeta({ enAttente: true }); planifier(); });
  addEventListener('online', () => envoyer());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') envoyer(); });
  setInterval(() => { if (meta().enAttente) envoyer(); journal(); }, RELANCE);
  if (meta().enAttente) planifier(); else setTimeout(journal, DELAI_ENVOI);
}

// Choix du joueur quand les deux sauvegardes ont changé chacune de leur côté (jamais d'écrasement silencieux)
// 24/12 : montants affichés APRÈS la correction de la monnaie (save.js corrigerMonnaie)
const resume = s => { const d = s && (typeof s === 'string' ? JSON.parse(s) : structuredClone(s)); corrigerMonnaie(d); return d ? `${Math.round(d.ecrous || 0).toLocaleString('fr-FR')} 🔩 · ${Object.keys(d.collection || {}).length} pièces` : '—'; };
// sansCompte : on vient de jouer sans compte et le compte a déjà une progression (mêmes boutons, autres mots)
function choisirConflit(local, enLigne, sansCompte = false) {
  return new Promise(ok => {
    conflitOuvert = true;
    if (sansCompte) {
      $('conflitTexte').textContent = 'Ton compte a déjà une progression, et tu viens de jouer sans compte. Laquelle garder ? L\'autre sera remplacée.';
      $('conflitGarderAilleurs').textContent = 'Garder celle de mon compte'; $('conflitGarderIci').textContent = 'Garder celle de cet appareil';
    }
    $('conflitIci').textContent = resume(local); $('conflitAilleurs').textContent = resume(enLigne.donnees);
    $('compteConflit').classList.remove('cache');
    const fin = choix => { $('compteConflit').classList.add('cache'); conflitOuvert = false; ok(choix); };
    $('conflitGarderAilleurs').onclick = () => fin('enLigne');
    $('conflitGarderIci').onclick = () => fin('local');
  });
}
async function conflit(pendantLeJeu = true) {
  if (conflitOuvert) return;
  let enLigne; try { enLigne = await service.lireSauvegarde(); } catch { return; }
  if (!enLigne) return;
  const choix = await choisirConflit(brut(CLE_SAUVEGARDE), enLigne);
  if (choix === 'enLigne') { prendre(enLigne, joueur.uid, [brut(CLE_SAUVEGARDE)]); if (meta().enAttente) await envoyer(); if (pendantLeJeu) location.reload(); }
  else { garderIci([enLigne.donnees]); if (pendantLeJeu) globalThis.__fusionEnJeu?.(enLigne.donnees); majMeta({ enAttente: true }); await envoyer(enLigne.version); } // 27/12 : cadeaux gardés aussi dans le jeu ouvert (main.js)
}

// 01/01 : copie locale abîmée (pas une sauvegarde avec collection et equipe) d'un joueur connecté : le jeu en recréait une vide, et sa première
// sauvegarde remplaçait la bonne copie en ligne. La copie en ligne est reprise AVANT que le jeu démarre ; sans réseau, version 0 : l'envoi
// suivant devient un conflit, le joueur choisit. L'abîmée est gardée de côté. Ancien : globalThis.__COPIE_ABIMEE_AVANT_01_01 = true
const CLE_ABIMEE = 'toupie-cafard-2-v1-abimee';
const abimee = local => { if (!local || globalThis.__COPIE_ABIMEE_AVANT_01_01) return false; try { const d = JSON.parse(local); return !d || typeof d !== 'object' || Array.isArray(d) || !d.collection || !d.equipe; } catch { return true; } };

// À la connexion : quelle sauvegarde garder ? (avant que le jeu lise la sauvegarde)
async function reconcilier() {
  const m = meta(), local = brut(CLE_SAUVEGARDE), uid = joueur.uid;
  let enLigne;
  for (;;) {
    try { enLigne = await service.lireSauvegarde(); lueEnLigne = true; break; } catch {
      if (m.uid === uid) { if (abimee(local)) majMeta({ version: 0 }); return; } // hors ligne : on joue sur la copie locale de CE compte, l'envoi repartira
      await message(t('Impossible de joindre le serveur pour charger ta progression. Vérifie ta connexion.'), t('Réessayer')); // jamais la copie d'un autre
    }
  }
  if (m.uid === uid) {
    if (!enLigne) { if (local) { majMeta({ enAttente: true }); await envoyer(0); } return; }
    if (abimee(local)) { try { localStorage.setItem(CLE_ABIMEE, local); } catch { /* rien */ } prendre(enLigne, uid); if (meta().enAttente) await envoyer(); return; }
    if (enLigne.version === (m.version || 0)) { if (m.enAttente) await envoyer(); else if (!local) prendre(enLigne, uid); return; }
    if (m.enAttente && local) { await conflit(false); return; } // les deux ont changé : le joueur choisit
    prendre(enLigne, uid, [local]); if (meta().enAttente) await envoyer(); return; // l'autre appareil est plus récent (tutoriel fait ici : gardé)
  }
  if (!m.uid && local) { // progression jouée sans compte, sur ce navigateur
    if (!enLigne) { ecrire(CLE_META, { uid, version: 0, enAttente: true }); await envoyer(0); return; } // compte vide : on la reprend
    let jouees = 0; try { jouees = JSON.parse(local).parties || 0; } catch { /* illisible */ }
    if (jouees > 0 && await choisirConflit(local, enLigne, true) === 'local') { garderIci([enLigne.donnees]); ecrire(CLE_META, { uid, version: enLigne.version, enAttente: true }); await envoyer(enLigne.version); return; } // 24/12 : le joueur choisit
    const deCote = brut(CLE_SANS_COMPTE); // progression sans compte mise de côté plus tôt sur ce navigateur (jamais celle d'un compte)
    try { localStorage.setItem(CLE_SANS_COMPTE, local); } catch { /* rien */ } // le compte a déjà la sienne : celle-ci est gardée de côté
    prendre(enLigne, uid, [local, deCote], true); if (meta().enAttente) await envoyer(); return; // 25/12 : tutoriel et récompense gagnés sans compte, gardés
  }
  // Copie locale d'un AUTRE compte (ou rien) : on ne la reprend jamais
  origines.viderFile(); // 27/12 : lignes du journal de l'autre compte : jamais envoyées à celui-ci
  if (enLigne) prendre(enLigne, uid);
  else { ecrire(CLE_SAUVEGARDE, null); ecrire(CLE_META, { uid, version: 0, enAttente: false }); }
}

// ---------------------------------------------------------------- Écrans
function message(texte, bouton) {
  return new Promise(ok => {
    $('compte').classList.remove('cache'); $('compteForm').classList.add('cache'); $('compteOnglets').classList.add('cache');
    $('compteMessage').textContent = texte; $('compteMessage').classList.remove('cache'); $('compteAstuce')?.classList.add('cache'); $('comptePlusTard').classList.add('cache');
    $('compteReessayer').textContent = bouton; $('compteReessayer').classList.remove('cache');
    $('compteReessayer').onclick = () => { $('compteReessayer').classList.add('cache'); $('compteMessage').classList.add('cache'); ok(); };
  });
}

const PSEUDO = /^[A-Za-z0-9_À-ÖØ-öø-ÿ-]{3,20}$/;
const PSEUDO_RESERVE = 'Ce pseudo est réservé aux joueurs sans compte : choisis-en un autre.'; // 28/12 : « Joueur » + chiffres
const MESSAGES = {
  pseudo_pris: 'Ce pseudo est déjà pris.', pseudo_reserve: PSEUDO_RESERVE,
  user_already_exists: 'Un compte existe déjà avec cet e-mail : connecte-toi.', email_exists: 'Un compte existe déjà avec cet e-mail : connecte-toi.',
  invalid_credentials: 'E-mail ou mot de passe incorrect.',
  weak_password: 'Mot de passe trop faible : 8 caractères au moins.',
  email_address_invalid: 'Cette adresse e-mail n\'est pas valable.', validation_failed: 'Cette adresse e-mail n\'est pas valable.',
  over_request_rate_limit: 'Trop d\'essais : attends un peu avant de recommencer.', over_email_send_rate_limit: 'Trop d\'essais : attends un peu avant de recommencer.',
  confirmation: 'Compte créé : confirme ton e-mail, puis connecte-toi.',
  reseau: 'Connexion impossible : vérifie ton réseau et réessaie.',
};
const texteErreur = e => MESSAGES[e?.code] || 'Une erreur est survenue. Réessaie dans un instant.';

// 25/12 : afficher / masquer le mot de passe. Le bouton n'envoie pas le formulaire (type button) et ne prend pas le focus
// (le curseur reste dans le champ, à la même place). Toujours remis en masqué à l'ouverture, à la fermeture et à l'envoi
// (le navigateur ne propose d'enregistrer qu'un champ de type password). Ancien : globalThis.__MDP_SANS_VOIR = true.
function voirMdp(visible) {
  const i = $('compteMdp'), b = $('compteVoirMdp'); if (!i || !b) return;
  const debut = i.selectionStart, fin = i.selectionEnd;
  i.type = visible ? 'text' : 'password';
  const lib = visible ? t('Masquer le mot de passe') : t('Afficher le mot de passe');
  b.setAttribute('aria-pressed', String(!!visible)); b.setAttribute('aria-label', lib); b.title = lib; b.textContent = visible ? '🙈' : '👁️';
  if (document.activeElement === i && debut != null) try { i.setSelectionRange(debut, fin); } catch { /* rien */ }
}
function brancherVoirMdp() {
  const b = $('compteVoirMdp'); if (!b || b.dataset.branche) return;
  if (globalThis.__MDP_SANS_VOIR) { b.classList.add('cache'); return; }
  b.dataset.branche = '1';
  b.addEventListener('pointerdown', e => e.preventDefault()); // garde le focus (et le clavier du téléphone) dans le champ
  b.addEventListener('mousedown', e => e.preventDefault());
  b.addEventListener('click', e => { e.preventDefault(); voirMdp($('compteMdp').type === 'password'); });
}
function ecranCompte(plusTard = false, ongletVoulu = null) { // plusTard : on peut fermer l'écran (jeu sans compte) → null
  return new Promise(ok => {
    brancherVoirMdp(); voirMdp(false);
    const connu = globalThis.__COMPTES_SESSION_STRICTE ? null : brut(CLE_EMAIL);
    let onglet = ongletVoulu || (connu ? 'connexion' : 'inscription'), envoiNatif = false;
    const voile = $('compte'), form = $('compteForm'), err = $('compteErreur'), valider = $('compteValider');
    voile.classList.remove('cache'); form.classList.remove('cache'); $('compteOnglets').classList.remove('cache'); $('compteAstuce')?.classList.remove('cache');
    $('comptePlusTard').classList.toggle('cache', !plusTard);
    $('comptePlusTard').onclick = () => { voirMdp(false); $('compteMdp').value = ''; voile.classList.add('cache'); ok(null); };
    const montrer = o => {
      onglet = o; err.textContent = '';
      for (const b of voile.querySelectorAll('.compte-onglet')) { const a = b.dataset.onglet === o; b.classList.toggle('actif', a); b.setAttribute('aria-selected', a); }
      for (const el of voile.querySelectorAll('[data-pour]')) el.classList.toggle('cache', el.dataset.pour !== o);
      $('compteMdp').autocomplete = o === 'inscription' ? 'new-password' : 'current-password';
      valider.textContent = o === 'inscription' ? 'Créer mon compte' : 'Se connecter';
    };
    for (const b of voile.querySelectorAll('.compte-onglet')) b.onclick = () => montrer(b.dataset.onglet);
    montrer(onglet);
    if (connu) { $('compteEmail').value = connu; setTimeout(() => $('compteMdp').focus(), 50); }
    form.onsubmit = async e => {
      if (envoiNatif) { envoiNatif = false; return; } // 2e passage : le navigateur envoie vraiment le formulaire (vers un cadre caché), ce qui déclenche « enregistrer le mot de passe »
      e.preventDefault();
      const pseudo = $('comptePseudo').value.trim(), email = $('compteEmail').value.trim(), mdp = $('compteMdp').value;
      if (onglet === 'inscription' && !PSEUDO.test(pseudo)) { err.textContent = 'Pseudo : 3 à 20 lettres, chiffres, - ou _.'; return; }
      if (onglet === 'inscription' && pseudoReserve(pseudo)) { err.textContent = PSEUDO_RESERVE; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Cette adresse e-mail n\'est pas valable.'; return; }
      if (mdp.length < 8) { err.textContent = 'Mot de passe trop faible : 8 caractères au moins.'; return; }
      valider.disabled = true; err.textContent = '';
      try {
        const qui = onglet === 'inscription' ? await service.inscrire(pseudo, email, mdp) : await service.connecter(email, mdp);
        voirMdp(false); // masqué avant l'envoi réel : le navigateur propose d'enregistrer le mot de passe
        envoiNatif = true; try { form.requestSubmit ? form.requestSubmit() : form.submit(); } catch { envoiNatif = false; }
        setTimeout(() => { $('compteMdp').value = ''; }, 0); voile.classList.add('cache'); ok(qui);
      } catch (x) { err.textContent = texteErreur(x); if (x.code === 'user_already_exists' || x.code === 'email_exists') montrer('connexion'); }
      finally { valider.disabled = false; }
    };
  });
}

function brancherReglages() {
  const zone = $('compteReglages'); if (!zone) return;
  zone.classList.remove('cache');
  $('compteQui').textContent = joueur.pseudo || joueur.email;
  $('compteDeconnexion').onclick = async e => {
    e.stopPropagation();
    if (meta().enAttente && !(await envoyer()) && !confirm(t('Ta dernière progression n\'est pas encore envoyée (pas de réseau). Te déconnecter quand même ? Elle sera perdue.'))) return;
    await service.deconnecter().catch(() => {});
    ecrire(CLE_SAUVEGARDE, null); ecrire(CLE_META, null); location.reload(); // la copie locale n'est jamais laissée au compte suivant
  };
  $('compteSupprimer').onclick = async e => {
    e.stopPropagation();
    if (!confirm(t('Supprimer ton compte ? Ton e-mail, ton pseudo et toute ta progression seront effacés pour toujours. On ne peut pas revenir en arrière.'))) return;
    try { await service.supprimerCompte(); } catch { alert(t('Suppression impossible pour l\'instant (réseau ?). Réessaie plus tard.')); return; }
    try { localStorage.removeItem(CLE_EMAIL); localStorage.removeItem(CLE_PSEUDO); } catch { /* rien */ } // compte supprimé : on n'en garde pas l'e-mail
    ecrire(CLE_SAUVEGARDE, null); ecrire(CLE_META, null); location.reload();
  };
}

// 24/12 : e-mail (jamais le mot de passe) et pseudo du dernier compte de ce navigateur : l'écran rouvre « Se connecter » avec l'e-mail rempli
const CLE_EMAIL = 'tc2-compte-email', CLE_PSEUDO = 'tc2-compte-pseudo';
function retenir(j) {
  if (!j?.email) return;
  try { localStorage.setItem(CLE_EMAIL, j.email); if (j.pseudo) localStorage.setItem(CLE_PSEUDO, j.pseudo); } catch { /* stockage bloqué */ }
  navigator.storage?.persist?.().catch(() => {}); // demande au navigateur de ne pas vider ce stockage (session comprise)
}
// Session injoignable au démarrage : on réessaie en fond (toutes les 20 s et au retour du réseau) ; le même compte seulement
function reprendreSession() {
  let fini = false;
  const essai = async () => {
    if (fini) return;
    let j; try { j = await service.session(); } catch { return; } // toujours injoignable
    fini = true; clearInterval(minuteurReprise); removeEventListener('online', essai);
    if (j?.uid === joueur.uid) { Object.assign(joueur, j); retenir(j); $('compteQui') && ($('compteQui').textContent = j.pseudo || j.email); envoyer(); }
    // refusée par le serveur (ou autre compte) : rien pendant la partie ; l'écran de connexion viendra au prochain lancement, la copie locale reste en attente d'envoi
  };
  const minuteurReprise = setInterval(essai, 20000); addEventListener('online', essai);
}

// ---------------------------------------------------------------- Entrée (src/main.js l'attend AVANT de lire la sauvegarde)
// 24/12 : pendant qu'un écran attend le JOUEUR (compte, message, conflit), le garde-fou de démarrage d'index.html patiente (il affichait « Le jeu n'a pas pu démarrer » après 12 s passées à taper son e-mail) ; il repart pour 12 s quand le joueur a répondu
const attendreJoueur = f => (...a) => { window.__tc2Patience = true; return f(...a).finally(() => { window.__tc2Patience = Date.now() + 12000; }); };
choisirConflit = attendreJoueur(choisirConflit); message = attendreJoueur(message); ecranCompte = attendreJoueur(ecranCompte);

// Jeu sans compte : joueur reste null (rien n'est envoyé) ; le service en ligne n'est chargé que si le joueur ouvre l'écran de compte
let ouverture = false;
const PROPOSE = 'tc2-compte-propose';
// 25/12 (Louis : « c'est notre pseudo à nous qui est affiché ») : pseudo du compte connecté, sinon null
export const pseudoCompte = () => (joueur?.pseudo || null);
// 26/12 (actualisation du jeu) : sauvegarde en ligne à jour avant de recharger ? Envoi tenté tout de suite ; false = pas envoyée (on ne recharge pas)
export async function sauvegardeEnvoyee() {
  const enAttente = () => { const m = meta(); return !!(joueur && service && m.uid === joueur.uid && m.enAttente); }; // comme envoiBrut : copie d'un autre compte = rien à envoyer
  if (!enAttente()) return true; clearTimeout(minuteur); const r = await envoyer(); return r === true && !enAttente();
}
export const connecte = () => !!(joueur && service); // 26/12 : compteur anonyme (src/compteur.js) : avec ou sans compte, rien d'autre
// 27/12 : jeton de connexion du joueur connecté (src/notifications.js : abonnement lié au compte, effacé avec lui) ; sinon null
export async function jetonCompte() { if (!joueur || !service?.jeton) return null; try { return await service.jeton(); } catch { return null; } }
export async function ouvrirCompte(onglet = null, raison = '') { // onglet (25/12) : 'connexion' pour « Déjà joué ? Se connecter » ; raison (24/12) : pourquoi on demande un compte (ex. partie classée), affichée en haut de l'écran
  if (!comptesActifs() || joueur || ouverture) return;
  ouverture = true;
  const intro = $('compteIntro'), avant = intro?.textContent;
  if (intro && raison) intro.textContent = raison;
  try {
    if (!service) {
      try { service = factice() ? serviceFactice() : await serviceSupabase(); }
      catch { await message(t('Impossible de joindre le serveur. Vérifie ta connexion.'), t('Fermer')); $('compte').classList.add('cache'); return; }
    }
    const j = await ecranCompte(true, onglet);
    if (!j) return;
    joueur = j; retenir(j); await reconcilier(); // compte neuf : la progression locale y est envoyée
    const u = new URL(location.href); u.searchParams.delete('ami'); history.replaceState(null, '', u); // ne pas rejoindre de nouveau un défi
    location.reload(); // le jeu repart sur la sauvegarde du compte
  } finally { ouverture = false; if (intro && raison) intro.textContent = avant; }
}
// 24/12 : parties classées (src/classe.js) : compte connecté, et appel d'une fonction du serveur (classe_rejoindre, classe_battre…)
export const joueurConnecte = () => joueur;
// 26/12 (étape 4) : appel SANS compte (file de la partie normale, docs/supabase/recherche.sql) : clé publique seule, comme compteur.js.
// En local : 'tc2-test-hors-ligne' = '1' → panne simulée ; en factice, le faux serveur (classeFactice.js) sans joueur.
// 28/12 : avecCompte = joint le jeton du joueur connecté, s'il y en a un (la base ne laisse le pseudo d'un compte qu'à ce compte) ;
// jeton introuvable en 2 s ou refusé (expiré) : appel sans compte, comme avant.
export async function appelPublic(nom, args = {}, avecCompte = false) {
  if (factice()) {
    await new Promise(r => setTimeout(r, 120));
    if (brut('tc2-factice-hors-ligne') === '1') throw erreur('reseau', 'Failed to fetch (factice)');
    return (await import('./classeFactice.js')).appeler(nom, args, avecCompte ? joueur : null);
  }
  if (!comptesConfigures()) throw erreur('non_configure');
  if (estLocal() && brut('tc2-test-hors-ligne') === '1') throw erreur('reseau', 'Failed to fetch (panne simulée)');
  const jeton = avecCompte ? await Promise.race([jetonCompte(), new Promise(ok => setTimeout(() => ok(null), 2000))]) : null;
  const demander = j => fetch(`${SUPABASE_URL}/rest/v1/rpc/${nom}`, { method: 'POST', headers: { apikey: SUPABASE_CLE_PUBLIQUE, 'Content-Type': 'application/json', ...(j ? { Authorization: 'Bearer ' + j } : {}) }, body: JSON.stringify(args) });
  let r = await demander(jeton);
  if (jeton && (r.status === 401 || r.status === 403)) r = await demander(null);
  const d = await r.json().catch(() => null);
  if (!r.ok) throw erreur(d?.code || 'http_' + r.status, d?.message || 'http_' + r.status);
  return d;
}
export async function appelServeur(nom, args) { if (!joueur || !service) throw erreur('non_connecte'); return service.rpc(nom, args); }
// Après la première partie terminée : une seule proposition, qu'on peut remettre à plus tard (le bouton de l'accueil reste)
export function proposerCompte() {
  if (!comptesActifs() || joueur || brut(PROPOSE)) return;
  try { localStorage.setItem(PROPOSE, '1'); } catch { return; }
  ouvrirCompte();
}

export async function porteComptes() {
  if (!comptesActifs()) return; // configuration vide : le jeu comme avant
  document.body.classList.add('comptes');
  // Jamais connecté sur ce navigateur (ni copie d'un compte, ni session gardée) : on joue tout de suite, sans compte
  if (!globalThis.__COMPTE_OBLIGATOIRE && !meta().uid && !brut('toupie-cafard-2-session') && !(factice() && lire('tc2-factice-session'))) {
    const b = $('compteInvite');
    // 25/12 : jeu vierge (ni partie ni tutoriel) : « Déjà joué ? Se connecter » (onglet connexion) ; sinon « Garder ma progression »
    let vierge = true; try { const s = JSON.parse(brut(CLE_SAUVEGARDE) || 'null'); vierge = !s || (!s.parties && !s.tutoFait && !s.tutoDuel1); } catch { /* illisible */ }
    if (globalThis.__TUTO_FUSION_AVANT) vierge = false;
    if (b) { b.classList.remove('cache'); if (vierge) b.textContent = '👤 Déjà joué ? Se connecter'; b.onclick = () => ouvrirCompte(vierge ? 'connexion' : null); }
    return;
  }
  await demarrerLangue().catch(() => {}); // l'écran de compte est traduit (anglais) avant le reste du jeu
  try { service = factice() ? serviceFactice() : await serviceSupabase(); } catch (e) {
    console.warn('Comptes indisponibles', e);
    if (meta().uid) return; // déjà connecté une fois sur ce navigateur : on joue sur la copie locale
    for (;;) { await message(t('Impossible de joindre le serveur. Vérifie ta connexion.'), t('Réessayer')); try { service = await serviceSupabase(); break; } catch { /* encore */ } }
  }
  let injoignable = false;
  try { joueur = await service.session(); } catch (e) { joueur = null; injoignable = !globalThis.__COMPTES_SESSION_STRICTE && e?.code === 'reseau'; }
  // 24/12 : session gardée mais serveur injoignable (réseau du téléphone au réveil) : on joue sur la copie locale de CE compte, la session revient en arrière-plan
  let surCopieLocale = false;
  if (!joueur && meta().uid && (injoignable || !navigator.onLine)) { joueur = { uid: meta().uid, pseudo: brut(CLE_PSEUDO) || '', email: brut(CLE_EMAIL) || '' }; surCopieLocale = true; reprendreSession(); }
  if (!joueur) joueur = await ecranCompte();
  retenir(joueur);
  // serveur injoignable : pas de lecture en ligne (supabase-js la ferait attendre derrière son renouvellement, ~20 s) ; l'envoi repartira avec le réseau
  if (!surCopieLocale) await reconcilier();
  $('compte').classList.add('cache');
  demarrerSynchro();
  brancherReglages();
  window.__comptes = { joueur, meta, envoyer }; // repère pour les tests
}

// ---------------------------------------------------------------- 25/12 : « Mot aux développeurs » (Louis)
// Bouton dans les Réglages, CACHÉ tant que la base n'a pas la fonction envoyer_message (docs/supabase/messages.sql) :
// MOT_DEV_ACTIF : true depuis le 25/12 (messages.sql installé et contrôlé par la session en ligne, accord de Louis). En local, localStorage 'tc2-mot-dev-essai' = '1' l'allume pour les
// essais (service factice). Ancien comportement (pas de bouton) : globalThis.__MOT_DEV_AVANT = true.
// 26/12 : paiements (src/paiement.js). null = pas connecté ; sinon { fin (ms), boites (total livré et non remboursé) } lus sur le serveur.
export async function achatsDuServeur() {
  if (!service || !joueur) return null;
  const r = await service.mesAchats();
  // 27/12 : marche = { pièce: total acheté au marché noir, livré et non remboursé } (absent avant docs/supabase/marche-noir.sql)
  // marche = null si le serveur ne la donne pas (ancien serveur) : la livraison ne reprend alors rien
  const marche = r?.marche && typeof r.marche === 'object' ? {} : null; for (const [id, n] of Object.entries(marche ? r.marche : {})) if (/^[a-z0-9-]{1,60}$/.test(id)) marche[id] = Math.max(0, Math.floor(+n || 0));
  return { fin: r?.fin ? Date.parse(r.fin) || 0 : 0, boites: Math.max(0, Math.floor(+r?.boites || 0)), marche,
    marcheJour: Array.isArray(r?.marche_jour) ? r.marche_jour.filter(id => typeof id === 'string') : [] }; // pièces déjà achetées aujourd'hui
}
// 27/12 : piece = id d'une pièce du marché noir (produit 'marche') ; le serveur fixe le prix d'après l'étal du jour
export async function pageDePaiement(produit, accord, langue, piece) { if (!service || !joueur) throw erreur('non_connecte'); return service.creerPaiement(produit, accord, langue, piece); }
// 27/12 : étal du marché noir, le même pour tous ({ jour, fin, pieces: [{ piece, rarete, centimes }] }), lu sans compte.
// Rend null si le serveur n'a pas (encore) le marché noir ou ne répond pas : le jeu ne montre alors rien.
export async function marcheDuJour() {
  if (factice() || !comptesConfigures()) return null;
  try { const d = await appelPublic('marche_du_jour'); return d && Array.isArray(d.pieces) && d.fin ? d : null; } catch { return null; }
}

export const MOT_DEV_ACTIF = true;
// La base ne connaît pas (ou plus) envoyer_message : PostgREST PGRST202, Postgres 42883 (« function does not exist »)
const SANS_FONCTION = new Set(['PGRST202', '42883']);
const motDevAllume = () => !globalThis.__MOT_DEV_AVANT && comptesActifs() && (MOT_DEV_ACTIF || (estLocal() && brut('tc2-mot-dev-essai') === '1'));
const VERSION_JEU = (() => { try { return new URL(import.meta.url).searchParams.get('v') || 'locale'; } catch { return 'locale'; } })();
const nombre = n => n.toLocaleString(langueJeu() === 'fr' ? 'fr-FR' : 'en-US');
const langueJeu = () => { try { return localStorage.getItem('tc2-langue') || (/^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en'); } catch { return 'fr'; } };
let motDevEnCours = false;
function majMotDev() {
  const n = nettoyerMessage($('motDevTexte').value).length;
  $('motDevCompteur').textContent = `${nombre(n)} / ${nombre(1000)}`;
  $('motDevEnvoyer').disabled = motDevEnCours || n < 5 || n > 1000;
}
function ouvrirMotDev() {
  const v = $('motDev'), connecte = !!joueur;
  $('motDevSansCompte').classList.toggle('cache', connecte); $('motDevZone').classList.toggle('cache', !connecte);
  $('motDevEtat').textContent = ''; $('motDevEtat').classList.remove('merci');
  v.classList.remove('cache'); majMotDev();
  setTimeout(() => (connecte ? $('motDevTexte') : $('motDevCreer')).focus(), 50);
}
async function envoyerMotDev() {
  if (motDevEnCours || !service || !joueur) return;
  const texte = $('motDevTexte').value, etat = $('motDevEtat');
  motDevEnCours = true; majMotDev(); etat.classList.remove('merci'); etat.textContent = t('Envoi…');
  try {
    const r = await service.envoyerMessage(texte, VERSION_JEU, langueJeu());
    if (r === 'ok') { $('motDevTexte').value = ''; etat.classList.add('merci'); etat.textContent = t('Merci, c\'est envoyé !'); }
    else etat.textContent = r === 'limite' ? t('Tu as déjà envoyé 3 messages aujourd\'hui. Réessaie demain : ton texte est gardé.')
      : r === 'trop_long' ? t('Message trop long : 1 000 caractères au plus.') : t('Message trop court : 5 caractères au moins.');
  } catch (e) { etat.textContent = SANS_FONCTION.has(e?.code) ? t('Les messages ne sont pas encore ouverts. Ton texte est gardé : réessaie plus tard.')
      : t('Envoi impossible pour l\'instant (réseau ?). Ton texte est gardé : réessaie.'); }
  finally { motDevEnCours = false; majMotDev(); }
}
function brancherMotDev() {
  const b = $('motDevBouton'); if (!b || !$('motDev')) return;
  b.classList.toggle('cache', !motDevAllume());
  if (b.dataset.branche) return; b.dataset.branche = '1';
  b.onclick = e => { e.stopPropagation(); ouvrirMotDev(); };
  $('motDevFermer').onclick = () => $('motDev').classList.add('cache'); // le texte reste (page ouverte) : rien n'est gardé sur l'appareil
  $('motDevTexte').addEventListener('input', majMotDev);
  $('motDevEnvoyer').onclick = envoyerMotDev;
  $('motDevCreer').onclick = async () => { $('motDev').classList.add('cache'); await ouvrirCompte('inscription'); };
  $('motDev').addEventListener('keydown', e => { if (e.key === 'Escape') $('motDev').classList.add('cache'); });
  // téléphone : quand le clavier s'ouvre, le bouton Envoyer reste visible au-dessus
  const garderEnvoyer = () => { if (!$('motDev').classList.contains('cache') && document.activeElement === $('motDevTexte')) $('motDevEnvoyer').scrollIntoView({ block: 'nearest' }); };
  globalThis.visualViewport?.addEventListener('resize', garderEnvoyer);
  $('motDevTexte').addEventListener('focus', () => setTimeout(garderEnvoyer, 350));
}
if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', brancherMotDev); else brancherMotDev(); }
