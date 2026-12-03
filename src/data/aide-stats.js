// Explications DÉTAILLÉES de chaque stat (Réglages → « Comment marche chaque stat »), écrites d'après ce que fait le code
// (stats.js, physics.js). Repère : la ROTATION d'une toupie est sa « vie » : elle tombe quand sa rotation passe sous son seuil.
export const AIDE_STATS = {
  endurance: 'La rotation s\'use toute seule avec le temps (frottement de la pointe). L\'Endurance ralentit cette usure. « X s de rotation » = combien de temps une toupie tourne seule, sans aucun choc, avant de tomber. Elle AMORTIT aussi les coups reçus en duel (jusqu\'à environ −30 %), protection que les Lames percent en partie. Style ENDURANCE : bat la Défense à l\'usure, encaisse mieux l\'Attaque.',
  diametre: 'La largeur de la toupie (en cm). Plus large = elle touche plus de cafards à chaque passage et sa zone de contact en duel est plus grande. Le halo vert/rouge au sol montre sa vraie taille.',
  poids: 'La masse de la toupie (en grammes). En ATTAQUE : il compte avec la vitesse (force d\'impact = vitesse × poids) : lourde ET rapide, elle frappe très fort ; lourde mais immobile, elle ne fait pas plus mal qu\'une autre. Quand elle est TOUCHÉE : le poids ne change pas les dégâts reçus, mais une toupie lourde est moins projetée (et son attaquant recule), alors qu\'une toupie légère part loin et gagne de l\'élan : un atout sur un terrain rebondissant, un handicap sur un terrain collant. Le poids ne change pas la vitesse à laquelle la toupie ralentit toute seule.',
  glisse: 'Le frottement de la pointe sur le plateau. Plus de Glisse = la toupie garde sa vitesse de déplacement plus longtemps et se balade davantage. « cm/s de balade » = sa vitesse de déplacement moyenne. Ce n\'est PAS sa vitesse de rotation.',
  lames: 'Les dégâts de chaque contact, contre les cafards comme contre les toupies : ×1 de base, chaque niveau multiplie. Style ATTAQUE.',
  inertie: '« X % de perte au choc » : quand la toupie est FRAPPÉE (par un cafard ou une toupie), la rotation qu\'elle perd est réduite de X % (ou augmentée si c\'est un malus, ex. « +16 % de perte au choc » = elle perd 16 % de rotation EN PLUS à chaque coup reçu). Ça ne change ni sa vitesse de déplacement ni son élan. Style DÉFENSE.',
  equilibre: '« Tombe sous X % » : la toupie s\'arrête quand sa rotation descend sous X % de sa rotation de départ. Plus d\'Équilibre = elle tient debout plus bas, donc plus longtemps. Elle fait aussi reculer l\'attaquant moins stable qu\'elle.',
  rebond: 'Le Rebond aide la toupie contre les bords, de deux façons. 1) ROTATION : chaque choc contre un bord coûte 2 % de rotation sans Rebond, puis de moins en moins (1 % au niveau 3, 0,6 % au niveau 5, 0,2 % au niveau 10). 2) DÉPLACEMENT : sur un bord normal, la toupie repart avec X % de sa vitesse (60 % de base, vers 100 % sans jamais accélérer). Trampoline : la vitesse est toujours gardée, et le Rebond ajoute un léger gain (jusqu\'à +5 % par bande, jamais plus vite que son lancer). Collant : la toupie s\'englue (15 % de vitesse gardée) ; avec beaucoup de Rebond, jusqu\'à 75 %, et elle perd moins de rotation. Idéal pour une toupie qui rebondit beaucoup (Élan, Laser).',
  agressivite: 'La toupie tourne d\'elle-même vers les cafards proches et, en duel, vers la toupie adverse (c\'est la SEULE attraction entre toupies, avec le Tourbillon). Le prix à payer en duel : pour foncer sur l\'adversaire, la toupie change sans arrêt de direction, et ces virages forcés frottent sa pointe sur le plateau. Résultat : elle perd sa rotation plus vite toute seule (« +X % d\'usure en duel » : à +20 %, une toupie qui tiendrait 30 s seule n\'en tient plus que 25). Contre les cafards, aucun coût. Style ATTAQUE.',
  blocage: 'En duel, à chaque CHOC reçu (pas les éclairs, le laser, le feu ni les toiles), une chance de l\'annuler complètement (« 🛡️ Bloqué », 0 % de rotation perdue). ATTENTION : ce sont les NIVEAUX qui s\'additionnent, pas les %. On additionne d\'abord les niveaux de toutes tes pièces et de tes achats, puis : % bloqués = 60 % × (1 − e^(−0,12 × niveaux)). Niveau 2 : 13 % · 5 : 27 % · 10 : 42 % · 20 : 55 % · jamais plus de 60 %. Exemple : Âme carapace niv. 5 (4,7 niveaux) + Base à écailles niv. 5 (4 niveaux) + Couronne bouclier niv. 5 (3,3 niveaux) = 12 niveaux → 46 % des coups bloqués (et non 26 + 23 + 19 = 68 %). Chaque niveau en plus compte un peu moins : c\'est voulu, pour qu\'une toupie ne devienne jamais intouchable.',
  critique: '« X % de chance » : à chaque coup porté, contre un cafard comme contre une toupie, X % de chance que ce coup fasse ×2 dégâts (une toupie frappée par un critique perd 2× plus de rotation). Au-delà de 100 % de chance, le surplus rend les critiques encore plus forts (125 % → coups ×2,5).',
  feu: 'La toupie laisse une traînée de flammes au sol. Un cafard dans les flammes brûle : « brûlure X % d\'un coup/s » = chaque seconde passée dedans lui fait X % des dégâts d\'un coup ; les flammes durent « Y s ». En duel, la toupie adverse qui traverse tes flammes perd un peu de rotation (l\'Endurance la protège en partie). Tes propres flammes ne te brûlent jamais.',
  souffle: 'Second souffle : chaque cafard écrasé redonne de la rotation à la toupie, mais de moins en moins. « +X % au 1er cafard » = le 1er cafard redonne X % de la rotation de départ, le 2e la moitié, le 3e le quart, etc. Au total, jamais plus de 2× le premier gain par lancer (« Y % max »). En duel : chaque coup porté à l\'adversaire en redonne aussi, moitié moins fort, et de la même manière dégressive. Ça empêche une toupie d\'endurance de ne jamais tomber.',
  tornade: 'Tourbillon : la toupie crée un tourbillon autour d\'elle qui attire les cafards proches (sa portée part de son bord). En duel, il attire aussi la toupie adverse, d\'autant plus qu\'elle est légère.',
  arc: 'Bobine Tesla : chaque tour de la toupie charge la bobine, et il faut 1800 tours pour lancer un éclair. Donc la cadence dépend de la rotation : à 600 tours/s (toupie de base, lancer parfait), un éclair toutes les 3 s ; à 1200 tours/s, toutes les 1,5 s ; à 300 tours/s (toupie fatiguée), toutes les 6 s. L\'éclair frappe à distance l\'ennemi le plus proche dans la portée (la toupie adverse en priorité) avec la force d\'un coup de ta toupie (tes Lames comptent) × le pourcentage affiché. Pas de propagation. Sans cible à portée, la charge attend. CADENCE ET FORCE (30/11) : chaque stat ne compte qu\'une fois. La CADENCE suit la vitesse de rotation (les tours chargent la bobine) ET la vitesse de déplacement (le frottement : ×0,5 à l\'arrêt, ×1 en moyenne, jusqu\'à ×2) ; plus la toupie ralentit, plus les éclairs s\'espacent. La FORCE d\'un éclair suit le POIDS (une toupie lourde génère plus d\'électricité), × Lames × puissance de l\'Arc, sans les vitesses. Il ignore la défense de la cible.',
  toile: 'Lance-toile (Filière d\'araignée) : chaque tour de la toupie tire du fil, et il faut 2400 tours pour tisser une toile. À 600 tours/s, une toile toutes les 4 s ; à 300 tours/s, toutes les 8 s. La toile est lancée vers l\'ennemi le plus proche (jusqu\'à 25 cm) et se pose au sol : c\'est un PIÈGE. Une toupie adverse qui passe dessus est freinée (moins si elle est lourde) et perd de la rotation tant qu\'elle est dessus ; un cafard s\'y englue et avance 4× moins vite. Tes propres toiles ne te gênent jamais, et la Traînée de feu les brûle. La toile dure quelques secondes, et il n\'y a pas de limite au nombre de toiles. Cadence : vitesse de rotation × frottement (vitesse de déplacement), comme la Bobine Tesla. Taille de la toile : selon le POIDS de la toupie. Tes toiles sont BLEUES (elles ne te gênent pas), celles de l\'adversaire ROUGES (piège).',
  laser: 'À chaque rebond sur un bord, une ligne de laser se tend (départ → 1er bord, puis bord → bord). La PREMIÈRE chose qui traverse une ligne (cafard ou toupie adverse) la casse et prend des dégâts : plus la ligne est longue, plus elle fait mal. Ta toupie ne casse pas ses propres lignes. Pas de limite de lignes.',
  puissance: 'La rotation de départ de la toupie (en tours) : c\'est sa « vie » de départ. Plus de Puissance = elle encaisse plus de coups avant de tomber. Elle accélère aussi la Bobine Tesla et le Lance-toile. La vitesse de rotation ne change PAS les dégâts d\'un coup (seuls la vitesse de déplacement et le poids comptent).',
  elan: 'La vitesse de déplacement au lancer (en cm/s) : la toupie part plus vite et plus loin. Les dégâts d\'un coup viennent de la FORCE D\'IMPACT = vitesse de déplacement × poids : une toupie rapide ET lourde frappe très fort ; lente, son poids ne l\'aide pas à frapper. L\'Élan use aussi un peu moins la toupie en duel. Style ATTAQUE.',
  precision: 'La largeur de la zone PARFAIT sur la jauge de lancer. Cette zone verte est placée AU HASARD à chaque lancer : lâche quand la jauge est dedans pour un lancer PARFAIT = +25 % de rotation (Puissance) et +25 % de vitesse (Élan). Hors de la zone, plus tu en es loin, moins le lancer est puissant (jusqu\'à 35 %). Plus de Précision = zone plus large, donc PARFAIT plus facile.',
  multi: 'Multi-lancer : plusieurs toupies lancées d\'un coup, en éventail. L\'engrenage double en ajoute une, l\'offre mythique Multi-lancer de la boutique une autre : jusqu\'à 3 toupies. Chaque toupie est ENTIÈRE (mêmes stats, même force, même rotation qu\'une toupie seule) : c\'est le LANCEUR qui paie (l\'Engrenage double retire beaucoup d\'Élan et de Puissance : elles partent lentement). PV infligés en duel : somme des % ÷ √(nombre de toupies). Au chrono, c\'est la meilleure toupie de chaque camp qui compte.',
  nid: 'Plus de cafards sur le bureau à chaque lancer (le bureau est rempli jusqu\'à 10 + Nid), donc plus d\'argent… s\'ils meurent.',
  prime: '« ×X argent par cafard » : chaque cafard écrasé rapporte X fois plus de 💰.',
  chance: '« X % de cafards dorés » : chance qu\'un cafard soit doré. Un cafard doré rapporte +80 %. Ce bonus S\'AJOUTE à celui du Combo (il ne se multiplie pas) : un doré dans un combo à +50 % rapporte +130 %, pas ×2,7. 10 niveaux de Trèfle donnent environ 16 % de cafards dorés.',
  combo: 'Écraser plusieurs cafards à la suite (dans un court délai) augmente l\'argent de chacun ; le Combo agrandit ce délai et le bonus de chaîne. Ce bonus de chaîne s\'ajoute à celui des cafards dorés (il ne se multiplie pas).',
  tirelire: 'Intérêts : à chaque fin de manche, +1 💰 par tranche de 5 💰 gardés, jusqu\'à « X 💰 d\'intérêts max ».',
  veine: 'La boutique propose plus souvent des offres rares, épiques ou légendaires. Elles donnent plus d\'effet mais coûtent un peu plus cher : rare = effet ×1,5 pour un prix ×1,3 ; épique = effet ×2 pour un prix ×1,6 ; légendaire = effet ×3 pour un prix ×2,2. Une offre rare reste donc une bonne affaire, sans l\'être trop.',
};

// Comment le jeu calcule tout (Réglages et atelier → « 📖 Explication des stats ») : formules réelles de physics.js, match.js, stats.js
export const AIDE_CALCULS = `
<h4>🧮 Comment le jeu calcule tout</h4>
<div class="aide"><b>🪳 Un coup sur un cafard</b><br>
Dégâts = <b>2,6 × Lames × (1 + 0,45 × force d'impact)</b> × hasard (0,9 à 1,1) × critique (×2 si coup critique).<br>
· <b>Force d'impact</b> = (vitesse ÷ 0,95 m/s) × (poids ÷ 20 g) : à l'arrêt, 0, quel que soit le poids ; une toupie standard lancée à fond : 1 (dégâts ×1,45) ; deux fois plus lourde à la même vitesse : 2 (×1,9). Aucune limite.<br>
· La vitesse de ROTATION ne change pas les dégâts.<br>
· Un cafard <b>blindé</b> retire son armure des dégâts (au moins 15 % passent toujours).</div>
<div class="aide"><b>⚔️ Un coup entre deux toupies</b> (la rotation que perd celle qui est touchée)<br>
Coup = rotation de départ de la cible × (1 % + 26 % × <b>force d'impact</b>) × Lames → <b>adouci</b> au-delà de 10 % → × critique → × <b>défense de la cible</b> (Inertie et Endurance, appliquées sur le coup réel : un tank encaisse vraiment).<br>
· <b>Force d'impact</b> = (vitesse d'impact en m/s) × (poids de l'attaquant ÷ 20 g) : une toupie lourde mais lente ne fait pas plus mal qu'une légère lente ; à l'arrêt, elle ne fait presque rien. La vitesse de ROTATION ne compte pas.<br>
· <b>Vitesse d'impact</b> (m/s, vitesse de rapprochement des deux toupies) : compte en entier jusqu'à 1 m/s, puis en racine (2 m/s → ×1,4) ; aucune limite.<br>
· <b>Inertie</b> de la cible : « −16 % de perte au choc » = ×0,84 (compte à la puissance 0,8).<br>
· <b>Le poids de la cible ne change PAS ses dégâts</b> : une toupie légère n'encaisse pas plus, elle est seulement plus projetée (elle gagne de l'élan : un atout sur un terrain rebondissant, un handicap sur un terrain collant).<br>
· <b>Endurance</b> de la cible : elle amortit aussi les coups (jusqu'à environ −30 % pour une toupie très endurante) ; les Lames de l'attaquant percent en partie cette protection.<br>
· <b>Multi-lancer</b> : chaque toupie frappe ×0,45 par toupie en plus.<br>
· <b>Coups énormes adoucis</b> : au-delà de 10 % de la rotation de la cible, le surplus compte en logarithme. Un coup plus fort fait toujours plus mal, mais pas proportionnellement. Entre deux toupies d'attaque, un ou deux coups suffisent ; un tank en encaisse 4 ou 5.<br>
· <b>Coup glissant</b> : une toupie qui file à plus de 0,5 m/s encaisse moins (contact bref).<br>
· <b>Défense</b> : l'attaquant qui frappe une toupie plus lourde ou plus stable perd lui aussi de la rotation (recul).</div>
<div class="aide"><b>💨 Projection</b><br>
Vitesse donnée à la toupie touchée = 0,008 × rotation perdue (en tours) ÷ (masse ÷ 20 g). Plus le coup fait mal, plus elle part loin ; son poids la retient. Aucune limite.</div>
<div class="aide"><b>🌀 Chute et usure</b><br>
Une toupie tombe quand sa rotation passe sous son <b>seuil</b> (25 % de sa rotation de départ ; l'Équilibre le baisse). Elle perd aussi un peu de rotation chaque seconde (frottement de la pointe : l'Endurance le réduit ; de grosses Lames freinent dans l'air). Le poids ne change PAS ce ralentissement.</div>
<div class="aide"><b>🏁 Qui gagne un duel</b><br>
Le premier camp dont toutes les toupies sont tombées perd. Si l'autre tombe moins de 0,3 s après : <b>égalité</b>, les deux perdent 5 PV. Au bout de 25 s : <b>mort subite</b>, les toupies encore debout perdent leur rotation de plus en plus vite jusqu'à ce que l'une tombe vraiment. <b>Points de vie</b> : chaque joueur commence avec 100 PV (plus avec la Vitalité). Le perdant perd le <b>% de rotation qui reste aux toupies gagnantes</b> (additionné si elles sont plusieurs) : une gagnante à 30 % lui retire 30 PV. ×2 à partir de l'étape 6. Au moins 5 PV ; égalité : 5 PV chacun. À 0 PV, on est éliminé.</div>
<div class="aide"><b>💰 L'argent d'un cafard</b><br>
Gain = 1,5 💰 × bonus d'étape (+20 % par étape) × espèce (les gros cafards rapportent plus) × Prime × (1 + <b>bonus doré</b> + <b>bonus de combo</b>). Les deux bonus <b>s'additionnent</b> : un cafard doré (+80 %) dans un combo à +50 % rapporte +130 %. Les centimes sont gardés. En fin de manche : revenu fixe + intérêts (Tirelire).</div>
<div class="aide"><b>🛒 Les achats</b><br>
Chaque niveau acheté d'une même stat compte un peu moins que le précédent : effet total = ln(1 + 0,06 × niveaux) ÷ 0,06 (1er ≈ 0,97 ; 3e ≈ 0,87 ; 10e ≈ 0,64). Les niveaux des pièces comptent en entier. Offres rares : effet ×1,5 / ×2 / ×3 pour un prix ×1,3 / ×1,6 / ×2,2.</div>`;

// ---------------------------------------------------------------- TOUTES les formules (2/12, Louis : « aucune stat cachée »)
// Les chiffres viennent DIRECTEMENT des réglages du jeu (CHOC, BORDS, PARTIE…) : ce texte ne peut plus être en retard sur le code.
// L'ancien texte AIDE_CALCULS (plus haut) est gardé pour l'historique mais n'est plus affiché (obsolète).
export function aideCalculs(K) {
  const { CHOC: C, BORDS: B, PARTIE: P, CAFARDS: CF, ECONOMIE: E, TOURS_ECLAIR, TOURS_TOILE, PV_PAR_VITALITE, TIRELIRE_PAR_NIVEAU } = K;
  const n = (x, d = 2) => String(+(+x).toFixed(d)).replace('.', ','), pc = x => n(x * 100, 1) + ' %';
  const bloc = (titre, corps) => `<div class="aide"><b>${titre}</b><br>${corps}</div>`;
  return `<h4>🧮 Toutes les formules du jeu (rien n'est caché)</h4>
<p class="petit">Règle des niveaux : une stat à <b>L</b> niveaux vaut <b>× (1 + a × L)</b> (un malus : ÷ (1 + a × |L|)). Les niveaux des pièces comptent en entier ;
les niveaux ACHETÉS comptent un peu moins à chaque achat : effet = ln(1 + 0,06 × achats) ÷ 0,06. Une offre rare donne ×1,5 / ×2 / ×3 niveaux pour un prix ×1,3 / ×1,6 / ×2,2.</p>
${bloc('📊 Chaque stat', `
· <b>Diamètre</b> : rayon 4,6 cm × (1 + 0,08 L) · <b>Poids</b> : 20 g × (1 + 0,15 L) · <b>Lames</b> : dégâts × (1 + 0,15 L)<br>
· <b>Inertie</b> : rotation perdue aux chocs ÷ (1 + 0,12 L) (en duel, compte à la puissance ${n(C.inertieDuel)}) · <b>Endurance</b> : usure 12 %/s ÷ (1 + 0,15 L)<br>
· <b>Glisse</b> : frottement ÷ (1 + 0,1 L), balade × (1 + 0,1 L) · <b>Puissance</b> : rotation de départ 600 tours/s × (1 + 0,19 L) · <b>Élan</b> : vitesse de lancer 0,95 m/s × (1 + 0,1 L)<br>
· <b>Équilibre</b> : tombe sous 25 % ÷ (1 + 0,06 L) de sa rotation (malus : 25 % × (1 + 0,025 |L|), jamais plus de 95 %)<br>
· <b>Critique</b> : 5 % de chance par niveau ; au-delà de 100 %, les critiques frappent plus fort (×2 × chance). Un critique = coup ×2, contre les cafards comme en duel<br>
· <b>Blocage</b> : 60 % × (1 − e^(−0,12 L)) des chocs annulés en duel · <b>Rebond</b> : vitesse gardée au bord = 100 % − 40 % × e^(−0,12 L)<br>
· <b>Précision</b> : taille de la zone PARFAIT = 100 % − 90 % × e^(−0,022 L) de la jauge · zone PARFAIT : +25 % de Puissance et d'Élan ; plus on s'en éloigne, plus le lancer est faible (jusqu'à 35 %)<br>
· <b>Vitalité</b> : +${n(PV_PAR_VITALITE)} PV de départ par niveau · <b>Nid</b> : +1 cafard par niveau (au-delà de 5, de moins en moins), de −6 à +∞`)}
${bloc('🪳 Un coup sur un cafard', `Dégâts = 2,6 × Lames × (1 + 0,45 × (vitesse ÷ 0,95 m/s) × (poids ÷ 20 g)) × hasard (0,9 à 1,1) × critique.
Frapper coûte à la toupie ${n(CHOC_COUT_CAFARD(C), 1)} tours/s × Inertie. Un cafard blindé retire son armure des dégâts (au moins 15 % passent).`)}
${bloc('⚔️ Un choc entre deux toupies (rotation perdue par la cible)', `
1. Coup brut = R × (${pc(C.base)} + ${pc(C.parImpact)} × <b>force d'impact</b>) × Lames de l'attaquant<br>
&nbsp;&nbsp;· R = 600^${n(1 - C.partRelative)} × (rotation de départ de la cible)^${n(C.partRelative)} : un coup se mesure surtout en % de la rotation de la cible (85 %), pour que la Puissance ne rende pas une toupie quasi invincible ; elle protège un peu (15 %). Le DIAMÈTRE ne compte pas<br>
&nbsp;&nbsp;· force d'impact = vitesse de rapprochement (m/s ; au-delà de 1 m/s : à la puissance ${n(C.vitesseExpo)}) × poids de l'attaquant ÷ 20 g<br>
2. Adoucissement : au-delà de ${pc(C.coupDoux)} de la rotation de la cible, le surplus compte en logarithme<br>
3. × 2 si critique<br>
4. × défense de la cible = Inertie^${n(C.inertieDuel)} × garde d'Endurance, avec garde = min(1, usure ÷ 12 %)^(${n(C.enduranceChoc)} ÷ (1 + ${n(C.percage)} × (Lames de l'attaquant − 1)))<br>
5. Coup glissant : ÷ (1 + ${n(C.glissant)} × max(0, vitesse de la cible − ${n(C.glissantSeuil)} m/s))<br>
6. Blocage de la cible : chance d'annuler TOUT le coup (rien d'autre ne se passe : ni dégâts, ni recul)<br>
7. L'attaquant paie aussi : ${pc(C.renvoiDefense)} du coup (en % de sa rotation) × min(2,5 ; poids cible ÷ poids attaquant) ÷ max(0,4 ; Inertie de la cible),
et un recul de ${pc(C.recul)} × min(2 ; max(0 ; seuil de l'attaquant ÷ seuil de la cible − 1))<br>
8. Projection : la cible part à ${n(C.projection, 3)} × rotation perdue ÷ (poids ÷ 20 g) m/s · les deux toupies se repoussent sur le côté (${n(C.poussee)} × rotation la plus faible) · un même duo ne se refrappe pas avant ${n(C.delai)} s`)}
${bloc('🌀 Usure, chute, fin de duel', `
· Hors duel : usure = 12 %/s ÷ Endurance. Après 25 s de lancer : ${pc(0.08)} de plus par seconde au-delà (le lancer ne traîne jamais)<br>
· En duel (l'usure ne démarre que quand les DEUX camps ont lancé) : usure = 12 %^${n(C.usureTassee)} × (usure normale)^${n(1 - C.usureTassee)} × ${n(C.usureDuel)}
× (1 + ${n(C.trainee)} × (Lames − 1)) [les lames freinent dans l'air] ÷ (1 + ${n(C.elanEndurance * 0.15, 3)} × niveaux d'Élan). Les extrêmes se rapprochent de la moyenne : une toupie d'attaque fragile n'est pas condamnée d'avance<br>
· Une toupie tombe sous son seuil (Équilibre). Égalité si l'autre camp tombe moins de ${n(P.fenetreEgalite)} s après<br>
· Au bout de ${P.dureeMaxDuel} s : <b>mort subite</b>, chaque toupie perd ${pc(P.mortSubite)} × (secondes écoulées depuis ${P.dureeMaxDuel} s) de sa rotation par seconde ; filet : à ${P.dureeMaxDuel + P.dureeMortSubite} s, la plus forte gagne`)}
${bloc('❤️ Points de vie', `Départ : ${P.pv} PV (+ Vitalité). Défaite = le % qui reste AU-DESSUS du seuil de chute de la (des) toupie(s) gagnante(s), arrondi au %.
Plusieurs toupies : somme des % ÷ √(nombre de toupies). × ${P.multDegats(6)} à partir de l'étape 6. Au moins ${P.degatsMin} PV ; égalité : ${P.degatsMin} PV chacun.`)}
${bloc('🎯 Plusieurs toupies (Engrenage double, Multi-lancer)', `Chaque toupie est ENTIÈRE (mêmes stats, même force, même seuil : ×${n(P.multiPartage)} aux coups, ×${n(P.multiRotation)} à la rotation).
Le prix est payé par le LANCEUR : l'Engrenage double retire beaucoup d'Élan et de Puissance (voir la pièce). Entre elles, tes toupies se bousculent sans se blesser.`)}
${bloc('⚡ Pouvoirs', `
· <b>Cadence</b> (Bobine Tesla et Lance-toile) : 1 tir tous les ${TOURS_ECLAIR} tours (Tesla) / ${TOURS_TOILE} tours (toile) × frottement = 0,5 + 0,5 × min(3 ; vitesse de déplacement ÷ ${n(C.vRefPouvoir, 3)} m/s)<br>
· <b>Éclair</b> : la cible perd ${pc(C.arcToupie)} × Lames × Arc × (poids ÷ ${n(20 * C.masseRef, 1)} g) de sa rotation (Arc = 0,6 + 0,1 × niveau ; portée 22 cm + 1,5 cm/niveau) ; ignore la défense et le Blocage<br>
· <b>Toile</b> : rayon 3,5 cm + 3 cm × (1 − e^(−0,12 × niveau)) (6,5 cm au plus), × √(poids ÷ ${n(20 * C.masseRef, 1)} g) borné entre ×0,7 et ×1,4 ; dure 6 s + 1 s/niveau ; une toupie ennemie qui passe dessus : vitesse × (1 − ${n(C.toileFrein)} × min(1 ; force ÷ poids)), rotation −${pc(C.toileRotation)} × force (force = 0,5 + 0,08 × niveau). Tes toiles (bleues) ne te gênent pas<br>
· <b>Laser</b> : chaque rebond tend une ligne ; la 1re chose qui la traverse perd ${pc(C.laserToupie)} × Laser × longueur (en diamètres d'arène × ${n(C.laserLong)}) de sa rotation (Laser = 0,35 + 0,05 × niveau)<br>
· <b>Feu</b> : les flammes brûlent ${pc(C.feuToupie)} × force de la rotation par seconde aux toupies ennemies (l'Endurance protège à moitié)<br>
· <b>Tornade</b> : attire les toupies ennemies (${n(C.tornadeToupie)} × Tornade × poids relatif) · <b>Second souffle</b> en duel : rend ${pc(C.souffleDuel)} du gain normal, ÷ 2 à chaque coup`)}
${bloc('🧱 Bords', `Bord normal : vitesse gardée = Rebond ; rotation −${pc(B.neutreRotation)} × q² (q = (100 % − Rebond) ÷ 40 % ; un malus de Rebond compte en q, pas en q²).
Trampoline : vitesse gardée à 100 % (+ jusqu'à ${pc(B.trampolineGain)} avec le Rebond, jamais plus vite que le lancer), rotation comme un bord normal.
Collant : vitesse gardée ${pc(B.collantVitesse)} → jusqu'à 75 % avec le Rebond ; rotation −${pc(B.collantRotation)} × max(0,15 ; q).`)}
${bloc('💰 Argent', `Cafard : ${n(CF.prime)} 💰 × bonus d'étape × espèce × Prime × (1 + doré +80 % + combo). Fin de manche : +${E.revenuManche} 💰 + intérêts.
Intérêts : sans Tirelire 1 💰 par tranche de ${E.interetPour} 💰 gardés (3 au plus) ; avec : × (1 + ${n(TIRELIRE_PAR_NIVEAU)} × niveau) par tranche, sans plafond, de moins en moins au-delà de 4 tranches (4 + 4 × ln(1 + (tranches − 4) ÷ 4)).`)}`;
}
const CHOC_COUT_CAFARD = C => C.ref * 0.012;
