import { html, onSeg, seg, slider } from '../dom';
import { MAP } from '../logic/flat';
import { drawGrid } from '../logic/flat-draw';
import { BAG, RADIUS, SCENES, type Point, type Scene } from '../logic/nav-dwa';
import { met, outcome, tasks } from '../goals/nav-p-dwa';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('npd-scene', 'Scene', [['doorway', 'Bag before the doorway'], ['desk', 'U-shaped desk']], 'doorway')}
    ${seg('npd-guided', 'Guide', [['false', 'Aim at the goal'], ['true', 'Follow the guide path']], 'false')}
    ${slider('npd-horizon', 'Horizon (s)', 0.2, 3, 0.1, 1)}${slider('npd-goal', 'Weight: get near the target', 0.2, 3, 0.2, 1)}
    ${slider('npd-clear', 'Weight: keep clear', 0, 4, 0.5, 1)}${slider('npd-speed', 'Weight: go fast', 0, 2, 0.5, 1)}
    <p><button type="button" class="btn" id="npd-go">Drive</button></p>
    <div class="draw" id="npd-view"></div><p class="status" role="status" id="npd-status"></p>`);
  const ids = ['horizon', 'goal', 'clear', 'speed'] as const;
  const num = (id: string) => Number($<HTMLInputElement>(`#npd-${id}`).value);
  let scene: Scene = 'doorway', guided = 'false', done = false;
  const runs: string[] = [];
  const paint = () => {
    const run = done ? outcome(runs.at(-1)!) : null;
    const s = SCENES[scene], k = 22, X = (x: number) => (x * 5 * k).toFixed(1), Y = (y: number) => ((3.2 - y) * 5 * k).toFixed(1);
    const line = (p: Point[]) => `M${p.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}`;
    const end = run?.trail.at(-1) ?? s.start;
    const bag = scene === 'doorway' ? `<rect class="soft" x="${X(BAG[0])}" y="${Y(BAG[1] + BAG[2])}" width="${BAG[2] * 5 * k}" height="${BAG[2] * 5 * k}"/>` : '';
    $('#npd-view').innerHTML = `<svg viewBox="0 0 528 352" role="img" aria-label="The flat with the robot, its goal and the track it drove">
      ${drawGrid(MAP, k)}${bag}${guided === 'true' ? `<path class="line dash" d="${line(s.path)}" fill="none"/>` : ''}
      ${run ? `<path class="accent" d="${line(run.trail)}" fill="none"/>` : ''}<circle class="box" cx="${X(end[0])}" cy="${Y(end[1])}" r="${RADIUS * 5 * k}" fill-opacity="0.4"/>
      <circle class="fill-accent" cx="${X(s.goal[0])}" cy="${Y(s.goal[1])}" r="4"/><text x="${X(s.goal[0])}" y="${Y(s.goal[1] + 0.08)}" text-anchor="middle">goal</text></svg>`;
    const out = $('#npd-status');
    if (!run) { out.textContent = 'Choose the settings, then press Drive. The shaded square, if shown, is not on the map.'; out.className = 'status'; return; }
    const said = { arrived: 'Arrived', 'hit something': 'Hit something', stuck: 'Stuck: it has hardly moved for 6 s', 'out of time': 'Gave up: 40 s were not enough' }[run.result];
    out.textContent = `${said} (${run.time.toFixed(1)} s).`;
    out.className = `status ${run.result === 'arrived' ? 'good' : 'bad'}`;
  };
  for (const id of ids) $<HTMLInputElement>(`#npd-${id}`).addEventListener('input', (e) => { $(`#npd-${id}-out`).textContent = (e.target as HTMLInputElement).value; done = false; paint(); });
  onSeg($('#npd-scene'), (v) => { scene = v as Scene; done = false; paint(); });
  onSeg($('#npd-guided'), (v) => { guided = v; done = false; paint(); });
  $('#npd-go').addEventListener('click', () => { done = true; runs.push([scene, guided, ...ids.map(num)].join(',')); paint(); });
  paint();
  const pass = missions(el, 'nav-p-dwa', tasks);
  onAct(el, () => met({ runs }).forEach(pass));
}
