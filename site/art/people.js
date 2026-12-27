import { COLORS, HAIR_COLORS, SKINS } from '../data.js';
import { INK, at, blob, box, clipped, darker, flat, flatPath, lighter, line, oval, path, picture, rope, stroke } from './draw.js';

const HAPPY = 'happy';
const HEAD = '<ellipse rx="43" ry="39"/>';
const TORSO = 'M-27 34Q-38 60-36 88H36Q38 60 27 34Z';
const SPLASHES = [[-17, 86, 5], [15, 76, 4.2], [8, 97, 5], [-9, 62, 3.4], [-8, 101, 3.6], [21, 92, 3.6]];
const fabric = (color) => (color === INK ? '#454c86' : color);

const openEye = (x, y) => flat(x, y, 7.5, 9.5, INK) + flat(x + 2.5, y - 4, 3, 3.6, '#fff') + flat(x - 2.5, y + 4, 1.6, 1.8, '#fff');
const smilingEye = (x, y) => stroke(`M${x - 9} ${y + 4}Q${x} ${y - 13} ${x + 9} ${y + 4}`, 5);
const eyes = (mood, gap = 17, y = 4) => [-gap, gap].map((x) => (mood === HAPPY ? smilingEye(x, y) : openEye(x, y))).join('');
const cheeks = (gap = 27, y = 18) => clipped('<ellipse rx="40.5" ry="36.5"/>', flat(-gap, y, 7.5, 4.8, '#ff6f82', 0.55) + flat(gap, y, 7.5, 4.8, '#ff6f82', 0.55));
const lashes = (mood, gap = 17, y = 4) => (mood === HAPPY ? '' : [-1, 1].map((side) => stroke(`M${side * (gap + 6)} ${y - 5}l${side * 6}-4M${side * (gap + 7.5)} ${y}l${side * 6}-1`, 3)).join(''));
const laugh = (y, width = 11) => clipped(`<path d="M${-width} ${y}Q0 ${y + 3} ${width} ${y}Q${width - 1} ${y + 15} 0 ${y + 15}T${-width} ${y}Z"/>`, flat(0, y + 6, 20, 14, '#a3283f') + flat(0, y + 15, 8, 6, '#ff8d97'))
  + stroke(`M${-width} ${y}Q0 ${y + 3} ${width} ${y}Q${width - 1} ${y + 15} 0 ${y + 15}T${-width} ${y}Z`, 3.5);
const mouth = (mood, y = 17) => (mood === HAPPY ? laugh(y - 2) : stroke(`M-7 ${y}q7 8 14 0`, 3.5));

const roundHead = (base, details = '') => oval(0, 0, 43, 39, darker(base, 0.17))
  + clipped(HEAD, flat(-4, -6, 43, 39, base) + details + flat(-19, -23, 12, 6, '#fff', 0.35))
  + oval(0, 0, 43, 39, 'none');
const ears = (skin) => [-1, 1].map((side) => oval(side * 43, 4, 8, 10, skin) + flat(side * 43, 5, 3, 5, darker(skin, 0.25))).join('');
const torso = (base, details = '') => path(TORSO, darker(base))
  + clipped(`<path d="${TORSO}"/>`, flatPath('M-40 30H14Q26 60 22 90H-40Z', base) + details)
  + path(TORSO, 'none');

const sprig = (scale = 1) => {
  const d = 'M0 0V-34M0-8l-9-8M0-8l9-8M0-18l-9-8M0-18l9-8M0-28l-7-7M0-28l7-7';
  return `<g transform="scale(${scale})">${stroke(d, 11)}${stroke(d, 5, '#3aa655')}</g>`;
};

const ugo = (mood) => torso('#3f8ae8', flatPath('M14 30L-30 90H-44L4 30Z', '#a55f30') + stroke('M14 30L-30 90M4 30L-44 90', 3))
  + path('M-11 37L0 51 11 37Z', '#fff', line(4)) + path('M-3 47H3L5 60 0 66-5 60Z', '#ffc629', line(3))
  + ears('#ffd9b8') + roundHead('#ffd9b8')
  + path('M-44 3Q-51-16-34-26L-35 2ZM44 3Q51-16 34-26L35 2Z', '#e3e5ef', line(4))
  + path('M-39-18Q-42-54 0-54T39-18Q0-30-39-18Z', '#3f8ae8') + flatPath('M-30-32Q-24-46-6-48Q-18-42-22-31Z', '#8fbcf7')
  + path('M-43-15Q-40-24-36-25Q0-36 36-25Q40-24 43-15Q20-8 0-10T-43-15Z', '#2a62b4')
  + box(-11, -46, 22, 15, 3, '#ffc629', line(3)) + stroke('M-10-44L0-37 10-44', 2.5)
  + eyes(mood) + cheeks(29, 17)
  + (mood === HAPPY ? laugh(19, 9) : '')
  + path('M0 13Q-10 7-22 18Q-13 27 0 20Q13 27 22 18Q10 7 0 13Z', '#fff', line(3.5));

const bruna = (mood) => {
  const hair = '#e2622a';
  return blob([[-40, -8, 15], [-45, 11, 16], [-38, 30, 14], [40, -8, 15], [45, 11, 16], [38, 30, 14]], hair)
    + stroke('M-49 6q3-7 10-5M-44 27q4-6 9-3M49 6q-3-7-10-5M44 27q-4-6-9-3', 3, darker(hair, 0.35))
    + torso('#ff8fb1')
    + path('M-17 46H17L25 90H-25Z', '#fff6e2', line(4)) + stroke('M-17 46Q-19 38-15 34M17 46Q19 38 15 34', 4)
    + stroke('M0 82V62', 3, '#d99524') + [[-5, 63], [5, 63], [-5, 70], [5, 70], [0, 57]].map(([x, y]) => flat(x, y, 3.4, 4.6, '#efb23a')).join('')
    + roundHead('#ffe0c4', [[-31, 9], [-25, 13], [25, 13], [31, 9]].map(([x, y]) => flat(x, y, 1.7, 1.7, '#d98a5c')).join(''))
    + blob([[-29, -17, 9], [-16, -22, 10], [0, -24, 11], [16, -22, 10], [29, -17, 9]], hair, 4)
    + path('M4-47Q-16-72-22-60Q-24-50 2-46ZM4-47Q18-74 27-63Q32-52 6-46Z', '#fff', line(4))
    + path('M-44-14Q-42-52 0-52T44-14Q22-33 0-33T-44-14Z', '#fff')
    + [[-29, -30], [-14, -41], [3, -44], [19, -40], [32, -28], [-17, -60], [21, -62]].map(([x, y]) => flat(x, y, 3.6, 3.6, '#ef4f3c')).join('')
    + oval(3, -48, 7, 6, '#fff', line(4))
    + eyes(mood) + lashes(mood) + cheeks(28, 20) + mouth(mood, 18)
    + flatPath('M-6 7Q0 3 7 8Q3 13-3 12Q-8 11-6 7Z', '#fff', 0.95) + flatPath('M20 21Q26 16 31 20Q30 28 24 27Q19 26 20 21Z', '#fff', 0.95);
};

const marina = (mood) => {
  const hair = '#3a2a35';
  const skin = '#c4875b';
  const braid = (side) => blob([[side * 41, 27, 10], [side * 43, 42, 9.5], [side * 42, 56, 8.5]], hair, 4.5)
    + stroke(`M${side * 36} 33q${side * 6} 5 ${side * 12} 0M${side * 38} 48q${side * 5} 4 ${side * 10} 0`, 2.5, '#75596b')
    + path(`M${side * 42} 64l-7 14q7 4 14 0z`, hair, line(4)) + box(side * 42 - 6.5, 61, 13, 7, 3, '#ff8fb1', line(3));
  return oval(0, 2, 49, 43, hair)
    + torso('#ffffff', [40, 52, 64, 76].map((y) => `<rect x="-40" y="${y}" width="80" height="6" fill="#2f5fa8"/>`).join(''))
    + path('M-19 55H19L25 90H-25Z', '#16918d', line(4)) + rope('M-18 57L-22 37M18 57L22 37', 5, '#16918d', 3)
    + oval(-17, 58, 3.5, 3.5, '#ffc629', line(2.5)) + oval(17, 58, 3.5, 3.5, '#ffc629', line(2.5))
    + path('M-10 74Q0 64 9 73L16 67V81L9 75Q0 84-10 74Z', '#ffd9a8', line(3)) + flat(-4, 73, 1.6, 1.6, INK)
    + roundHead(skin)
    + path('M-43 4Q-46-24-24-28L4-30Q-14-10-43 4ZM43 4Q46-24 24-28L4-30Q20-10 43 4Z', hair, line(4))
    + braid(-1) + braid(1)
    + path('M-35-24Q-38-63 0-63T35-24Z', '#ffc629') + flatPath('M-26-34Q-22-52-6-55Q-15-46-17-32Z', '#ffe58a')
    + stroke('M12-62Q20-46 20-30', 3, '#d99a12')
    + path('M-56-13Q-48-33 0-34T56-13Q54-7 44-12Q22-21 0-21T-44-12Q-54-7-56-13Z', '#ffc629') + stroke('M-40-20Q-22-27 0-27', 3, '#ffe58a')
    + eyes(mood) + lashes(mood) + cheeks(28, 18) + mouth(mood, 17);
};

const polpetta = (mood) => rope('M34 78Q66 70 54 38Q52 28 62 26', 10, '#ff9d45', 4.5)
  + torso('#ff9d45', flat(0, 74, 17, 22, '#ffe9cf'))
  + path('M-40-10L-38-54L-9-35ZM40-10L38-54L9-35Z', '#ff9d45') + flatPath('M-34-24L-32-43L-18-33ZM34-24L32-43L18-33Z', '#ffb3b8')
  + roundHead('#ff9d45', flat(0, 21, 19, 13, '#ffe9cf') + stroke('M-10-42L-7-24M0-42V-21M10-42L7-24M-46 6l11 2M-45 19l9-2M46 6l-11 2M45 19l-9-2', 5.5, '#d96a1c'))
  + eyes(mood) + cheeks(29, 17)
  + (mood === HAPPY ? laugh(18, 9) : '')
  + path('M-5 10h10l-5 6z', '#ff7a8a', line(2.5))
  + stroke(`${mood === HAPPY ? '' : 'M0 16q-5 8-10 3M0 16q5 8 10 3'}M-36 14l-20-4M-36 21l-19 3M36 14l20-4M36 21l19 3`, 3)
  + path('M-31 36Q0 48 31 36Q22 58 0 73Q-22 58-31 36Z', '#fff', line(4))
  + clipped('<path d="M-31 36Q0 48 31 36Q22 58 0 73Q-22 58-31 36Z"/>', '<path d="M-20 34V70M-4 34V76M12 34V76M28 34V70M-34 46H34M-34 60H34" stroke="#ef4f3c" stroke-width="5" opacity=".55"/>')
  + path('M-31 36Q0 48 31 36Q22 58 0 73Q-22 58-31 36Z', 'none', line(4));

const kiwi = (mood) => torso('#46b95a', flat(0, 72, 20, 28, '#ffd94d') + stroke('M-9 60q4 5 8 0M3 60q4 5 8 0M-3 71q4 5 8 0', 2.5, '#e0a01c'))
  + at(46, 50, stroke('M0 34V-4M-7-22V-10Q-7-3 0-3T7-10V-22M0-22V-6', 9) + stroke('M0 34V-4M-7-22V-10Q-7-3 0-3T7-10V-22M0-22V-6', 3.5, '#e6ebf5'), 1, 10)
  + path('M-29 44Q-54 60-39 84Q-25 73-23 54Z', '#2f9a45', line(4.5)) + path('M27 44Q40 52 52 66Q50 84 36 81Q26 72 23 54Z', '#2f9a45', line(4.5))
  + stroke('M-37 68q4 4 8 2M36 70q4-1 7-5', 3, '#1f7534')
  + path('M-10-32Q-32-44-34-60Q-18-62-6-44Z', '#2f9a45', line(4.5)) + path('M10-32Q34-42 38-56Q22-62 6-44Z', '#2f9a45', line(4.5)) + path('M-12-34Q-16-62 4-78Q18-58 13-34Z', '#46b95a', line(4.5)) + stroke('M2-42Q0-54 3-62', 3, '#8be08f')
  + roundHead('#46b95a') + flat(-17, 5, 14.5, 16, '#fff') + flat(17, 5, 14.5, 16, '#fff')
  + eyes(mood, 17, 5) + cheeks(32, 21)
  + (mood === HAPPY
    ? path('M-11 12Q0 2 11 12Q10 34 0 37Q-10 34-11 12Z', '#a3283f', line(4)) + flat(0, 29, 4.5, 4.5, '#ff8d97') + path('M-12 13Q0 1 12 13Q8 21 0 22Q-8 21-12 13Z', '#ff9d3b', line(4))
    : path('M-11 12Q0 2 11 12Q9 29 0 33Q-9 29-11 12Z', '#ff9d3b', line(4)) + stroke('M-9 19Q0 23 9 19', 3))
  + flat(-3, 11, 3, 1.8, '#ffd29a');

const CUSTOMER_DRAWINGS = { ugo, bruna, marina, polpetta, kiwi };

/** Customer bust to place inside a scene: the origin is the center of the head, the table covers it from y 60. */
export const customerFigure = (id, mood = 'calm') => CUSTOMER_DRAWINGS[id](mood);

/** Nonna Regina's bust to place inside a scene, with the origin in the center of the head. */
export const reginaFigure = (mood = 'calm') => torso('#ef4f3c')
  + path('M-19 48H19L26 90H-26Z', '#fff', line(4)) + stroke('M-19 48Q-23 40-20 35M19 48Q23 40 20 35', 4) + at(0, 80, sprig(0.62))
  + path('M-23 35Q-14 50 0 42Q14 50 23 35Q0 28-23 35Z', '#fff', line(3.5))
  + at(17, -56, sprig(0.72), 1, 42)
  + oval(0, -46, 20, 18, '#e3e5ef') + stroke('M-10-50Q0-60 10-50M-7-43Q0-50 8-43', 3, '#b9bccb')
  + oval(0, -4, 49, 43, '#cfd2e0') + roundHead('#ffd9b8')
  + path('M-43 1Q-42-41 0-41T43 1Q32-25 4-28Q-26-25-43 1Z', '#e3e5ef', line(4)) + stroke('M-32-17Q-22-32-4-34M32-17Q26-28 14-33', 3, '#b9bccb')
  + cheeks(30, 21) + oval(-17, 4, 14.5, 14.5, '#fff0e2', line(3.5)) + oval(17, 4, 14.5, 14.5, '#fff0e2', line(3.5)) + eyes(mood, 17, 4) + stroke('M-3 3q3-3 6 0', 3.5)
  + oval(-43, 15, 3.5, 3.5, '#ffc629', line(2.5)) + oval(43, 15, 3.5, 3.5, '#ffc629', line(2.5))
  + mouth(mood, 22);

const HAIR_BEHIND = [
  () => '',
  (hair) => path('M-44-10Q-52 34-45 62Q-20 72 0 66Q20 72 45 62Q52 34 44-10Z', darker(hair, 0.15)) + stroke('M-41 26Q-42 44-38 58M41 26Q42 44 38 58', 3, darker(hair, 0.4)),
  (hair) => blob([[-39, -18, 15], [-48, 2, 15], [-44, 22, 14], [39, -18, 15], [48, 2, 15], [44, 22, 14], [-24, -34, 15], [0, -40, 16], [24, -34, 15]], hair),
  (hair) => path('M30-26Q62-44 70-14Q76 14 62 40Q58 26 48 20Q54 2 34-6Z', hair) + stroke('M44-22Q60-18 60 8', 3, darker(hair, 0.35)) + oval(37, -17, 7, 10, '#ff8fb1', line(4)),
];
const HAIR_FRONT = [
  (hair) => path('M-44 5Q-50-42 0-46Q50-42 44 5Q38-7 35-15Q24-12 17-24Q4-8-14-12Q-10-17-9-22Q-24-8-35-10Q-38-4-44 5Z', hair) + path('M-8-43Q-4-56 8-55Q4-48 14-43', hair, line(4)),
  (hair) => path('M-45 30Q-54-42 0-46Q54-42 45 30Q34 12 35-11Q14-14 4-30Q-8-12-35-9Q-34 12-45 30Z', hair),
  (hair) => blob([[-33, -13, 10], [-20, -23, 11], [-4, -27, 11], [12, -26, 11], [27, -20, 11], [36, -8, 9]], hair, 4.5) + stroke('M-22-24q4-5 8-1M10-27q4-5 8-1', 3, darker(hair, 0.35)),
  (hair) => path('M-44 2Q-48-42 0-46Q48-42 44 2Q38-18 14-28Q-14-24-32-10Q-39-6-44 2Z', hair) + stroke('M14-28Q26-24 36-12', 3, darker(hair, 0.35)),
];
const hairShine = (hair) => stroke('M-29-29Q-20-38-8-40', 5, lighter(hair, 0.38));

const SHOES = [-1, 1].map((side) => path(`M${side * 5} 124H${side * 23}Q${side * 34} 126 ${side * 33} 136H${side * 5}Z`, '#fff', line(4)) + stroke(`M${side * 7} 131H${side * 30}`, 3, '#b9bccb')).join('');
const trousers = (color) => path('M-27 82H27L25 124H4L0 104L-4 124H-25Z', darker(color)) + flatPath('M-24 85H18L16 121H7L1 98L-7 121H-22Z', color) + path('M-27 82H27L25 124H4L0 104L-4 124H-25Z', 'none');
const BOTTOM_DRAWINGS = [
  trousers,
  (color, skin) => [-14, 14].map((x) => box(x - 7, 96, 14, 32, 4, skin, line(4.5)) + box(x - 7, 116, 14, 10, 3, '#fff', line(4))).join('')
    + path('M-26 80H26L41 112Q20 119 0 117T-41 112Z', darker(color)) + flatPath('M-23 83H16L25 113Q8 116-10 114T-36 109Z', color)
    + stroke('M-14 94L-20 112M12 94L17 113', 3, darker(color, 0.4)) + path('M-26 80H26L41 112Q20 119 0 117T-41 112Z', 'none'),
  (color) => trousers(color) + [-14.5, 14.5].map((x) => box(x - 12, 115, 24, 10, 4, lighter(color, 0.45), line(4))).join(''),
];

const hand = (side, skin) => oval(side * 47, 84, 7.5, 7.5, skin, line(4.5));
const bothArms = (draw) => [-1, 1].map(draw).join('');
const TOP_DRAWINGS = [
  (color, skin) => bothArms((side) => rope(`M${side * 29} 46Q${side * 44} 58 ${side * 47} 82`, 10, skin, 4.5) + path(`M${side * 24} 35Q${side * 42} 38 ${side * 49} 60L${side * 33} 68L${side * 24} 56Z`, color, line(4.5)))
    + torso(color) + path('M-14 34Q0 48 14 34', skin, line(4)),
  (color, skin) => bothArms((side) => hand(side, skin) + rope(`M${side * 29} 46Q${side * 44} 57 ${side * 47} 74`, 13, color, 4.5) + stroke(`M${side * 40} 73L${side * 53} 71`, 4))
    + torso(color, stroke('M0 40V90', 3, darker(color, 0.4))) + path('M-17 33L-22 47L-7 51L0 41L7 51L22 47L17 33Z', lighter(color, 0.6), line(4)),
  (color, skin) => bothArms((side) => hand(side, skin) + rope(`M${side * 29} 47Q${side * 46} 58 ${side * 47} 73`, 17, color, 4.5) + rope(`M${side * 42} 77L${side * 52} 76`, 4, darker(color), 3.5))
    + path('M-37 40Q-42 24-26 22H26Q42 24 37 40Q24 54 0 54T-37 40Z', darker(color))
    + torso(color) + path('M-30 34Q-22 52 0 52T30 34Q20 44 0 44T-30 34Z', lighter(color, 0.25), line(4)) + stroke('M-7 51V62M7 51V62', 3.5, '#fff'),
];
const dungareeStraps = (color) => rope('M-23 88L-23 38M23 88L23 38', 7, color, 3.5) + oval(-23, 58, 3.5, 3.5, '#ffc629', line(2.5)) + oval(23, 58, 3.5, 3.5, '#ffc629', line(2.5));
const splash = (x, y, size) => flatPath(`M${x - size * 1.5} ${y}q0${-size} ${size}${-size * 0.9}q${size * 0.4}${-size * 0.9} ${size * 1.1}${-size * 0.1}q${size * 1.1}${-size * 0.4} ${size * 0.9} ${size * 0.8}q${size * 0.1} ${size * 1.2}${-size * 1.2} ${size}q${-size * 0.9} ${size * 0.7}${-size * 1.2}${-size * 0.1}q${-size * 0.7} ${size * 0.1}${-size * 0.6}${-size * 0.7}Z`, '#b3200f') + flat(x + size * 1.5, y - size * 1.1, size * 0.3, size * 0.3, '#b3200f') + flat(x - size * 0.4, y - size * 0.3, size * 0.45, size * 0.28, '#ff8a75');
const APRON = 'M-15 53H15Q17 68 26 72L29 106Q0 113-29 106L-26 72Q-17 68-15 53Z';
const apron = (color, stains) => stroke('M-14 54L-12 38M14 54L12 38', 4)
  + path(APRON, darker(color)) + clipped(`<path d="${APRON}"/>`, flatPath('M-34 50H9Q10 70 18 74L20 112H-34Z', color))
  + stroke('M-13 90Q0 96 13 90', 3, darker(color, 0.45)) + at(0, 78, sprig(0.5)) + path(APRON, 'none', line(4.5))
  + SPLASHES.slice(0, stains).map(([x, y, size]) => `<g data-stain="">${splash(x, y, size)}</g>`).join('');

const HAT_DRAWINGS = [
  (color) => path('M-33-32Q-62-40-49-64Q-38-82-19-73Q0-96 21-73Q41-82 50-63Q60-40 33-32Z', darker(color, 0.16))
    + flatPath('M-30-37Q-54-44-44-61Q-35-75-17-67Q0-88 16-69Q26-66 22-38Z', color) + stroke('M-16-44Q-20-54-17-60M12-44Q17-54 15-62', 3.5, darker(color, 0.3))
    + path('M-33-32Q-62-40-49-64Q-38-82-19-73Q0-96 21-73Q41-82 50-63Q60-40 33-32Z', 'none')
    + path('M-36-43Q0-54 36-43L39-19Q0-32-39-19Z', color) + stroke('M-31-28Q0-38 28-29', 3, darker(color, 0.2)),
  (color) => path('M40-18Q60-34 65-19Q63-10 43-12ZM40-14Q62-10 58 4Q48 6 39-9Z', color, line(4))
    + path('M-45-9Q-45-49 0-49T45-9Q22-28 0-28T-45-9Z', color)
    + [[-32, -26], [-18, -37], [0, -41], [18, -37], [32, -25]].map(([x, y]) => flat(x, y, 3.4, 3.4, dotColor(color))).join('') + oval(41, -14, 6, 7, color, line(4)),
  () => '',
];
const dotColor = (color) => (parseInt(color.slice(1, 3), 16) + parseInt(color.slice(3, 5), 16) > 440 ? darker(color, 0.4) : '#fff');

/** The player, full height, to place inside a scene: head in the origin, soles at y 138. */
export const playerFigure = (look, { stains = 0, mood = 'calm' } = {}) => {
  const skin = SKINS[look.skin];
  const hair = HAIR_COLORS[look.hair];
  const [topColor, bottomColor, hatColor, apronColor] = [look.tc, look.bc, look.hc, look.ap].map((index) => fabric(COLORS[index]));
  return HAIR_BEHIND[look.style](hair) + SHOES + BOTTOM_DRAWINGS[look.bot](bottomColor, skin) + TOP_DRAWINGS[look.top](topColor, skin)
    + (look.bot === 2 ? dungareeStraps(bottomColor) : '') + apron(apronColor, stains)
    + ears(skin) + roundHead(skin) + eyes(mood) + cheeks(28, 18) + mouth(mood)
    + HAIR_FRONT[look.style](hair) + (look.hat === 2 ? hairShine(hair) : '') + HAT_DRAWINGS[look.hat](hatColor);
};

/** A customer alone. mood: 'calm' or 'happy'. */
export const customer = (id, { mood = 'calm' } = {}) => picture('-78 -96 156 187', customerFigure(id, mood), `data-person="${id}"`);

/** Nonna Regina alone. mood: 'calm' or 'happy'. */
export const regina = ({ mood = 'calm' } = {}) => picture('-78 -96 156 187', reginaFigure(mood), 'data-person="regina"');

/** The player alone, full height. size is the width in pixels; stains is the number of sauce splashes, six are drawn at most. */
export const player = (look, { stains = 0, size = 160 } = {}) => picture('-80 -96 160 238', playerFigure(look, { stains }), `width="${size}" role="img" aria-label="Il tuo personaggio"`);
