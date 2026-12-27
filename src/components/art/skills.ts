/** Folder colour and hand-drawn cover for each skill. Viewbox 240×312; art sits between y=80 and y=290. */
import { place } from '../../data/curriculum';

export interface Skill { label: string; tag: string; tint: string; fold: string; fold2: string; art: string }

const P = '#FCFBF8', I = '#1D1C1A', O = '#3D3BF3';
const dot = (x: number, y: number, r = 3, fill = I) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const box = (x: number, y: number, w: number, h: number, r = 5, fill = P) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const line = (d: string, extra = '') => `<path d="${d}" ${extra}/>`;
const txt = (x: number, y: number, t: string, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" stroke="none" fill="#5E5B55" font-family="JetBrains Mono Variable, monospace" font-size="8">${t}</text>`;
const each = <T>(a: T[], f: (v: T, i: number) => string) => a.map(f).join('');

export const skills: Record<string, Skill> = {
  kicad: {
    label: 'BOARD', tag: 'design it in KiCad', tint: '#DCE5D9', fold: '#B4C9B5', fold2: '#A3BBA5',
    art: box(34, 90, 172, 180, 12) + each([[50, 106], [190, 106], [50, 254], [190, 254]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`) +
      box(92, 150, 56, 56, 4) + each([160, 172, 184, 196], (y) => line(`M92 ${y}h-10 M148 ${y}h10`)) +
      line('M82 160H64V128H104 M82 184H58V232H96 M158 160h18v-32h-28 M158 196h24v40h-46') +
      each([[104, 128], [96, 232], [148, 128], [136, 236]], ([x, y]) => dot(x!, y!, 4)) +
      `<g class="pulse">${dot(82, 172, 5, O)}</g>` + txt(120, 182, 'MCU'),
  },
  'robot-hat': {
    label: 'BRAIN', tag: 'wire it up', tint: '#E3DCEA', fold: '#C9BCD6', fold2: '#BAABC9',
    art: box(42, 176, 156, 74, 8) + box(42, 112, 156, 46, 8) +
      each([...Array(12).keys()], (i) => line(`M${56 + i * 11} 158v18`)) +
      box(58, 192, 40, 40, 3) + box(120, 198, 58, 12, 3) + box(120, 220, 58, 12, 3) +
      box(58, 124, 24, 22, 3) + box(98, 124, 24, 22, 3) + txt(70, 138, 'IMU') + txt(110, 138, 'AUD') +
      line('M178 135h28v-44 M178 226h32v44') + txt(206, 86, 'bus') + `<g class="pulse">${dot(166, 135, 6, O)}</g>` + txt(120, 268, 'Raspberry Pi'),
  },
  dynamixel: {
    label: 'SERVO', tag: 'move a joint', tint: '#F1DAD2', fold: '#D9B3A9', fold2: '#CFA498',
    art: box(58, 130, 96, 126, 10) + line('M58 162h96 M58 224h96') + `<circle cx="106" cy="130" r="34" fill="${P}"/>` +
      `<circle cx="106" cy="130" r="7"/>` + each([0, 90, 180, 270], (a) => `<circle cx="${106 + 20 * Math.cos((a * Math.PI) / 180)}" cy="${130 + 20 * Math.sin((a * Math.PI) / 180)}" r="3"/>`) +
      line('M106 130L170 92', 'stroke-width="7"') + line('M154 208h30v60 M154 196h44v72') +
      line('M122 86a48 48 0 0 1 30 18', `stroke="${O}" stroke-width="2.5"`) + `<g class="pulse">${dot(170, 92, 7, O)}</g>` + txt(106, 196, 'ID 1') + txt(106, 244, '0 … 4095'),
  },
  mujoco: {
    label: 'PHYSICS', tag: 'simulate with MuJoCo', tint: '#DDE5EC', fold: '#B3C2D6', fold2: '#A2B3CA',
    art: line('M52 96h136 M64 96l-10-10 M88 96l-10-10 M112 96l-10-10 M136 96l-10-10 M160 96l-10-10 M184 96l-10-10') +
      line('M120 96L62 216', 'stroke-opacity=".25"') + line('M120 96V236', 'stroke-dasharray="4 5" stroke-opacity=".4"') + line('M120 96L176 208') +
      `<circle cx="62" cy="216" r="15" stroke-opacity=".25"/>` + `<circle cx="176" cy="208" r="17" fill="${P}"/>` +
      line('M58 228q62 46 118 -4', 'stroke-dasharray="3 5"') + line('M176 208v34 M176 242l-5-8 M176 242l5-8', `stroke="${O}" stroke-width="2"`) +
      `<g class="pulse">${dot(120, 96, 6, O)}</g>` + txt(196, 244, 'g', 'start') + txt(120, 280, 'dt = 0.002 s'),
  },
  'robot-model': {
    label: 'MODEL', tag: 'describe your robot', tint: '#EFE3C8', fold: '#DCC9A0', fold2: '#CFBA8C',
    art: box(70, 90, 100, 52, 14) + `<circle cx="100" cy="142" r="11" fill="${P}"/><circle cx="140" cy="142" r="11" fill="${P}"/>` +
      line('M100 153l-22 44 M140 153l22 44') + `<circle cx="76" cy="204" r="9" fill="${P}"/><circle cx="164" cy="204" r="9" fill="${P}"/>` +
      line('M76 213l18 40 M164 213l-18 40') + box(78, 253, 40, 12, 4) + box(122, 253, 40, 12, 4) + line('M40 272h160') +
      line('M100 142v-24 M100 142h24', `stroke="${O}" stroke-width="2"`) + `<g class="pulse">${dot(100, 142, 4, O)}</g>` + txt(120, 122, '') + txt(56, 180, 'knee', 'end') + line('M58 178l14 20', 'stroke-opacity=".5"') + txt(120, 284, '<body> <joint>'),
  },
  walking: {
    label: 'WALKING', tag: 'reward, then repeat', tint: '#DDE2D2', fold: '#C3C6A3', fold2: '#B5B892',
    art: line('M30 250h180') + each([0, 1, 2], (i) => {
      const x = 58 + i * 62, o = i === 2 ? 1 : 0.3 + i * 0.25;
      return `<g opacity="${o}">${box(x - 16, 132 - i * 4, 34, 28, 9)}${box(x + 10, 118 - i * 4, 20, 16, 6)}${line(`M${x - 6} ${160 - i * 4}l${-12 + i * 9} 46l${4 + i * 3} 42 M${x + 8} ${160 - i * 4}l${16 - i * 8} 44l${-14 + i * 4} 40`)}${dot(x + 24, 125 - i * 4, 2)}</g>`;
    }) + line('M36 106q84 -34 168 -12', `stroke="${O}" stroke-width="2" stroke-dasharray="2 6"`) + `<g class="pulse">${dot(204, 94, 6, O)}</g>` + txt(120, 276, '+ walk − fall'),
  },
  onnx: {
    label: 'INFERENCE', tag: 'run it on a small board', tint: '#E6E0CF', fold: '#D2C6A6', fold2: '#C5B894',
    art: box(36, 96, 168, 112, 12) + each([[60, 122], [60, 152], [60, 182]], ([x, y]) => each([[120, 112], [120, 138], [120, 166], [120, 192]], ([a, b]) => line(`M${x} ${y}L${a} ${b}`, 'stroke-opacity=".3"'))) +
      each([[120, 112], [120, 138], [120, 166], [120, 192]], ([x, y]) => line(`M${x} ${y}L180 137 M${x} ${y}L180 167`, 'stroke-opacity=".3"')) +
      each([[60, 122], [60, 152], [60, 182], [120, 112], [120, 138], [120, 166], [120, 192], [180, 137]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${P}"/>`) +
      `<g class="pulse">${dot(180, 167, 8, O)}</g>` + line('M120 208v26') + box(68, 234, 104, 34, 6) + txt(120, 255, 'policy.onnx') + txt(120, 284, '50 Hz = 20 ms'),
  },
  opencv: {
    label: 'VISION', tag: 'find the colour', tint: '#D6E4EA', fold: '#B0CAD6', fold2: '#9DBCCA',
    art: line('M28 176q92 -100 184 0q-92 100 -184 0z', `fill="${P}"`) + `<circle cx="120" cy="176" r="42" fill="${P}"/><circle cx="120" cy="176" r="20" fill="${I}"/>` + dot(130, 166, 6, P) +
      line('M86 112v-18h20 M154 94h20v18 M86 240v18h20 M154 258h20v-18', `stroke="${O}" stroke-width="2.5"`) +
      `<g class="pulse">${dot(120, 176, 5, O)}</g>` + txt(120, 280, 'x 320  y 240'),
  },
  lerobot: {
    label: 'IMITATION', tag: 'copy a demonstration', tint: '#E8D9DF', fold: '#D3B5C1', fold2: '#C6A4B2',
    art: box(52, 244, 70, 20, 5) + line('M86 244L68 184L132 130L178 170', 'stroke-width="9"') + line('M86 244L68 184L132 130L178 170', `stroke="${P}" stroke-width="5"`) +
      each([[86, 244], [68, 184], [132, 130], [178, 170]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${P}"/>` + dot(x!, y!, 2.5)) +
      line('M178 179l-10 18 M178 179l12 16') + box(166, 224, 28, 28, 4) + line('M42 120q40 -48 100 -24t62 60', `stroke="${O}" stroke-width="2" stroke-dasharray="4 5"`) +
      `<g class="pulse">${dot(204, 156, 6, O)}</g>` + txt(120, 282, 'show → record → train'),
  },
  microduck: {
    label: 'ROBOT', tag: 'put it all together', tint: '#F3E6C4', fold: '#E6CC85', fold2: '#D9BD70',
    art: `<circle cx="132" cy="120" r="38" fill="${P}"/>` + line(`M165 112q34 0 36 14q-14 12 -38 8`, `fill="${O}"`) + dot(142, 108, 5) +
      line('M108 150q-60 8 -56 46q6 36 62 36q56 0 56 -42q0 -28 -30 -38', `fill="${P}"`) + line('M70 186q24 26 62 8') +
      line('M96 232v26l-14 10h28 M138 232v26l-14 10h28', 'stroke-width="2.5"') + `<g class="pulse">${dot(132, 82, 5, O)}</g>` + line('M132 82V66') + txt(120, 286, '14 joints · 1 brain'),
  },
  voice: {
    label: 'VOICE', tag: 'talk to it', tint: '#E4F0D0', fold: '#B9D98A', fold2: '#A8CC72',
    art: box(92, 98, 56, 92, 28) + line('M76 160c0 58 88 58 88 0 M120 204v34 M94 238h52') + line('M100 122h40 M100 140h40 M100 158h40') +
      line('M56 132c-12 16-12 36 0 52 M38 118c-22 26-22 54 0 80') + line('M184 132c12 16 12 36 0 52') + `<g class="pulse">${dot(196, 118, 7, O)}</g>` + txt(120, 266, 'tool call'),
  },
};

/* One cover per module, used by any lesson without a drawing of its own. */
const circle = (x: number, y: number, r: number, fill = P) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const hot = (x: number, y: number, r = 6) => `<g class="pulse">${dot(x, y, r, O)}</g>`;
const covers: Record<string, [label: string, tag: string, tint: string, fold: string, fold2: string, art: string]> = {
  basics: ['ROBOT', 'sense, think, act', '#F3E7C9', '#E3CD94', '#D7BF82', box(78, 112, 84, 60, 16) + circle(102, 140, 9) + circle(138, 140, 9) + line('M120 112V92') + box(66, 184, 108, 66, 12) + line('M66 200H44v36 M174 200h22v36 M96 250v24 M144 250v24') + hot(120, 90, 7)],
  whole: ['SYSTEM', 'all together', '#F3E6C4', '#E6CC85', '#D9BD70', box(46, 108, 62, 54, 8) + box(132, 108, 62, 54, 8) + box(46, 196, 62, 54, 8) + box(132, 196, 62, 54, 8) + line('M108 135h24 M77 162v34 M163 162v34 M108 223h24') + hot(120, 180, 8)],
  toolkit: ['TOOLS', 'the basics', '#DDE1E8', '#B9C0CD', '#AAB2C1', box(40, 110, 160, 130, 10) + line('M40 140h160 M62 165l20 18-20 18 M94 204h40') + hot(56, 125, 5)],
  maths: ['MATHS', 'where and which way', '#DDE5EC', '#B3C2D6', '#A2B3CA', line('M62 232h130 M62 232V102 M62 232l70-80 M132 152l-16 4 M132 152l-3 16') + line('M132 152h46v-46', 'stroke-dasharray="4 5"') + hot(178, 106)],
  electronics: ['POWER', 'wire it safely', '#DCE5D9', '#B4C9B5', '#A3BBA5', line('M50 130h40 M90 112v36 M104 122v16 M104 130h86v90H50v-90') + line('M108 220l10-16 12 32 12-32 12 32 10-16', 'stroke-width="2.4"') + hot(190, 130)],
  motors: ['MOTOR', 'make it move', '#F1DAD2', '#D9B3A9', '#CFA498', circle(112, 175, 62) + circle(112, 175, 28) + line('M112 113v-18 M112 237v18 M50 175H32 M174 175h18') + box(174, 165, 34, 20, 4) + hot(112, 175, 8)],
  build: ['BUILD', 'solder, print, bolt', '#E6E0D4', '#CFC3A8', '#C3B595', line('M58 232l74-74 M132 158l14-14 M146 144l30-30', 'stroke-width="9"') + line('M58 232l-14 14') + line('M150 236h44 M172 236v-34 M160 202h24') + circle(80, 128, 30) + circle(80, 128, 11) + line('M80 98v-10 M80 158v10 M50 128H40 M110 128h10') + hot(180, 110)],
  control: ['CONTROL', 'hold the target', '#E3DCEA', '#C9BCD6', '#BAABC9', line('M44 238h156 M44 238V100') + line('M44 140h156', 'stroke-dasharray="5 5"') + line('M44 236C70 232 76 112 100 112s22 46 44 46 24-22 56-18', 'stroke-width="2.6"') + hot(200, 140)],
  kinematics: ['ARM', 'angles to places', '#F0E3C8', '#D9C28E', '#CFB57A', box(48, 224, 60, 22, 4) + line('M78 224L100 160L164 130', 'stroke-width="9"') + circle(78, 224, 10) + circle(100, 160, 10) + circle(164, 130, 8) + line('M164 130l20-18 M164 130l24 10') + hot(194, 108)],
  dynamics: ['BALANCE', 'forces and falls', '#E8DCD0', '#CDB8A4', '#C2AA93', line('M50 236h140') + circle(92, 218, 18) + circle(150, 218, 18) + line('M92 218h58 M121 218L142 118', 'stroke-width="5"') + circle(142, 118, 22) + line('M142 140v44 M135 174l7 12 7-12', `stroke="${O}" stroke-width="2.5"`)],
  estimation: ['SENSE', 'truth from noise', '#D8E8E4', '#A9CBC6', '#97BDB7', line('M40 190l12-30 10 44 12-60 10 50 12-22 10 34 12-56 10 40 12-18 10 26 12-44 10 30 14-22', 'stroke-opacity=".35"') + line('M40 192C80 168 120 176 200 160', `stroke="${O}" stroke-width="3"`) + hot(200, 160)],
  perception: ['VISION', 'pixels to things', '#F4E2CF', '#DBBE9F', '#D1B08D', circle(120, 170, 66) + circle(120, 170, 34) + circle(120, 170, 13, I) + line('M58 104H40v18 M182 104h18v18 M58 236H40v-18 M182 236h18v-18') + hot(136, 156, 7)],
  planning: ['ROUTE', 'around the obstacles', '#DFE8D4', '#BCD0A6', '#ADC494', box(42, 108, 156, 140, 8) + box(88, 138, 34, 62, 3, I) + box(140, 176, 30, 40, 3, I) + line('M60 228C70 130 110 112 150 134S180 160 182 126', 'stroke-dasharray="6 5" stroke-width="2.4"') + dot(60, 228, 6) + hot(182, 126)],
  manipulation: ['GRASP', 'pick and place', '#EAD9E0', '#D3B1BF', '#C9A1B1', line('M120 92v34 M90 126h60 M90 126l-12 44 14 30 M150 126l12 44-14 30', 'stroke-width="5"') + box(98, 168, 44, 40, 4) + line('M58 240h124') + hot(120, 188)],
  software: ['CODE', 'on time, every time', '#D9E2F2', '#B1C1E2', '#A0B2D8', box(38, 108, 60, 40, 6) + box(142, 108, 60, 40, 6) + box(90, 204, 60, 40, 6) + line('M98 128h44 M68 148l40 56 M172 148l-40 56') + hot(120, 128)],
  simulation: ['SIM', 'practise first', '#E4E9C9', '#CAD39A', '#BEC886', line('M42 96h156 M120 96L170 196 M120 96v120') + circle(170, 196, 17) + line('M120 96L70 204', 'stroke-opacity=".25"') + circle(70, 204, 15) + line('M70 236c30 18 70 18 100 0', 'stroke-dasharray="4 5"') + hot(170, 196)],
  learning: ['LEARN', 'teach by showing', '#EFE0F0', '#D4B7D8', '#C9A7CE', line('M46 226C70 120 120 236 190 112', 'stroke-opacity=".3" stroke-width="2"') + line('M46 214C74 128 120 220 190 118', 'stroke-opacity=".3" stroke-width="2"') + line('M46 220C72 124 120 228 190 115', 'stroke-width="3"') + dot(46, 220, 7) + hot(190, 115)],
};

export function moduleCover(module: string): Skill {
  const c = covers[module];
  if (!c) throw new Error(`No cover for ${module}`);
  const [label, tag, tint, fold, fold2, art] = c;
  return { label, tag, tint, fold, fold2, art };
}

export function coverFor(slug: string): Skill {
  const own = skills[slug];
  if (own) return own;
  const module = place.get(slug)?.module.id;
  if (!module) throw new Error(`No cover for ${slug}`);
  return moduleCover(module);
}
