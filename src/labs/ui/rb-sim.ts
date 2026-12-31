import { html, slider } from '../dom';
import { simError, speedUp, type Sim } from '../logic/basics';
import { plot } from '../plot';
import { cart, scene } from '../scene';
import { met, tasks } from '../goals/rb-sim';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('rbs-steps', 'Number of steps in 2 seconds', 2, 400, 2, 20)}${slider('rbs-acc', 'Acceleration (m/s²)', 0.1, 1, 0.1, 0.5)}
    <div class="draw" id="rbs-view"></div><p class="status" role="status" id="rbs-status"></p>`);
  const show = scene(el, $('#rbs-view'));
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (): Sim => ({ steps: num('#rbs-steps'), acceleration: num('#rbs-acc') });
  const paint = () => {
    const sim = read(), path = speedUp(sim), top = 2.5 * sim.acceleration * 1.2;
    const exact = Array.from({ length: 41 }, (_, i) => [i / 20, 0.5 * sim.acceleration * (i / 20) ** 2] as const);
    const svg = plot(path, { x: [0, 2], y: [0, top], label: 'Simulated and exact distance over two seconds' });
    // The exact curve is drawn on the same axes: 42 px left margin, 508 px wide, 194 px tall.
    const d = exact.map(([t, x], i) => `${i ? 'L' : 'M'}${(42 + (t / 2) * 508).toFixed(1)} ${(204 - (x / top) * 194).toFixed(1)}`).join('');
    $('#rbs-view').innerHTML = svg.replace('</svg>', `<path class="line dash" d="${d}"/></svg>`);
    // The same run as the chart. The robot only moves when a step ends, which shows when the steps are few.
    const dt = 2 / sim.steps;
    show(2, (t) => cart(path[Math.floor(t / dt + 1e-9)]![1], 0, 3, 2 * sim.acceleration, 'flag: the exact finish'));
    $('#rbs-status').textContent = `Step ${(2 / sim.steps).toFixed(3)} s. Simulated ${path.at(-1)![1].toFixed(3)} m, ${simError(sim).toFixed(1)} cm too far. Exact: ${(2 * sim.acceleration).toFixed(3)} m.`;
  };
  for (const id of ['rbs-steps', 'rbs-acc']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'rb-sim', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
