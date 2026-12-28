import { html, onSeg, seg, slider } from '../dom';
import { MAP } from '../logic/flat';
import { drawGrid } from '../logic/flat-draw';
import { CORNERS, type Point } from '../logic/nav-pursuit';
import { met, outcome, tasks } from '../goals/nav-p-pursuit';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('npp-look', 'Lookahead distance (m)', 0.05, 0.8, 0.05, 0.3)}${slider('npp-speed', 'Speed (m/s)', 0.1, 0.3, 0.05, 0.2)}
    ${slider('npp-lag', 'Motor lag (s)', 0, 1, 0.1, 0.2)}${seg('npp-slow', 'Speed rule', [['false', 'Steady speed'], ['true', 'Ease off for tight arcs']], 'false')}
    <p><button type="button" class="btn" id="npp-go">Drive</button></p>
    <div class="draw" id="npp-view"></div><p class="status" role="status" id="npp-status"></p>`);
  const ids = ['look', 'speed', 'lag'] as const;
  const num = (id: string) => Number($<HTMLInputElement>(`#npp-${id}`).value);
  let slow = 'false', done = false;
  const runs: string[] = [];
  const paint = () => {
    const run = done ? outcome(runs.at(-1)!) : null;
    const k = 22, X = (x: number) => (x * 5 * k).toFixed(1), Y = (y: number) => ((3.2 - y) * 5 * k).toFixed(1);
    const line = (p: Point[]) => `M${p.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}`;
    const end = run?.trail.at(-1) ?? CORNERS[0]!;
    $('#npp-view').innerHTML = `<svg viewBox="0 0 528 352" role="img" aria-label="The flat with the planned path through the doorway and the track the robot drove">
      ${drawGrid(MAP, k)}<path class="line dash" d="${line(CORNERS)}" fill="none"/>
      ${run ? `<path class="accent" d="${line(run.trail)}" fill="none"/>` : ''}<circle class="box" cx="${X(end[0])}" cy="${Y(end[1])}" r="${0.15 * 5 * k}" fill-opacity="0.4"/>
      <text x="${X(CORNERS[0]![0])}" y="${Y(CORNERS[0]![1] - 0.27)}" text-anchor="middle">start</text><text x="${X(3.45)}" y="${Y(0.66)}" text-anchor="middle">end</text></svg>`;
    const out = $('#npp-status');
    if (!run) { out.textContent = 'The dashed line is the planned path. Choose the settings, then press Drive.'; out.className = 'status'; return; }
    out.textContent = `${run.arrived ? 'Arrived' : run.hit ? 'Hit a wall' : 'Gave up'} after ${run.time.toFixed(1)} s. Furthest from the path: ${(run.worst * 100).toFixed(1)} cm.`;
    out.className = `status ${run.arrived ? 'good' : 'bad'}`;
  };
  for (const id of ids) $<HTMLInputElement>(`#npp-${id}`).addEventListener('input', (e) => { $(`#npp-${id}-out`).textContent = (e.target as HTMLInputElement).value; done = false; paint(); });
  onSeg($('#npp-slow'), (v) => { slow = v; done = false; paint(); });
  $('#npp-go').addEventListener('click', () => { done = true; runs.push([...ids.map(num), slow].join(',')); paint(); });
  paint();
  const pass = missions(el, 'nav-p-pursuit', tasks);
  onAct(el, () => met({ runs }).forEach(pass));
}
