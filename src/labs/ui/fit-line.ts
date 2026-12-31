import { html, onSeg, seg, slider } from '../dom';
import { cost, downhill, readings, U } from '../logic/fitting';
import { met, tasks, type Fit } from '../goals/fit-line';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ftl-a', 'Slope a', 0, 2, 0.01, 0.7)}${slider('ftl-c', 'Height c, the value at 30 cm', 1, 5, 0.01, 2.5)}
    ${seg('ftl-rate', 'Step size', [['0.02', 'Step 0.02'], ['0.06', 'Step 0.06'], ['0.11', 'Step 0.11']], '0.02')}
    ${seg('ftl-data', 'Readings', [['good', 'Five good readings'], ['bad', 'Last one wrong']], 'good')}
    <button class="btn small" type="button" id="ftl-score">Score my line</button> <button class="btn small dark" type="button" id="ftl-step">One step downhill</button> <button class="btn small" type="button" id="ftl-reset">Start again</button>
    <div class="draw" id="ftl-view"></div><p class="status" role="status" id="ftl-status"></p>`);
  // The walk keeps full precision; the sliders only show it.
  const s: Fit = { a: 0.7, c: 2.5, rate: 0.02, outlier: false, steps: 0, scored: false, rose: false, moved: false, from: 0 };
  const X = (x: number) => 270 + x * 90;
  const Y = (y: number) => 290 - y * 45;
  const show = () => {
    for (const k of ['a', 'c'] as const) {
      $<HTMLInputElement>(`#ftl-${k}`).value = String(s[k]);
      $(`#ftl-${k}-out`).textContent = s[k].toFixed(2);
    }
  };
  const picture = scene(el, $('#ftl-view'));
  /** The sensor backing away from the wall, from 10 to 50 cm, with what the line expects it to read. */
  const bench = (y: number[], a: number, c: number) => (t: number) => {
    const cm = 10 + 10 * t, x = 290 - cm * 4.6, i = Math.round(t);
    const read = Math.abs(t - i) < 0.15 ? `sensor read ${(10 * y[i]!).toFixed(1)} cm` : 'between readings';
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A distance sensor ${cm.toFixed(0)} cm from a wall; the line expects a reading of ${(10 * (a * (t - 2) + c)).toFixed(1)} cm">
      <rect class="soft" x="290" y="60" width="14" height="86"/><line class="axis" x1="10" x2="310" y1="146" y2="146"/>
      <rect class="box" x="${x - 30}" y="92" width="30" height="34" rx="4"/><circle class="fill-ink" cx="${x}" cy="101" r="4"/><circle class="fill-ink" cx="${x}" cy="117" r="4"/>
      <line class="line" x1="${x - 15}" x2="${x - 15}" y1="126" y2="146"/><line class="accent dash" x1="${x + 6}" x2="288" y1="109" y2="109"/>
      <text class="dim" x="10" y="22">true distance ${cm.toFixed(0)} cm</text><text class="dim" x="10" y="40">your line expects ${(10 * (a * (t - 2) + c)).toFixed(1)} cm</text><text class="dim" x="10" y="168">${read}</text></svg>`;
  };
  const paint = (say: string) => {
    const y = readings(s.outlier);
    $('#ftl-view').innerHTML = `<svg viewBox="0 0 540 310" role="img" aria-label="Five readings and the line a = ${s.a.toFixed(2)}, c = ${s.c.toFixed(2)}">
      <defs><clipPath id="ftl-clip"><rect x="60" y="18" width="420" height="272"/></clipPath></defs>
      ${[0, 1, 2, 3, 4, 5, 6].map((v) => `<line class="axis" x1="60" x2="480" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="54" y="${Y(v) + 4}" text-anchor="end">${10 * v}</text>`).join('')}
      <text class="dim" x="6" y="12">reading (cm)</text>
      <line class="accent" clip-path="url(#ftl-clip)" x1="${X(-2.2)}" y1="${Y(s.a * -2.2 + s.c)}" x2="${X(2.2)}" y2="${Y(s.a * 2.2 + s.c)}"/>
      ${U.map((u, i) => `<line class="line dash" x1="${X(u)}" y1="${Y(y[i]!)}" x2="${X(u)}" y2="${Y(s.a * u + s.c)}"/><circle class="fill-ink" cx="${X(u)}" cy="${Y(y[i]!)}" r="5"/><text class="dim" x="${X(u) + 8}" y="${Y(y[i]!) + 14}">${(10 * y[i]!).toFixed(1)}</text><text class="dim" x="${X(u)}" y="306" text-anchor="middle">${30 + 10 * u} cm</text>`).join('')}</svg>`;
    picture(4, bench(y, s.a, s.c));
    $('#ftl-status').textContent = say;
  };
  const clear = () => { s.steps = 0; s.scored = false; s.rose = false; };
  for (const k of ['a', 'c'] as const) $<HTMLInputElement>(`#ftl-${k}`).addEventListener('input', (e) => {
    s[k] = Number((e.target as HTMLInputElement).value);
    clear(); s.moved = true; show(); paint('Line moved. Score it or take a step.');
  });
  onSeg($('#ftl-rate'), (v) => { s.rate = Number(v); clear(); paint(`Step size ${v}.`); });
  onSeg($('#ftl-data'), (v) => { s.outlier = v === 'bad'; clear(); s.moved = false; paint(s.outlier ? 'The reading at 50 cm is now wrong.' : 'All five readings are good.'); });
  const pass = missions(el, 'fit-line', tasks);
  $('#ftl-score').addEventListener('click', () => {
    s.scored = true;
    paint(`Cost (sum of squared misses): ${cost(s.a, s.c, readings(s.outlier)).toFixed(4)}.`);
    met(s).forEach(pass);
  });
  $('#ftl-step').addEventListener('click', () => {
    const y = readings(s.outlier), before = cost(s.a, s.c, y);
    if (!s.steps) s.from = before;
    Object.assign(s, downhill(s.a, s.c, s.rate, y));
    const after = cost(s.a, s.c, y);
    s.steps += 1; s.scored = false;
    s.rose = after > before;
    show();
    paint(`Step ${s.steps}: a = ${s.a.toFixed(3)}, c = ${s.c.toFixed(3)}, cost ${before.toPrecision(3)} → ${after.toPrecision(3)}.`);
    met(s).forEach(pass);
  });
  $('#ftl-reset').addEventListener('click', () => { s.a = 0.7; s.c = 2.5; clear(); s.moved = false; show(); paint('Back at the start.'); });
  show();
  paint('A guess, not yet scored.');
}
