// Émoticônes de toupie (17/12, Louis : « des émoticônes liés à la toupie, avec une personnalité, à la manière de Clash Royale »).
// La mascotte « Pivot » : une petite toupie orange au caractère bien trempé. Chaque émoticône est un SVG ouvrable et retouchable
// dans Inkscape (assets/emotes/src/*.svg) ; outils/emotes/exporter.ps1 les exporte en PNG pour le jeu (assets/emotes/*.png).
// Usage : node outils/emotes/dessiner-emotes.mjs
import fs from 'node:fs';

const TRAIT = '#3b200c', CORPS = '#f39a4b', CORPS_OMBRE = '#d9702a', DISQUE = '#ffb866', BANDE = '#ffe29a';

// Le corps de Pivot : tige, disque (couronne), cône, pointe. `teinte` colore le corps (rouge de colère…), `pose` l'incline.
function corps({ teinte = CORPS, ombre = CORPS_OMBRE, pose = 0 } = {}) {
  return `<g transform="rotate(${pose} 64 70)">
    <path d="M58 122 L64 133 L70 122 Z" fill="#8d8d96" stroke="${TRAIT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M17 50 Q20 92 64 124 Q108 92 111 50 Z" fill="${teinte}" stroke="${TRAIT}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M30 60 Q34 92 64 116 Q50 96 44 62 Z" fill="${ombre}" opacity=".55"/>
    <path d="M34 104 Q64 118 94 104" fill="none" stroke="${BANDE}" stroke-width="5" stroke-linecap="round" opacity=".9"/>
    <rect x="57" y="12" width="14" height="26" rx="6" fill="#9a5f2c" stroke="${TRAIT}" stroke-width="4"/>
    <ellipse cx="64" cy="48" rx="49" ry="15" fill="${DISQUE}" stroke="${TRAIT}" stroke-width="4.5"/>
    <path d="M28 44 Q64 34 100 44" fill="none" stroke="#fff4d6" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    __VISAGE__
  </g>`;
}
const svg = (contenu, fond = '') => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140">
  ${fond}
  <g transform="translate(6 2)">${contenu}</g>
</svg>
`;
const avec = (c, visage) => c.replace('__VISAGE__', visage);
const oeil = (x, y, r = 7.5) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.82}" ry="${r}" fill="${TRAIT}"/><circle cx="${x + 2}" cy="${y - 3}" r="${r * 0.33}" fill="#fff"/>`;
const joues = `<ellipse cx="36" cy="86" rx="7" ry="4.5" fill="#ff6f6f" opacity=".55"/><ellipse cx="92" cy="86" rx="7" ry="4.5" fill="#ff6f6f" opacity=".55"/>`;

const EMOTES = {
  // 1. GG : clin d'œil sûr de lui, pouce en l'air
  gg: svg(avec(corps(), `${oeil(46, 72)}
    <path d="M74 73 Q82 66 90 73" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M48 88 Q64 102 82 88" fill="#7a2a12" stroke="${TRAIT}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M54 92 Q64 98 76 92" fill="none" stroke="#ff8f7a" stroke-width="3" stroke-linecap="round"/>${joues}`)
    + `<g transform="translate(96 60) rotate(12)"><rect x="0" y="12" width="22" height="20" rx="5" fill="${BANDE}" stroke="${TRAIT}" stroke-width="3.5"/>
       <path d="M5 13 L8 0 Q13 -2 14 4 L13 12" fill="${BANDE}" stroke="${TRAIT}" stroke-width="3.5" stroke-linejoin="round"/></g>
       <text x="10" y="30" font-family="Arial Black, Arial" font-weight="900" font-size="26" fill="#3fb950" stroke="${TRAIT}" stroke-width="3" paint-order="stroke" transform="rotate(-14 24 22)">GG</text>`),

  // 2. Haha : mort de rire, yeux plissés, larmes de joie
  haha: svg(avec(corps({ pose: -6 }), `<path d="M38 66 L50 72 L38 78" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M90 66 L78 72 L90 78" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M42 84 Q64 84 86 84 Q84 108 64 110 Q44 108 42 84 Z" fill="#7a2a12" stroke="${TRAIT}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M52 100 Q64 94 76 100 Q70 108 64 108 Q58 108 52 100 Z" fill="#ff7b8a"/>
    <path d="M44 84 L84 84 L82 90 L46 90 Z" fill="#fff"/>
    <path d="M30 76 Q22 84 26 92 Q32 94 33 86 Z" fill="#7fd3ff" stroke="${TRAIT}" stroke-width="2.5"/>
    <path d="M98 76 Q106 84 102 92 Q96 94 95 86 Z" fill="#7fd3ff" stroke="${TRAIT}" stroke-width="2.5"/>`)
    + `<text x="98" y="28" font-family="Arial Black, Arial" font-weight="900" font-size="17" fill="#ffd34d" stroke="${TRAIT}" stroke-width="3" paint-order="stroke" transform="rotate(14 110 22)">HA</text>
       <text x="0" y="40" font-family="Arial Black, Arial" font-weight="900" font-size="14" fill="#ffd34d" stroke="${TRAIT}" stroke-width="3" paint-order="stroke" transform="rotate(-16 12 34)">HA</text>`),

  // 3. Grrr : furieuse, rouge, sourcils froncés, dents serrées, fumée
  grrr: svg(`<g fill="#cfcfd6" stroke="${TRAIT}" stroke-width="3"><circle cx="18" cy="22" r="8"/><circle cx="28" cy="12" r="6"/><circle cx="108" cy="22" r="8"/><circle cx="100" cy="11" r="6"/></g>`
    + avec(corps({ teinte: '#ef5a3c', ombre: '#b8301c' }), `<path d="M34 60 L54 68" stroke="${TRAIT}" stroke-width="6" stroke-linecap="round"/><path d="M94 60 L74 68" stroke="${TRAIT}" stroke-width="6" stroke-linecap="round"/>
    ${oeil(47, 76, 6)}${oeil(81, 76, 6)}
    <rect x="44" y="88" width="40" height="15" rx="5" fill="#fff" stroke="${TRAIT}" stroke-width="4"/>
    <path d="M54 88 V103 M64 88 V103 M74 88 V103 M44 95.5 H84" stroke="${TRAIT}" stroke-width="2.5"/>`)),

  // 4. Ouin : chagrin, deux torrents de larmes, bouche tremblante
  ouin: svg(avec(corps({ teinte: '#e9a46a', ombre: '#b9763f' }), `<path d="M36 64 Q44 60 52 66" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/><path d="M92 64 Q84 60 76 66" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/>
    <path d="M38 76 Q46 70 54 76" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/><path d="M74 76 Q82 70 90 76" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M42 78 Q38 98 44 118 L52 118 Q50 98 50 78 Z" fill="#7fd3ff" stroke="${TRAIT}" stroke-width="2.5" opacity=".95"/>
    <path d="M86 78 Q90 98 84 118 L76 118 Q78 98 78 78 Z" fill="#7fd3ff" stroke="${TRAIT}" stroke-width="2.5" opacity=".95"/>
    <path d="M52 98 Q57 92 62 98 Q67 92 72 98 Q76 94 78 98" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`)),

  // 5. Wow : épatée, grands yeux brillants, bouche en O, étincelles
  wow: svg(`<g fill="#ffe066" stroke="${TRAIT}" stroke-width="2.5" stroke-linejoin="round">
      <path d="M14 20 L18 30 L28 34 L18 38 L14 48 L10 38 L0 34 L10 30 Z"/><path d="M112 8 L115 16 L123 19 L115 22 L112 30 L109 22 L101 19 L109 16 Z"/><path d="M118 70 L120 76 L126 78 L120 80 L118 86 L116 80 L110 78 L116 76 Z"/></g>`
    + avec(corps(), `<circle cx="46" cy="72" r="11" fill="#fff" stroke="${TRAIT}" stroke-width="4"/><circle cx="82" cy="72" r="11" fill="#fff" stroke="${TRAIT}" stroke-width="4"/>
    <circle cx="47" cy="73" r="6" fill="${TRAIT}"/><circle cx="83" cy="73" r="6" fill="${TRAIT}"/><circle cx="49" cy="70" r="2.2" fill="#fff"/><circle cx="85" cy="70" r="2.2" fill="#fff"/>
    <path d="M40 56 Q46 50 54 54" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/><path d="M88 56 Q82 50 74 54" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="64" cy="98" rx="8" ry="10" fill="#7a2a12" stroke="${TRAIT}" stroke-width="4"/>${joues}`)),

  // 6. Étourdie : penchée, yeux en spirale, langue tirée, étoiles qui tournent
  etourdie: svg(avec(corps({ pose: 16 }), `<path d="M46 72 m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -5 -5 a2 2 0 1 1 2 2" fill="none" stroke="${TRAIT}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M82 72 m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -5 -5 a2 2 0 1 1 2 2" fill="none" stroke="${TRAIT}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M48 94 Q56 88 64 94 Q72 100 80 92" fill="none" stroke="${TRAIT}" stroke-width="4" stroke-linecap="round"/>
    <path d="M66 95 Q66 108 72 108 Q78 106 74 96" fill="#ff7b8a" stroke="${TRAIT}" stroke-width="3"/>`)
    + `<ellipse cx="66" cy="10" rx="42" ry="8" fill="none" stroke="#ffe066" stroke-width="2.5" stroke-dasharray="5 6"/>
       <g fill="#ffe066" stroke="${TRAIT}" stroke-width="2.5" stroke-linejoin="round"><path d="M26 6 L29 12 L36 13 L31 17 L32 24 L26 20 L20 24 L21 17 L16 13 L23 12 Z"/><path d="M100 0 L103 6 L110 7 L105 11 L106 18 L100 14 L94 18 L95 11 L90 7 L97 6 Z"/></g>`),

  // 7. Écrasé ! : fière, paupières mi-closes, sourire en coin, un cafard aplati dessous
  ecrase: svg(`<g transform="translate(64 70) scale(.86) translate(-64 -70)"><g transform="translate(0 106)">
      <path d="M20 14 L4 4 M24 20 L2 24 M30 22 L14 32 M98 14 L118 6 M100 20 L122 22 M94 22 L110 32" stroke="${TRAIT}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M10 6 Q-2 -6 -4 -2 M12 10 Q0 2 -6 8" fill="none" stroke="${TRAIT}" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="64" cy="16" rx="46" ry="10" fill="#7a4520" stroke="${TRAIT}" stroke-width="3.5"/>
      <path d="M40 10 Q42 22 40 24 M56 7 Q58 22 56 26 M72 7 Q74 22 72 26 M88 10 Q90 22 88 24" fill="none" stroke="#4a2810" stroke-width="2"/>
      <ellipse cx="18" cy="14" rx="10" ry="8" fill="#5a3214" stroke="${TRAIT}" stroke-width="3"/>
      <path d="M12 10 l5 5 m0 -5 l-5 5 M20 10 l5 5 m0 -5 l-5 5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>`
    + `<g transform="translate(0 -14)">` + avec(corps(), `<path d="M36 70 Q46 64 56 70" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/><path d="M72 70 Q82 64 92 70" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M38 72 Q46 78 54 72 Z" fill="${TRAIT}"/><path d="M74 72 Q82 78 90 72 Z" fill="${TRAIT}"/>
    <path d="M52 92 Q66 98 80 86" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>${joues}`) + `</g></g>`),

  // 8. En feu : déterminée, flammes derrière, regard décidé
  feu: svg(`<path d="M20 120 Q4 80 22 50 Q24 70 34 74 Q28 40 52 14 Q52 44 64 50 Q66 24 86 8 Q84 40 96 56 Q102 44 104 34 Q126 70 108 120 Z" fill="#ff8a1f" stroke="${TRAIT}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M32 120 Q22 92 34 74 Q40 90 48 92 Q46 64 62 46 Q64 74 76 78 Q82 64 88 56 Q104 88 96 120 Z" fill="#ffd34d"/>`
    + avec(corps(), `<path d="M36 64 L56 70" stroke="${TRAIT}" stroke-width="5" stroke-linecap="round"/><path d="M92 64 L72 70" stroke="${TRAIT}" stroke-width="5" stroke-linecap="round"/>
    ${oeil(47, 78, 6.5)}${oeil(81, 78, 6.5)}
    <path d="M50 94 Q64 100 78 94" fill="none" stroke="${TRAIT}" stroke-width="4.5" stroke-linecap="round"/>`)),
};

fs.mkdirSync('assets/emotes/src', { recursive: true });
for (const [id, s] of Object.entries(EMOTES)) fs.writeFileSync(`assets/emotes/src/${id}.svg`, s);
console.log(Object.keys(EMOTES).length, 'émoticônes écrites dans assets/emotes/src');
