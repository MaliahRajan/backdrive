import { html, reducedMotion, slider } from '../dom';
import { MAP } from '../logic/flat';
import { drawGrid, drawRobot } from '../logic/flat-draw';
import { GOAL, reallyClear, routeLength, rrt, START, type Point } from '../logic/nav-rrt';
import { met, tasks } from '../goals/nav-p-rrt';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('npr-step', 'Longest step (cm)', 10, 80, 10, 40)}${slider('npr-tries', 'Tries allowed', 50, 2000, 50, 100)}
    ${slider('npr-spacing', 'Collision test every (cm)', 5, 60, 5, 5)}${slider('npr-seed', 'Random seed', 1, 20, 1, 1)}
    <p><button type="button" class="btn" id="npr-go">Grow the tree</button></p>
    <div class="draw" id="npr-view"></div><p class="status" role="status" id="npr-status"></p>`);
  const ids = ['step', 'tries', 'spacing', 'seed'] as const;
  const num = (id: string) => Number($<HTMLInputElement>(`#npr-${id}`).value);
  let grown = false;
  const runs: string[] = [];
  const paint = () => {
    const tree = grown ? rrt({ step: num('step'), tries: num('tries'), spacing: num('spacing'), seed: num('seed') }) : null;
    const k = 22, s = k / 20;
    const at = (p: Point) => `${(p[0] * s).toFixed(1)} ${(p[1] * s).toFixed(1)}`;
    const mark = (p: Point, t: string) => `<circle class="box" cx="${p[0] * s}" cy="${p[1] * s}" r="10"/><text x="${p[0] * s}" y="${p[1] * s + 4}" text-anchor="middle">${t}</text>`;
    const links = tree ? tree.nodes.map((p, i) => (tree.parent[i] === null ? '' : `M${at(tree.nodes[tree.parent[i]!]!)}L${at(p)}`)).join('') : '';
    $('#npr-view').innerHTML = `<svg viewBox="0 0 528 352" role="img" aria-label="The flat from above with the start S, the goal G and the tree">
      ${drawGrid(MAP, k)}${links ? `<path class="line" d="${links}" fill="none"/>` : ''}
      ${tree?.route ? `<path class="accent" d="M${tree.route.map(at).join('L')}" fill="none"/>` : ''}${mark(START, 'S')}${mark(GOAL, 'G')}
      ${drawRobot((tree?.route ?? [START]).map(([x, y]) => [x * s, y * s]), 15 * s, reducedMotion())}</svg>`;
    const out = $('#npr-status');
    if (!tree) { out.textContent = 'Choose the settings, then press the button. The robot is 30 cm across and this tests its centre.'; out.className = 'status'; return; }
    const honest = tree.route && reallyClear(tree.route);
    out.textContent = !tree.route ? `No route after ${tree.used} tries (${tree.nodes.length} points in the tree).`
      : `Route found on try ${tree.used}: ${routeLength(tree.route).toFixed(0)} cm. ${honest ? 'Tested every 1 cm, it is clear.' : 'Tested every 1 cm, the robot hits a wall on it.'}`;
    out.className = `status ${honest ? 'good' : 'bad'}`;
  };
  for (const id of ids) $<HTMLInputElement>(`#npr-${id}`).addEventListener('input', (e) => { $(`#npr-${id}-out`).textContent = (e.target as HTMLInputElement).value; grown = false; paint(); });
  $('#npr-go').addEventListener('click', () => { grown = true; runs.push(ids.map(num).join(',')); paint(); });
  paint();
  const pass = missions(el, 'nav-p-rrt', tasks);
  onAct(el, () => met({ runs }).forEach(pass));
}
