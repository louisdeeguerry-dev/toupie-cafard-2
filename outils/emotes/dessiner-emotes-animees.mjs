// Émoticônes ANIMÉES de toupie (17/12 soir, Louis : « des trucs animés comme dans Clash Royale, 5 ou 6, simples à comprendre :
// un personnage qui rigole, qui dit bonjour, qui pleure… avec des toupies personnifiées »). Remplace la 1re version fixe
// (dessiner-emotes.mjs, PNG gardés). La mascotte « Pivot » : une petite toupie orange. Chaque émoticône est un SVG animé
// (CSS interne), ouvrable et retouchable dans Inkscape : assets/emotes/<id>.svg. Usage : node outils/emotes/dessiner-emotes-animees.mjs
import fs from 'node:fs';

const TRAIT = '#3b200c', CORPS = '#f39a4b', OMBRE = '#d9702a', DISQUE = '#ffb866', BANDE = '#ffe29a';
const S = 'stroke="' + TRAIT + '" stroke-linejoin="round" stroke-linecap="round"';

// Le corps de Pivot (sans visage) ; `teinte` : couleur du corps
const corps = (teinte = CORPS, ombre = OMBRE) => `
  <path d="M58 122 L64 133 L70 122 Z" fill="#8d8d96" ${S} stroke-width="3"/>
  <path d="M17 50 Q20 92 64 124 Q108 92 111 50 Z" fill="${teinte}" ${S} stroke-width="4.5"/>
  <path d="M30 60 Q34 92 64 116 Q50 96 44 62 Z" fill="${ombre}" opacity=".55"/>
  <path d="M34 104 Q64 118 94 104" fill="none" stroke="${BANDE}" stroke-width="5" stroke-linecap="round" opacity=".9"/>
  <rect x="57" y="12" width="14" height="26" rx="6" fill="#9a5f2c" ${S} stroke-width="4"/>
  <ellipse cx="64" cy="48" rx="49" ry="15" fill="${DISQUE}" ${S} stroke-width="4.5"/>
  <path d="M28 44 Q64 34 100 44" fill="none" stroke="#fff4d6" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
const oeil = (x, y, r = 7.5) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.82}" ry="${r}" fill="${TRAIT}"/><circle cx="${x + 2}" cy="${y - 3}" r="${r * 0.33}" fill="#fff"/>`;
const joues = `<ellipse cx="36" cy="88" rx="7" ry="4.5" fill="#ff6f6f" opacity=".55"/><ellipse cx="92" cy="88" rx="7" ry="4.5" fill="#ff6f6f" opacity=".55"/>`;
const bras = d => `<path d="${d}" fill="none" stroke="${TRAIT}" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${CORPS}" stroke-width="4.5" stroke-linecap="round"/>`;
const etincelle = (cls, x, y, r = 10) => `<path class="${cls}" d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3} Z" fill="#ffe066" ${S} stroke-width="2.5"/>`;
const svg = (style, contenu) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140">
<style>* { transform-box: view-box; } ${style}</style>
<g transform="translate(6 2)">${contenu}</g>
</svg>
`;
const larme = (cls, x) => `<g class="${cls}"><path d="M${x} 80 Q${x - 4} 88 ${x} 92 Q${x + 4} 88 ${x} 80 Z" fill="#7fd3ff" ${S} stroke-width="2"/></g>`;
const fumee = (cls, x) => `<g class="${cls}"><circle cx="${x}" cy="24" r="7" fill="#cfcfd6" ${S} stroke-width="3"/></g>`;

export const EMOTES = {
  // Salut : Pivot sourit et agite son petit bras
  salut: svg(`.b{transform-origin:110px 76px;animation:s .45s ease-in-out infinite alternate}@keyframes s{from{transform:rotate(-28deg)}to{transform:rotate(18deg)}}
    .t{transform-origin:64px 128px;animation:p 1.8s ease-in-out infinite}@keyframes p{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
    .y{transform-origin:64px 72px;animation:cl 2.6s infinite}@keyframes cl{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.1)}}`,
    `<g class="t">${corps()}<g class="y">${oeil(46, 72)}${oeil(80, 72)}</g>
     <path d="M46 88 Q64 104 82 88 Z" fill="#7a2a12" ${S} stroke-width="4"/>${joues}
     <g class="b">${bras('M106 76 L124 50')}<circle cx="126" cy="45" r="8" fill="${BANDE}" ${S} stroke-width="3.5"/></g></g>`),

  // Haha : Pivot rit aux éclats, il sautille, des « HA » apparaissent
  haha: svg(`.t{transform-origin:64px 128px;animation:j .3s ease-in-out infinite alternate}@keyframes j{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-7px) rotate(4deg)}}
    .h1,.h2{opacity:0;animation:h 1s infinite}.h2{animation-delay:.5s}@keyframes h{0%{opacity:0;transform:scale(.4)}30%{opacity:1;transform:scale(1.1)}70%{opacity:1;transform:scale(1)}100%{opacity:0}}
    .h1{transform-origin:112px 22px}.h2{transform-origin:14px 34px}`,
    `<g class="t">${corps()}
      <path d="M36 66 L50 72 L36 78" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M92 66 L78 72 L92 78" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M42 84 Q64 84 86 84 Q84 110 64 112 Q44 110 42 84 Z" fill="#7a2a12" ${S} stroke-width="4"/>
      <path d="M52 102 Q64 95 76 102 Q70 110 64 110 Q58 110 52 102 Z" fill="#ff7b8a"/>
      <path d="M44 84 L84 84 L82 90 L46 90 Z" fill="#fff"/>
      <path d="M28 76 Q20 84 24 92 Q30 94 31 86 Z" fill="#7fd3ff" ${S} stroke-width="2.5"/><path d="M100 76 Q108 84 104 92 Q98 94 97 86 Z" fill="#7fd3ff" ${S} stroke-width="2.5"/></g>
     <text class="h1" x="98" y="30" font-family="Arial Black, Arial" font-weight="900" font-size="18" fill="#ffd34d" stroke="${TRAIT}" stroke-width="3" paint-order="stroke">HA</text>
     <text class="h2" x="0" y="40" font-family="Arial Black, Arial" font-weight="900" font-size="15" fill="#ffd34d" stroke="${TRAIT}" stroke-width="3" paint-order="stroke">HA</text>`),

  // Ouin : Pivot pleure à chaudes larmes, les larmes coulent en continu
  ouin: svg(`.t{transform-origin:64px 128px;animation:q .22s ease-in-out infinite alternate}@keyframes q{from{transform:rotate(-1.5deg)}to{transform:rotate(1.5deg)}}
    .l{animation:l .9s linear infinite}.l2{animation-delay:.45s}@keyframes l{from{transform:translateY(-4px);opacity:1}to{transform:translateY(34px);opacity:0}}
    .m{transform-origin:64px 98px;animation:m .25s infinite alternate}@keyframes m{from{transform:scaleX(1)}to{transform:scaleX(.82)}}`,
    `<g class="t">${corps('#eaa46c', '#b9763f')}
      <path d="M36 64 Q44 60 52 66" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/><path d="M92 64 Q84 60 76 66" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/>
      <path d="M38 76 Q46 70 54 76" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/><path d="M74 76 Q82 70 90 76" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>
      <g class="m"><path d="M50 100 Q57 92 64 100 Q71 92 78 100" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
      ${larme('l', 46)}${larme('l l2', 46)}${larme('l l2', 82)}${larme('l', 82)}</g>`),

  // Grrr : Pivot est furieux, il tremble, tout rouge, et fume de la tête
  grrr: svg(`.t{animation:g .07s linear infinite alternate}@keyframes g{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
    .f{animation:f 1.1s ease-out infinite}.f2{animation-delay:.55s}@keyframes f{from{transform:translateY(10px) scale(.5);opacity:1}to{transform:translateY(-14px) scale(1.4);opacity:0}}
    .g1{transform-origin:22px 24px}.g2{transform-origin:106px 24px}`,
    `${fumee('f g1', 22)}${fumee('f f2 g1', 22)}${fumee('f f2 g2', 106)}${fumee('f g2', 106)}
     <g class="t">${corps('#ef5a3c', '#b8301c')}
      <path d="M34 60 L54 68" stroke="${TRAIT}" stroke-width="6" stroke-linecap="round"/><path d="M94 60 L74 68" stroke="${TRAIT}" stroke-width="6" stroke-linecap="round"/>
      ${oeil(47, 76, 6)}${oeil(81, 76, 6)}
      <rect x="44" y="88" width="40" height="15" rx="5" fill="#fff" ${S} stroke-width="4"/><path d="M54 88 V103 M64 88 V103 M74 88 V103 M44 95.5 H84" stroke="${TRAIT}" stroke-width="2.5"/></g>`),

  // Bravo : clin d'œil, pouce levé qui rebondit, étincelles
  bravo: svg(`.p{transform-origin:104px 84px;animation:pp .4s ease-in-out infinite alternate}@keyframes pp{from{transform:translateY(3px) rotate(-8deg)}to{transform:translateY(-6px) rotate(6deg)}}
    .e{animation:e 1s infinite}.e2{animation-delay:.5s}@keyframes e{0%,100%{transform:scale(.2);opacity:0}50%{transform:scale(1);opacity:1}}
    .e1{transform-origin:14px 24px}.e2{transform-origin:20px 100px}`,
    `${corps()}${oeil(46, 72)}<path d="M74 73 Q82 66 90 73" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>
     <path d="M46 88 Q64 104 82 88 Z" fill="#7a2a12" ${S} stroke-width="4"/>${joues}
     <g class="p">${bras('M100 86 L112 82')}<rect x="104" y="68" width="22" height="20" rx="5" fill="${BANDE}" ${S} stroke-width="3.5"/>
       <path d="M108 69 L111 54 Q117 52 118 58 L116 68" fill="${BANDE}" ${S} stroke-width="3.5"/></g>
     ${etincelle('e e1', 14, 24)}${etincelle('e e2', 20, 100, 8)}`),

  // Wow : Pivot écarquille les yeux et sursaute
  wow: svg(`.t{animation:w 1.2s ease-out infinite}@keyframes w{0%,60%,100%{transform:translateY(0)}18%{transform:translateY(-12px)}34%{transform:translateY(0)}}
    .o{animation:o 1.2s ease-out infinite}@keyframes o{0%,60%,100%{transform:scale(1)}18%{transform:scale(1.3)}}
    .o1{transform-origin:46px 72px}.o2{transform-origin:82px 72px}
    .e{opacity:0;animation:e 1.2s infinite;transform-origin:64px 12px}@keyframes e{0%,100%{opacity:0;transform:scale(.4)}20%{opacity:1;transform:scale(1.1)}55%{opacity:0}}`,
    `<g class="t">${corps()}
      <g class="o o1"><circle cx="46" cy="72" r="11" fill="#fff" ${S} stroke-width="4"/><circle cx="47" cy="73" r="6" fill="${TRAIT}"/><circle cx="49" cy="70" r="2.2" fill="#fff"/></g>
      <g class="o o2"><circle cx="82" cy="72" r="11" fill="#fff" ${S} stroke-width="4"/><circle cx="83" cy="73" r="6" fill="${TRAIT}"/><circle cx="85" cy="70" r="2.2" fill="#fff"/></g>
      <path d="M40 56 Q46 50 54 54" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/><path d="M88 56 Q82 50 74 54" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="64" cy="100" rx="8" ry="10" fill="#7a2a12" ${S} stroke-width="4"/>${joues}</g>
     <g class="e"><path d="M40 6 L46 16 M64 0 V12 M88 6 L82 16" stroke="#ffd34d" stroke-width="4.5" stroke-linecap="round"/></g>`),

  // --- À débloquer (hors de la banque de départ) ---
  // Écrasé ! : Pivot rebondit fièrement sur un cafard qui s'aplatit
  ecrase: svg(`.t{animation:t .8s ease-in infinite}@keyframes t{0%,100%{transform:translateY(-16px)}50%{transform:translateY(0)}}
    .k{transform-origin:64px 122px;animation:k .8s ease-in infinite}@keyframes k{0%,100%{transform:scaleY(1)}50%,60%{transform:scaleY(.45)}}`,
    `<g transform="translate(64 70) scale(.86) translate(-64 -70)"><g class="k"><g transform="translate(0 108)">
      <path d="M20 14 L4 4 M24 20 L2 24 M30 22 L14 32 M98 14 L118 6 M100 20 L122 22 M94 22 L110 32" stroke="${TRAIT}" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="64" cy="16" rx="46" ry="10" fill="#7a4520" ${S} stroke-width="3.5"/><ellipse cx="18" cy="14" rx="10" ry="8" fill="#5a3214" ${S} stroke-width="3"/>
      <path d="M12 10 l5 5 m0 -5 l-5 5 M20 10 l5 5 m0 -5 l-5 5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g></g>
     <g class="t"><g transform="translate(0 -14)">${corps()}
      <path d="M36 70 Q46 64 56 70" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/><path d="M72 70 Q82 64 92 70" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M52 92 Q66 98 80 86" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>${joues}</g></g></g>`),

  // Étourdie : Pivot vacille, des étoiles tournent au-dessus de sa tête
  etourdie: svg(`.t{transform-origin:64px 128px;animation:v 1.1s ease-in-out infinite alternate}@keyframes v{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
    .s{transform-origin:64px 14px;animation:o 1.4s linear infinite}@keyframes o{to{transform:rotate(360deg)}}`,
    `<g class="t">${corps()}
      <path d="M46 72 m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -5 -5 a2 2 0 1 1 2 2" fill="none" stroke="${TRAIT}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M82 72 m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -5 -5 a2 2 0 1 1 2 2" fill="none" stroke="${TRAIT}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M48 96 Q56 90 64 96 Q72 102 80 94" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/></g>
     <g class="s"><path d="M34 8 L37 14 L44 15 L39 19 L40 26 L34 22 L28 26 L29 19 L24 15 L31 14 Z" fill="#ffe066" ${S} stroke-width="2.5"/>
      <path d="M94 8 L97 14 L104 15 L99 19 L100 26 L94 22 L88 26 L89 19 L84 15 L91 14 Z" fill="#ffe066" ${S} stroke-width="2.5"/></g>`),

  // En feu : Pivot, décidé, entouré de flammes qui dansent
  feu: svg(`.f{transform-origin:64px 122px;animation:f .3s ease-in-out infinite alternate}@keyframes f{from{transform:scaleY(.92) skewX(-3deg)}to{transform:scaleY(1.08) skewX(3deg)}}`,
    `<g class="f"><path d="M20 120 Q4 80 22 50 Q24 70 34 74 Q28 40 52 14 Q52 44 64 50 Q66 24 86 8 Q84 40 96 56 Q102 44 104 34 Q126 70 108 120 Z" fill="#ff8a1f" ${S} stroke-width="3.5"/>
      <path d="M32 120 Q22 92 34 74 Q40 90 48 92 Q46 64 62 46 Q64 74 76 78 Q82 64 88 56 Q104 88 96 120 Z" fill="#ffd34d"/></g>
     ${corps()}<path d="M36 64 L56 70" stroke="${TRAIT}" stroke-width="5" stroke-linecap="round"/><path d="M92 64 L72 70" stroke="${TRAIT}" stroke-width="5" stroke-linecap="round"/>
     ${oeil(47, 78, 6.5)}${oeil(81, 78, 6.5)}<path d="M50 94 Q64 100 78 94" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>`),
};

fs.mkdirSync('assets/emotes', { recursive: true });
for (const [id, s] of Object.entries(EMOTES)) fs.writeFileSync(`assets/emotes/${id}.svg`, s);
console.log(Object.keys(EMOTES).length, 'émoticônes animées dans assets/emotes');
