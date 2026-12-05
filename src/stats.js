// Les stats de la toupie : TOUTES celles de Toupie contre Cafards (jeu 1), avec les mêmes noms et la même
// logique (des niveaux qui se convertissent en valeurs réelles : secondes, cm, grammes, tr/min…).
// Les pièces donnent des niveaux (+ ou −), la boutique en partie en ajoute.
import { PENTE_GLOBALE, PIECE, PIECES, SLOTS, niveauxPiece, NIVEAU_PIECE_MAX } from './data/pieces.js';
import { probaMieux } from './config.js';

export const GROUPES = [
  { id: 'toupie', nom: 'Toupie', icone: '🌀' },
  { id: 'lanceur', nom: 'Lanceur', icone: '🚀' },
  { id: 'bureau', nom: 'Bureau (économie)', icone: '🪑' },
];

// special : pouvoir à 0 par défaut (affiché « — » tant qu'on ne l'a pas)
// Bobine Tesla : nombre de tours de toupie pour charger un éclair (600 tr/min à vitesse moyenne → 1 éclair / 3 s)
export const TOURS_ECLAIR = 1800;
// Lance-toile : nombre de tours pour tisser et lancer une toile (600 tr/min à vitesse moyenne → 1 toile / 4 s)
export const TOURS_TOILE = 2400;
// Vitalité (30/11, Louis) : PV de départ en plus, apportés seulement par des pièces
// Rebond (30/11, Louis) : la stat CONSERVE LA ROTATION aux bords. Perte par choc contre un bord : 2 % de base
// 5/12 (Louis : « on finit souvent collé contre un mur ») : Rebond de base 60 % → 75 % de vitesse gardée au bord
export const REBOND_BASE = 0.75;
export const perteBord = s => { const q = (1 - s.rebond) / (1 - REBOND_BASE); return 0.02 * (q <= 1 ? q * q : q); }; // (malus : linéaire ; 3/12 : sans plancher)
export const PV_PAR_VITALITE = 2; // (30/11 : 3, puis 0,8 avec 40 PV ; 2 avec 100 PV)
// Tirelire (30/11, Louis : trop faible) : dès le 1er niveau, plus de plafond d'intérêts ; +25 % par tranche et par niveau.
// Au-delà de 3 tranches, rendement décroissant (3 + 3·ln(1 + (T−3)/3)) pour éviter l'emballement des intérêts composés.
export const TIRELIRE_PAR_NIVEAU = 0.35; // 0,25 → 0,35 (30/11, Louis : encore un peu faible)
export function interets(argent, s, pour = 5) {
  const T = Math.floor(Math.max(0, argent) / pour);
  if (!s.tauxInteret) return Math.floor(Math.min(T, s.interetMax) + 1e-9);
  return Math.floor(s.tauxInteret * T); // 5/12 : linéaire (avant : de moins en moins au-delà de 4 tranches) // décroissant au-delà de 4 tranches (20 💰) : 3 → 4 le 30/11
}
export const STATS = [
  { id: 'endurance', groupe: 'toupie', nom: 'Perte de vitesse', icone: '🔋', desc: 'Des niveaux en plus = MOINS de perte de vitesse (% de la vitesse de départ perdu chaque seconde sans contact). Endurance affichée = temps restant avant la chute = (% de vitesse restant − seuil) ÷ % de perte par seconde, quelle que soit la vitesse en tr/min.',
    fmt: s => `perd ${pctPerte(s)} % de sa vitesse de départ par s (Endurance : ${tempsRotation(s).toFixed(1).replace('.', ',')} s sans choc)` },
  { id: 'diametre', groupe: 'toupie', nom: 'Diamètre', icone: '📏', desc: 'Une toupie plus large touche plus de cafards.',
    fmt: s => `${(s.rayon * 200).toFixed(1)} cm` },
  { id: 'poids', groupe: 'toupie', nom: 'Poids', icone: '🪨', desc: 'Attaque : avec de la vitesse (force d\'impact = vitesse × poids). Touchée, une toupie lourde est moins projetée ; une légère part loin et gagne de l\'élan.',
    fmt: s => `${Math.round(s.masse)} g` },
  { id: 'glisse', groupe: 'toupie', nom: 'Glisse', icone: '⛸️', desc: 'Part de la vitesse de DÉPLACEMENT perdue chaque seconde (frottement de la pointe sur le plateau). Une toupie qui glisse mal perd vite son élan ; une toupie qui glisse très bien le garde (sans jamais atteindre 0 % de perte). Les chocs, les bords trampoline et l\'Élan peuvent lui redonner de la vitesse.',
    fmt: s => `−${Math.round(s.perteDepl * 100)} %/s de vitesse de déplacement` },
  { id: 'lames', groupe: 'toupie', nom: 'Lames', icone: '⚔️', desc: 'Plus de dégâts par contact (+5 % par niveau, toujours), sur les cafards comme sur les toupies.',
    fmt: s => `×${s.lames.toFixed(2)} dégâts` },
  { id: 'inertie', groupe: 'toupie', nom: 'Inertie', icone: '🛞', desc: 'Perd moins de tr/min dans les chocs (cafards et toupies adverses) : la seule défense contre les coups. Baisse aussi le % de perte de vitesse par seconde.',
    fmt: s => Math.abs(s.inertie - 1) < 0.005 ? 'perte au choc normale' : s.inertie < 1 ? `−${Math.round((1 - s.inertie) * 100)} % de perte au choc` : `+${Math.round((s.inertie - 1) * 100)} % de perte au choc` },
  { id: 'equilibre', groupe: 'toupie', nom: 'Équilibre', icone: '⚖️', desc: 'Seuil de chute : la toupie tombe quand sa vitesse passe sous ce % de sa vitesse de départ. Plus il est bas, plus elle tient longtemps.',
    fmt: s => `tombe sous ${Math.round(s.seuilChute * 100)} % de sa vitesse de départ (${Math.round(s.seuilChute * s.tours)} tr/min)` },
  { id: 'rebond', groupe: 'toupie', nom: 'Rebond', icone: '🏓', desc: 'Contre un bord, la toupie garde plus de sa vitesse de ROTATION (chaque choc coûte moins) et de sa vitesse de DÉPLACEMENT (bord normal : 60 % gardée de base, vers 100 %). Trampoline : un léger gain de vitesse à chaque bande (jusqu\'à +5 %, jamais plus vite que son lancer). Collant : elle s\'englue moins.',
    fmt: s => `−${(100 * perteBord(s)).toFixed(2).replace('.', ',')} % de rotation par bord · ${Math.round(s.rebond * 100)} % de vitesse gardée` },
  /* Agressivité RETIRÉE (Louis, 29/11 : impossible à équilibrer, la toupie poursuivait et détruisait tous les cafards).
  { id: 'agressivite', groupe: 'toupie', nom: 'Agressivité', icone: '😠', special: true, desc: 'La toupie se dirige vers les cafards et les toupies proches. En duel, elle force ses virages pour foncer sur l\'adversaire : elle s\'use plus vite toute seule.',
    fmt: s => s.attraction ? `attraction ${s.attraction.toFixed(2)}, +${Math.round(40 * s.attraction)} % d'usure en duel` : '—' }, */
  { id: 'critique', groupe: 'toupie', nom: 'Coup critique', icone: '💥', special: true, desc: 'Chance d\'infliger un coup ×2, contre les cafards comme contre les toupies. Au-delà de 100 %, le surplus rend les critiques encore plus forts.',
    fmt: s => s.crit ? `${Math.round(s.crit * 100)} % de chance${s.critMult > 2 ? `, coups ×${s.critMult.toFixed(2)}` : ''}` : '—' },
  { id: 'blocage', groupe: 'toupie', nom: 'Blocage', icone: '🛡️', special: true, desc: 'Chance d\'ANNULER complètement un coup reçu en duel (« 🛡️ Bloqué »). Les NIVEAUX de toutes tes pièces et de tes achats s\'additionnent, puis deviennent un % qui monte de plus en plus lentement, vers 100 % sans jamais l\'atteindre : 12 niveaux ≈ 24 %, 50 niveaux ≈ 48 %, 100 niveaux ≈ 58 %.',
    fmt: s => s.blocage ? `${Math.round(s.blocage * 100)} % des coups bloqués en duel (niveau ${((1 / (1 - s.blocage) - 1) / 0.03).toFixed(1).replace('.', ',')})` : '—' },
  { id: 'feu', groupe: 'toupie', nom: 'Traînée de feu', icone: '🔥', special: true, desc: 'Enflamme le plateau sur son passage : les cafards qui marchent dans les flammes brûlent.',
    fmt: s => s.feu ? `brûlure ${Math.round(s.feu * 100)} % d'un coup/s, ${s.feuDuree.toFixed(1)} s` : '—' },
  { id: 'arc', groupe: 'toupie', nom: 'Arc électrique', icone: '⚡', special: true, desc: `Bobine Tesla : chaque tour de la toupie charge la bobine. Un éclair tous les ${TOURS_ECLAIR} « tours » : à 600 tr/min et à vitesse moyenne (24 cm/s), un éclair toutes les 3 s ; à 1200 tr/min, toutes les 1,5 s. Plus la toupie se déplace vite, plus elle tire souvent (linéaire, sans plafond : à l'arrêt deux fois moins, à 73 cm/s deux fois plus). L\'éclair frappe l\'ennemi le plus proche à distance, avec la force d\'un coup de la toupie.`,
    fmt: s => s.arc ? `1 éclair tous les ${TOURS_ECLAIR} tours, ${Math.round(s.arc * 100)} % d'un coup, portée ${Math.round(s.arcPortee * 100)} cm` : '—' },
  { id: 'toile', groupe: 'toupie', nom: 'Lance-toile', icone: '🕸️', special: true, desc: `Filière d'araignée : chaque tour de la toupie tire du fil. Une toile tous les ${TOURS_TOILE} « tours » (à 600 tr/min et vitesse moyenne : toutes les 4 s ; plus la toupie se déplace vite, plus elle en lance, linéairement), lancée vers l'ennemi le plus proche. C'est un piège au sol : la toupie adverse qui passe dessus est freinée et perd de la rotation ; un cafard s'y englue. Idéal pour une toupie d'endurance qui reste au centre.`,
    fmt: s => s.toile ? `1 toile tous les ${TOURS_TOILE} tours, force ×${s.toile.toFixed(2).replace('.', ',')}, ${Math.round(s.toileR * 200)} cm, ${s.toileDuree} s` : '—' },
  { id: 'laser', groupe: 'toupie', nom: 'Laser', icone: '🔴', special: true, desc: 'Un rayon part du lanceur et suit la toupie : à chaque rebond sur un mur, une ligne de laser se tend (départ → mur, mur → mur). Le premier cafard ou la première toupie adverse qui la traverse la casse et prend de gros dégâts.',
    fmt: s => s.laser ? `${Math.round(s.laser * 100)} % d'un coup par ligne traversée, lignes de ${Math.round(s.laserDuree)} s` : '—' },
  { id: 'souffle', groupe: 'toupie', nom: 'Second souffle', icone: '🌬️', special: true, desc: 'Chaque cafard écrasé redonne de la rotation, de moins en moins : le 1er donne tout, le 2e la moitié, le 3e le quart… En duel : pareil à chaque coup porté (moitié moins fort).',
    fmt: s => s.souffle ? `+${Math.round(s.souffle * 100)} % au 1er cafard, puis ÷2 à chaque fois (${Math.round(s.souffleMax * 100)} % max)` : '—' },
  { id: 'tornade', groupe: 'toupie', nom: 'Tourbillon', icone: '🌪️', special: true, desc: 'La toupie aspire les cafards proches vers elle.',
    fmt: s => s.tornade ? `${Math.round((s.tornadeRayon - 0.046) * 100)} cm autour du bord` : '—' },
  { id: 'puissance', groupe: 'lanceur', nom: 'Rotation', icone: '🚀', desc: 'Vitesse de départ (tr/min) : c\'est la vie de la toupie. Plus elle tourne vite, plus elle encaisse de coups (comptés en tr/min) et plus ses coups font mal (dégâts × tr/min actuels). Elle ne change pas la durée sans choc.',
    fmt: s => `${Math.round(s.tours).toLocaleString('fr-FR')} tr/min` },
  { id: 'elan', groupe: 'lanceur', nom: 'Élan', icone: '💨', desc: 'La toupie part plus vite et plus loin. En duel, elle s\'use aussi un peu moins.',
    fmt: s => `${Math.round(s.vitesse * 100)} cm/s` },
  { id: 'precision', groupe: 'lanceur', nom: 'Précision', icone: '🎯', desc: 'Zone « PARFAIT » de la jauge plus large (+8 % de puissance).',
    fmt: s => `zone de ${Math.round(s.parfait * 100)} %` },
  { id: 'multi', groupe: 'lanceur', nom: 'Multi-lancer', icone: '🌀', special: true, desc: 'Lance plusieurs toupies d\'un coup : l\'Engrenage double en ajoute une, et chaque achat de l\'offre mythique aussi (sans limite, prix 400 💰 puis ×2,5 à chaque fois). Chacune garde toute sa rotation et toutes ses stats.',
    fmt: s => s.toupies > 1 ? `${s.toupies} toupies par lancer, rotation entière chacune` : '1 toupie par lancer' },
  // Bureau (économie, repris de l'atelier du jeu 1) : améliorables en partie, et donnés ou retirés par certaines pièces
  { id: 'nid', groupe: 'bureau', nom: 'Nid', icone: '🪺', desc: 'Plus de cafards sur le bureau à chaque lancer (donc plus d\'argent… s\'ils meurent).',
    fmt: s => s.nid ? `${10 + s.nid} cafards sur le bureau` : '10 cafards sur le bureau' },
  { id: 'prime', groupe: 'bureau', nom: 'Prime', icone: '💰', desc: 'Chaque cafard écrasé rapporte plus.',
    fmt: s => `×${s.prime.toFixed(2)} argent par cafard` },
  { id: 'chance', groupe: 'bureau', nom: 'Trèfle doré', icone: '🍀', special: true, desc: 'Des cafards dorés qui rapportent 4 fois plus.',
    fmt: s => s.chanceDore ? `${Math.round(s.chanceDore * 100)} % de cafards dorés` : '—' },
  { id: 'combo', groupe: 'bureau', nom: 'Combo', icone: '🔗', desc: 'Bonus quand on écrase plusieurs cafards à la suite.',
    fmt: s => `+${Math.round(s.comboBonus * 100)} % / cafard, ${s.comboFenetre.toFixed(1)} s` },
  { id: 'vitalite', groupe: 'lanceur', nom: 'Vitalité', icone: '❤️', piece: true, desc: `PV en plus au début de la partie (${PV_PAR_VITALITE} PV par niveau). Ne s'obtient que par des pièces (Âme cœur, Base cœur de réserve), pas en boutique.`,
    fmt: s => s.pvBonus ? `+${s.pvBonus} PV au départ` : '—' },
  { id: 'tirelire', groupe: 'bureau', nom: 'Tirelire', icone: '🐷', desc: 'Intérêts sur l\'argent gardé entre les manches. Sans Tirelire : +1 💰 par tranche de 5 💰, 3 💰 max. Dès le 1er niveau : PLUS DE PLAFOND et chaque tranche rapporte plus (+35 % par niveau). Au-delà de 4 tranches, chaque tranche compte un peu moins (pour que garder une fortune ne devienne pas trop fort).',
    fmt: s => s.tauxInteret ? `×${s.tauxInteret.toFixed(2).replace('.', ',')} 💰 par tranche, sans plafond` : `${String(Math.round(s.interetMax * 10) / 10).replace('.', ',')} 💰 d'intérêts max` },
  { id: 'veine', groupe: 'bureau', nom: 'Chance', icone: '🎲', desc: 'Les améliorations de la boutique sortent plus souvent rares, épiques ou légendaires : effet ×1,5, ×2 ou ×3, pour un prix ×1,3, ×1,6 ou ×2,2.',
    fmt: s => `${Math.round(probaMieux(s.veine) * 100)} % d'offres rares ou mieux` },
];
export const STAT = Object.fromEntries(STATS.map(s => [s.id, s]));

// Niveaux → valeurs réelles (mêmes formules que le jeu 1, recalées pour des parties courtes).
// Symétrie : +L niveaux multiplient par (1 + a×L), −L niveaux divisent par le même nombre. Un malus ne pèse donc
// jamais plus lourd que le bonus équivalent (important pour l'équilibre des pièces et de leurs niveaux).
// 3/12 (Louis) : TOUTES les stats sont dégressives, dans les deux sens. Bonus : 1 + ln(1 + a·L) (le 1er niveau vaut a, comme avant,
// puis chaque niveau ajoute un peu moins) ; malus : 1 ÷ (1 + a·|L|) (chaque niveau perdu retire un peu moins). Aucun plafond.
// 5/12 (Louis) : PLUS AUCUNE DÉGRESSIVITÉ. Chaque niveau vaut toujours la même chose : × (1 + a·L), bonus comme malus (linéaire strict).
// Une stat ne doit jamais tomber à 0 : c'est le BUDGET des pièces qui le garantit (tests/equilibrage/budget-pieces.mjs), pas un plancher.
// (avant : bonus 1 + ln(1 + a·L), malus ÷ (1 + a·|L|))
const f = (a, L) => 1 + a * PENTE_GLOBALE * L; // PENTE_GLOBALE : src/data/pieces.js
// Même courbe pour les stats comptées en niveaux bruts (pouvoirs, Vitalité, Veine, Tirelire, Combo, Nid) : D(L) = ln(1 + 0,06·L) ÷ 0,06
export const DEGRESSIF_BONUS = 0.06;
const D = L => L; // 5/12 : linéaire (avant : ln(1 + 0,06·L) ÷ 0,06)

export const SEUIL_DEGRESSIF = 10;
export const nidCafards = n => n; // 5/12 : +1 cafard par niveau, toujours (avant : de moins en moins au-delà de 5)
export const degressif = x => (x <= SEUIL_DEGRESSIF ? x : SEUIL_DEGRESSIF * (1 + Math.log(1 + (x - SEUIL_DEGRESSIF) / SEUIL_DEGRESSIF)));
// Coefficients par niveau réglables par les outils d'équilibrage (tests/equilibrage/matrice.js : clé COEF du JSON CHOC)
// 4/12 (modèle « tours par minute », Louis, avec sa correction) : perte = part de la vitesse de DÉPART perdue chaque seconde sans
// contact (linéaire), indépendante des tr/min : durée sans choc = (100 % − Équilibre) ÷ perte. L'Endurance des pièces ET l'Inertie la baissent.
// equilibre : seuil de chute. (avant : usure exponentielle de 6,5 %/s)
export const COEF = { glisse: 0.1, frottement: 0.32, deriveGlisse: 0, /* 5/12 : la Glisse n'agit plus sur la danse aléatoire (elle faisait perdre des places : test GRILLE) */ /* 4/12 : Glisse réglable (à recaler par l'équilibrage) */ endurance: 0.1, equilibre: 0.03, perte: 0.0333 };
export function calculer(niv) {
  // Plus de dégressivité sur le TOTAL (29/11) : elle se fait achat par achat (achatsDegressifs) ; les pièces comptent en entier.
  // (aucun plafond : chaque achat ajoute toujours quelque chose)
  const L = id => niv[id] || 0, P = id => D(Math.max(0, niv[id] || 0)), LD = id => D(L(id)); // P et LD : niveaux après dégressivité (3/12) // (la dégressivité est maintenant PAR ACHAT : voir achatsDegressifs)
  return {
    rayon: 0.046 * f(0.08, L('diametre')),
    masse: 20 * f(0.15, L('poids')),
    inertie: 1 / f(0.12, L('inertie')),
    perte: COEF.perte / f(COEF.endurance, L('endurance')) / f(0.12, L('inertie')), // part de la vitesse de départ perdue par seconde sans contact
    frottement: COEF.frottement / f(COEF.glisse, L('glisse')),
    derive: 0.14 * f(COEF.deriveGlisse, L('glisse')), // petite « danse » aléatoire (COEF.deriveGlisse = 0 : la Glisse n'agit plus dessus)
    perteDepl: 1 - Math.exp(-COEF.frottement / f(COEF.glisse, L('glisse'))), // 4/12 (Louis) : la Glisse se lit en % de vitesse de déplacement perdue par seconde
    lames: f(0.05, L('lames')), // 4/12 (Louis) : environ +5 % de dégâts par niveau, dégressif (avant +15 %)
    // Seuil de chute : l'Équilibre le baisse (0,25 / (1 + 0,06 × niv)) ; un MALUS le monte doucement (+2,5 % du seuil par niveau), sans plafond dur
    seuilChute: 0.25 / f(COEF.equilibre, L('equilibre')), // 5/12 : linéaire (un malus monte le seuil d'autant qu'un bonus le baisse)
    rebond: L('rebond') >= 0 ? 1 - (1 - REBOND_BASE) * Math.exp(-0.12 * L('rebond')) : REBOND_BASE * Math.exp(0.067 * L('rebond')), // sans plafond : se rapproche de 100 % (jamais au-delà : un bord n'accélère pas)
    attraction: 0, // Agressivité retirée (29/11) ; le Tourbillon reste la seule attraction
    // Blocage (1/12, Louis) : % de coups annulés en duel ; (ancien : 0,6·(1 − e^(−0,12·niveau)), plafond 60 %, remplacé le 4/12), max 60 %
    // 4/12 (Louis) : plus de plafond à 60 % ; comme l'Inertie, le % s'approche de 100 % sans jamais l'atteindre, mais le grind est bien plus dur
    blocage: P('blocage') ? 1 - 1 / (1 + 0.03 * P('blocage')) : 0, // 5/12 : sans ln ; une probabilité s'approche de 100 % sans l'atteindre
    crit: 1 - Math.exp(-0.06 * P('critique')), // (3/12 : sans plafond brutal) 26 % au niv. 5, 45 % au niv. 10, 70 % au niv. 20… // 5 % par niveau (série du 28/11 : Critique trop faible), jusqu'à 100 %…
    critMult: 2, // un critique double toujours le coup // …et tout ce qui dépasse 100 % rend les critiques plus forts (125 % → coups ×2,5). Même règle contre cafards et toupies (Louis, 29/11)
    feu: P('feu') ? 0.33 + 0.1 * P('feu') : 0, // 28/11 : base relevée (0,25 → 0,38) ; à 0,5 + flammes larges, le Feu devenait 1er (place 2,0)
    feuDuree: 1 + 0.08 * P('feu'),
    // Arc électrique (bobine Tesla) : recharge (s, à pleine rotation), portée (m), rebonds sur des cafards voisins, dégâts (part d'un coup)
    // Arc (bobine Tesla, Louis 28/11) : la CADENCE suit la vitesse de rotation (toupie de base, lancer parfait : 1 éclair / 3 s ;
    // 2× plus vite : 1,5 s…). Dégâts = un coup de la toupie × ce multiplicateur. Pas de propagation.
    arc: P('arc') ? 0.6 + 0.1 * P('arc') : 0,
    arcPortee: 0.22 + 0.015 * P('arc'),
    // Lance-toile : force du piège (freinage), taille, durée, portée du lancer
    toile: P('toile') ? 0.5 + 0.08 * P('toile') : 0,
    toileR: 0.035 + 0.003 * P('toile'), toileDuree: 6 + P('toile'), toilePortee: 0.25,
    // Laser : dégâts d'une ligne (part d'un coup normal), nombre de lignes actives et durée de vie (idée de Louis, docs/IDEES-STATS.md)
    laser: P('laser') ? 0.35 + 0.05 * P('laser') : 0, // pas de limite de lignes (Louis) : beaucoup de rebonds = beaucoup de lignes, donc petits dégâts par ligne
    laserDuree: 12 + P('laser'), // une ligne reste armée jusqu'à ce qu'on la traverse (ou ce délai)
    souffle: P('souffle') ? 0.06 + 0.025 * P('souffle') : 0, // 1er cafard ; puis ÷2 à chaque cafard (dégressif, Louis 29/11)
    souffleMax: P('souffle') ? 2 * (0.06 + 0.025 * P('souffle')) : 0, // somme 1 + 1/2 + 1/4 + … = 2× le 1er gain
    tornade: P('tornade') ? 0.12 + 0.03 * P('tornade') : 0,
    tornadeRayon: 0.1 + 0.012 * P('tornade'),
    tours: 600 * f(0.19, L('puissance')), // 28/11 : la Puissance donne aussi des coups lourds (physics.js, lourd) : rotation par niveau modérée // série du 28/11 (nouveaux duels) : Puissance dernière (8/8), relevée
    vitesse: 0.95 * f(0.1, L('elan')),
    elanNiv: P('elan'), // en duel, l'Élan donne aussi un peu d'endurance (physics.js, CHOC.elanEndurance)
    parfait: L('precision') >= 0 ? 1 - 0.9 * Math.exp(-0.022 * L('precision')) : 0.1 * Math.exp(0.2 * L('precision')), // sans plafond : se rapproche de 100 %
    toupies: 1 + Math.round(Math.max(0, L('multi'))), // 5/12 (Louis) : AUCUNE limite : engrenage double (+1) et chaque achat de Multi-lancer (+1) s'additionnent
    // Bureau
    // Nid : +1 cafard par niveau jusqu'à 5 (Âme de miel : 1 à 5), puis de moins en moins (5 + 5·ln(1 + (n − 5)/5)) :
    // au 30e niveau, un Nid légendaire (+3 niveaux) n'ajoute plus qu'environ un demi-cafard (demande de Louis, 28/11)
    nid: Math.max(-9, Math.floor(L('nid') + 1e-6)), // jusqu'à 9 cafards de moins, il en reste toujours 1 (3/12 : à −6, le malus de l'Âme épouvantail au niveau 5 ne coûtait plus rien)
    prime: f(0.12, L('prime')),
    chanceDore: P('chance') ? 1 - Math.exp(-(0.025 + 0.015 * P('chance'))) : 0, // un peu relevé (29/11, doré et combo additionnés) // 29/11 : moitié moins de dorés (10 niveaux : 13 % au lieu de 24 %) // série 28/11 : Chance dernière (place 8) // probabilité : se rapproche de 100 % sans l'atteindre
    // 3/12 (Louis : aucun plancher) : un MALUS de Combo réduit en douceur, sans jamais tomber à 0 (dégressif, comme les autres malus)
    comboFenetre: f(0.15, L('combo')), // 5/12 : linéaire
    comboBonus: 0.06 * f(0.035 / 0.06, L('combo')), // 5/12 : linéaire // un peu relevé (29/11, doré et combo additionnés)
    interetMax: L('tirelire') < 0 ? 3 * f(0.35, L('tirelire')) : 3, // 5/12 : linéaire // 3/12 : malus continu (avant : plancher à 0 dès −3, le reste du malus était gratuit)
    tauxInteret: L('tirelire') > 0 ? 1 + TIRELIRE_PAR_NIVEAU * LD('tirelire') : 0,
    pvBonus: Math.round(PV_PAR_VITALITE * P('vitalite')),
    veine: P('veine'),
  };
}

// ENDURANCE CALCULÉE (4/12, Louis) : temps restant avant la chute = (tr/min actuels ÷ départ − seuil) ÷ % de perte par seconde.
// Indépendante de la vitesse de rotation. Sans argument : au départ. w : rotation actuelle ; w0 : rotation de départ.
export function tempsRotation(s, w = s.tours, w0 = s.tours) { return Math.max(0, w / w0 - s.seuilChute) / s.perte; }
export const pctPerte = s => String(Math.round(s.perte * 1000) / 10).replace('.', ','); // « 3,3 » (%/s)

// Niveaux d'une toupie = somme des niveaux de ses pièces (selon le niveau de chaque pièce) + améliorations achetées en partie
// nivPieces : { idPiece: niveau de la pièce (1 par défaut) }
// Améliorations DÉGRESSIVES PAR ACHAT (Louis, 29/11) : chaque niveau acheté d'une stat compte un peu moins que le précédent
// (1er niveau ≈ 0,97 ; 2e ≈ 0,92 ; 3e ≈ 0,87 ; 10e ≈ 0,65…), sans jamais s'arrêter. Les niveaux des PIÈCES ne baissent pas.
// Formule continue (les offres rares donnent des fractions de niveau) : effet(n) = ln(1 + 0,06 n) / 0,06.
export const DEGRESSIF_ACHAT = 0.06;
export const achatsDegressifs = n => n; // 5/12 (Louis) : chaque niveau acheté compte autant que le premier (avant : ln(1 + 0,06·n) ÷ 0,06)
export function niveauxToupie(equipe, achats = {}, nivPieces = {}) {
  const n = {};
  for (const id of Object.values(equipe)) {
    if (!PIECE[id]) continue;
    for (const [k, v] of Object.entries(niveauxPiece(PIECE[id], nivPieces[id] || 1))) n[k] = (n[k] || 0) + v;
  }
  for (const st of STATS) if (achats[st.id]) n[st.id] = (n[st.id] || 0) + (st.id === 'multi' ? achats[st.id] : achatsDegressifs(achats[st.id])); // Multi-lancer : 1 achat = 1 toupie de plus, sans dégressivité
  return n;
}

// Bornes de chaque stat sur TOUS les assortiments possibles (une pièce par emplacement, niveaux 1 à max).
// Les niveaux s'additionnent emplacement par emplacement : le pire (meilleur) assortiment = la somme des pires (meilleures)
// contributions de chaque emplacement. Les barres vont de 1 % (pire assortiment) à 100 % (meilleur assortiment au niveau max).
export const BORNES = (() => {
  const b = {};
  for (const st of STATS) {
    let lo = 0, hi = 0;
    for (const slot of SLOTS) {
      let mn = Infinity, mx = -Infinity;
      for (const p of PIECES.filter(x => x.slot === slot.id))
        for (let k = 1; k <= NIVEAU_PIECE_MAX; k++) { const v = niveauxPiece(p, k)[st.id] || 0; mn = Math.min(mn, v); mx = Math.max(mx, v); }
      if (mn !== Infinity) { lo += mn; hi += mx; }
    }
    b[st.id] = { min: lo, max: hi };
  }
  return b;
})();

export function statsToupie(equipe, achats = {}, nivPieces = {}) { return calculer(niveauxToupie(equipe, achats, nivPieces)); }

export function passifToupie(equipe) { return PIECE[equipe.ame]?.passif || null; }

// Puissance globale (pour simuler les duels entre bots) : somme pondérée des niveaux
export function puissance(equipe, achats = {}, nivPieces = {}) {
  const n = niveauxToupie(equipe, achats, nivPieces);
  return 40 + Object.entries(n).reduce((a, [k, v]) => a + v * (STAT[k]?.special ? 1.3 : 1), 0);
}

// Effet d'un nombre de niveaux sur une stat, en unités réelles et signé (« +7 % de chance », « −5 g »)
const sg = x => (x >= 0 ? '+' : '−') + Math.abs(x);
export function effet(id, n) {
  const a = calculer({}), b = calculer({ [id]: n });
  const r1 = x => Math.round(x * 10) / 10, r0 = Math.round;
  switch (id) {
    case 'endurance': return `${sg(r1((b.perte - a.perte) * 100)).replace('.', ',')} %/s de perte de vitesse (${sg(r1(tempsRotation(b) - tempsRotation(a))).replace('.', ',')} s de rotation)`;
    case 'diametre': return `${sg(r1((b.rayon - a.rayon) * 200))} cm de diamètre`;
    case 'poids': return `${sg(r0(b.masse - a.masse))} g`;
    case 'glisse': return `${sg(r1((b.perteDepl - a.perteDepl) * 100)).replace('.', ',')} %/s de perte de vitesse de déplacement`;
    case 'lames': return `${sg(r0((b.lames / a.lames - 1) * 100))} % de dégâts`;
    case 'inertie': return `${sg(r0((b.inertie - a.inertie) * 100))} % de perte au choc`;
    case 'equilibre': { const f = Math.abs(b.seuilChute - a.seuilChute) < 0.02 ? r1 : r0; return `tombe sous ${f(b.seuilChute * 100)} % (au lieu de ${f(a.seuilChute * 100)} %)`; }
    case 'rebond': return `${(100 * (perteBord(a) - perteBord(b))).toFixed(2).replace('.', ',')} % de rotation en moins perdue par bord, ${sg(r0((b.rebond - a.rebond) * 100))} % de vitesse gardée`;
    case 'agressivite': return `${sg(r1(b.attraction))} d'attraction vers les cibles`;
    // (2/12, Louis) on affiche des NIVEAUX : les % ne s'additionnent pas (3 pièces à « 26 + 23 + 19 % » ≠ 68 %)
    case 'blocage': return `${sg(r1(n)).replace('.', ',')} niv. de Blocage (≈ ${r0(b.blocage * 100)} % à lui seul)`;
    case 'critique': return `${sg(r0(b.crit * 100))} % de chance de critique`;
    case 'puissance': return `${sg(r0(b.tours - a.tours))} tr/min`;
    case 'elan': return `${sg(r0((b.vitesse - a.vitesse) * 100))} cm/s d'élan`;
    case 'precision': return `${sg(r0((b.parfait - a.parfait) * 100))} % de zone PARFAIT`;
    case 'multi': return `${sg(b.toupies - a.toupies)} toupie par lancer`;
    case 'nid': return `${sg(b.nid - a.nid)} cafards sur le bureau`;
    case 'prime': return `${sg(r0((b.prime - 1) * 100))} % d'argent par cafard`;
    case 'chance': return `${r0(b.chanceDore * 100)} % de cafards dorés`;
    case 'combo': return `${sg(r0((b.comboBonus - a.comboBonus) * 100))} % par cafard en combo`;
    case 'vitalite': return `${sg(b.pvBonus - a.pvBonus)} PV au départ`;
    case 'tirelire': return a.tauxInteret ? `${sg(Math.round((b.tauxInteret - a.tauxInteret) * 100))} % par tranche de 5 💰` : 'plus de plafond d\'intérêts, +35 % par tranche';
    case 'veine': return `${sg(Math.round((probaMieux(b.veine) - probaMieux(a.veine)) * 100))} % d'offres rares ou mieux`;
    default: return STAT[id].fmt(b); // pouvoirs (feu, souffle, éclairs, tourbillon) : la valeur obtenue
  }
}

// Style de duel d'une toupie (comme en compétition, docs/DUELS-STYLES.md) : d'après la somme des niveaux de chaque famille
// de stats. Affiché au bilan pour l'adversaire suivant : on peut s'adapter (contre une Attaque, Poids/Inertie…).
export const STYLES = {
  attaque: { nom: 'Attaque', icone: '⚔️', contre: 'Défense (Poids, Inertie)' },
  defense: { nom: 'Défense', icone: '🛡️', contre: 'Endurance (Endurance, Glisse)' },
  endurance: { nom: 'Endurance', icone: '🔋', contre: 'Attaque (Lames, Élan)' },
  equilibre: { nom: 'Équilibre', icone: '⚖️', contre: 'ce qui te réussit' },
};
export function styleToupie(niv) {
  const S = l => l.reduce((a, id) => a + Math.max(0, niv[id] || 0), 0);
  const sc = { attaque: S(['lames', 'elan', 'agressivite', 'critique']), defense: S(['poids', 'inertie', 'equilibre', 'diametre']), endurance: S(['endurance', 'glisse', 'souffle']) };
  const [[a, va], [, vb]] = Object.entries(sc).sort((x, y) => y[1] - x[1]);
  return va < 3 || va < vb * 1.3 ? 'equilibre' : a;
}

// PV de départ d'un joueur : le total commun + la Vitalité de ses pièces
export const pvDepart = (base, equipe, nivPieces = {}) => base + statsToupie(equipe, {}, nivPieces).pvBonus;
