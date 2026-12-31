import { html, onSeg, seg, slider } from '../dom';
import { F, SLANT, apply, det } from '../logic/m3-maths';
import { met, tasks, type Grid } from '../goals/m3-matrix';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('mm-shape', 'Start from', [['plain', 'Upright F'], ['slanted', 'Slanted F']], 'plain')}
    ${slider('mm-a', 'Top left, a', -2, 2, 0.5, 1)}${slider('mm-b', 'Top right, b', -2, 2, 0.5, 0)}${slider('mm-c', 'Bottom left, c', -2, 2, 0.5, 0)}${slider('mm-d', 'Bottom right, d', -2, 2, 0.5, 1)}
    <button class="btn small dark" type="button" id="mm-go">Apply the matrix</button>
    <div class="draw" id="mm-view"></div><p class="status" role="status" id="mm-status"></p>`);
  const show = scene(el, $('#mm-view'));
  let shape: Grid['shape'] = 'plain';
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (): Grid => ({ a: num('#mm-a'), b: num('#mm-b'), c: num('#mm-c'), d: num('#mm-d'), shape });
  /** A drawing robot seen from above: its bar carries the pen once round the letter. */
  const plotter = (pts: [number, number][]) => {
    const u = Math.min(36, 70 / Math.max(1e-9, ...pts.flat().map(Math.abs)));
    const P = pts.map(([x, y]) => [160 + x * u, 90 - y * u] as const);
    const sides = P.map((p, i) => { const q = P[(i + 1) % P.length]!; return { p, q, n: Math.hypot(q[0] - p[0], q[1] - p[1]) }; });
    const round = sides.reduce((sum, side) => sum + side.n, 0);
    return (t: number) => {
      let left = (t / 3) * round, pen: readonly [number, number] = P[0]!;
      const drawn = [pen];
      for (const { p, q, n } of sides) {
        const part = n ? Math.min(1, left / n) : 1;
        pen = [p[0] + (q[0] - p[0]) * part, p[1] + (q[1] - p[1]) * part];
        drawn.push(pen);
        left -= n;
        if (left <= 0) break;
      }
      const [x, y] = pen;
      return `<svg viewBox="0 0 320 180" role="img" aria-label="A drawing robot's pen going round the letter that the matrix gives">
        <rect class="axis" x="70" y="10" width="180" height="160"/>
        <line class="line" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="6" y2="174"/>
        <path class="accent" d="M${drawn.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}"/>
        <rect class="soft" x="${(x - 9).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="18" height="18" rx="4"/>
        <circle class="fill-ink" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"/>
        <text class="dim" x="6" y="20">pen robot</text></svg>`;
    };
  };
  const paint = (s: Grid) => {
    const before = s.shape === 'plain' ? F : F.map((p) => apply(SLANT, p));
    const after = before.map((p) => apply(s, p));
    // 32 pixels a unit, drawn smaller only when the letter would leave the picture.
    const u = Math.min(32, 200 / Math.max(...[...before, ...after].flat().map(Math.abs)));
    const path = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${270 + x * u} ${210 - y * u}`).join('L')}Z`;
    $('#mm-view').innerHTML = `<svg viewBox="0 0 540 420" role="img" aria-label="The dashed letter is the start, the blue letter is the result">
      <line class="axis" x1="10" x2="530" y1="210" y2="210"/><line class="axis" x1="270" x2="270" y1="5" y2="415"/>
      <path class="line dash" d="${path(before)}"/><path class="accent" d="${path(after)}"/><circle class="fill-ink" cx="270" cy="210" r="4"/>
      <text class="dim" x="8" y="20">dashed: start</text><text class="dim" x="8" y="38">blue: after the matrix</text></svg>`;
    show(3, plotter(after));
    const flat = Math.abs(det(s)) < 1e-9;
    $('#mm-status').textContent = `Matrix rows (${s.a}, ${s.b}) and (${s.c}, ${s.d}). Areas are multiplied by ${Math.abs(det(s))}.${det(s) < -1e-9 ? ' The letter is flipped over.' : ''}${flat ? ' Everything is squashed flat, so no matrix can undo this.' : ''}`;
    $('#mm-status').className = `status ${flat ? 'bad' : ''}`;
  };
  for (const id of ['mm-a', 'mm-b', 'mm-c', 'mm-d']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  onSeg($('#mm-shape'), (v) => { shape = v as Grid['shape']; });
  paint(read());
  $('#mm-status').textContent = 'Set four numbers, then press the button.';
  const pass = missions(el, 'm3-matrix', tasks);
  $('#mm-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
