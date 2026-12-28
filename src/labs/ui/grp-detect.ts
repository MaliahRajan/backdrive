import { html, slider } from '../dom';
import { armOf, propose, scoreGrasp, SHAPES, type Grasp, type Point } from '../logic/grasp-detect';
import { met, tasks, type DetectState } from '../goals/grp-detect';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('grpd-x', 'Grasp centre, across (mm)', 10, 100, 5, 100)}${slider('grpd-y', 'Grasp centre, up (mm)', 10, 100, 5, 100)}
    ${slider('grpd-angle', 'Closing direction (degrees)', 0, 165, 5, 0)}${slider('grpd-width', 'Finger opening (mm)', 10, 60, 5, 20)}
    <button class="btn dark" type="button" id="grpd-go">Score it</button> <button class="btn" type="button" id="grpd-auto">Propose and rank</button>
    <div class="draw" id="grpd-view"></div><p class="status" role="status" id="grpd-status"></p>`);
  const state: DetectState = { x: 100, y: 100, angle: 0, width: 20, pressed: false, weak: false, arms: [] };
  const X = (v: number) => 140 + v * 2.6, Y = (v: number) => 300 - v * 2.6;
  const d = (s: Point[]) => `M${s.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}Z`;
  const marks = (g: Grasp, cls: string, label: string) => {
    const a = (g.angle * Math.PI) / 180, hx = (Math.cos(a) * g.width) / 2, hy = (Math.sin(a) * g.width) / 2;
    return `<line class="${cls}" x1="${X(g.x - hx)}" y1="${Y(g.y - hy)}" x2="${X(g.x + hx)}" y2="${Y(g.y + hy)}"/>
      ${[-1, 1].map((s) => `<circle class="fill-ink" cx="${X(g.x + s * hx)}" cy="${Y(g.y + s * hy)}" r="5"/>`).join('')}
      ${label ? `<text x="${X(g.x)}" y="${Y(g.y) - 6}" text-anchor="middle">${label}</text>` : ''}`;
  };
  const paint = (ranked: (Grasp & { score: number })[] = []) => {
    $('#grpd-view').innerHTML = `<svg viewBox="0 0 540 310" role="img" aria-label="A table seen from above with an L-shaped part and a square block, and ${ranked.length ? 'the best proposed grasps' : 'your grasp'}">
      <path class="soft" d="${d(SHAPES.L)}"/><path class="soft" d="${d(SHAPES.block)}"/>
      ${ranked.length ? ranked.map((g, i) => marks(g, 'accent', String(i + 1))).join('') : marks(state, 'second', '')}</svg>`;
  };
  const say = (text: string, cls = '') => { $('#grpd-status').textContent = text; $('#grpd-status').className = `status ${cls}`; };
  for (const key of ['x', 'y', 'angle', 'width'] as const) {
    $<HTMLInputElement>(`#grpd-${key}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#grpd-${key}-out`).textContent = String(state[key]);
      state.pressed = false;
      paint();
      say('Press Score it.');
    });
  }
  paint();
  say('The dots are where the open fingers come down. They must keep 5 mm from every shape. Press Score it.');
  const pass = missions(el, 'grp-detect', tasks);
  $('#grpd-go').addEventListener('click', () => {
    state.pressed = true;
    paint();
    const g = scoreGrasp(state);
    say(g.verdict === 'holds' ? `Holds, score ${g.score.toFixed(2)}.` : `Rejected: ${g.verdict}.`, g.verdict === 'holds' ? 'good' : 'bad');
    met(state).forEach(pass);
    if (g.verdict === 'holds' && g.score < 0.5) state.weak = true;
    const arm = armOf(g);
    if (arm && !state.arms.includes(arm)) state.arms.push(arm);
  });
  $('#grpd-auto').addEventListener('click', () => {
    const { counts, kept } = propose();
    paint(kept);
    say(`Tried ${Object.values(counts).reduce((a, b) => a + b, 0)} grasps with a 40 mm opening, ${counts.holds} hold. Ranked by how many of 27 nudged copies hold, then by score. Best four, well apart: ${kept.map((g) => `${g.held} of 27 (score ${g.score.toFixed(2)})`).join(', ')}.`);
  });
}
