import { html, reducedMotion, slider } from '../dom';
import { free, grow, type Square } from '../logic/flat';
import { drawGrid, drawRobot } from '../logic/flat-draw';
import { bestFirst } from '../logic/grid-search';
import { met, START, tasks } from '../goals/pln-astar';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('pla-col', 'Goal: column', 1, 22, 1, 21)}${slider('pla-row', 'Goal: row (0 is the top)', 1, 14, 1, 9)}${slider('pla-w', 'Weight on the hint', 0, 5, 0.5, 1)}
    <p><button type="button" class="btn" id="pla-go">Search</button></p>
    <div class="draw" id="pla-view"></div><p class="status" role="status" id="pla-status"></p>`);
  let searched = false;
  const runs: string[] = [];
  const num = (id: string) => Number($<HTMLInputElement>(`#pla-${id}`).value);
  const paint = () => {
    const grid = grow(15), g: Square = [num('col'), num('row')], w = num('w'), k = 22;
    const open = free(grid, g);
    const { route, explored } = bestFirst(grid, START, g, w);
    const mid = ([c, r]: Square) => `${(c + 0.5) * k} ${(r + 0.5) * k}`;
    const label = (s: Square, t: string) => `<circle class="box" cx="${(s[0] + 0.5) * k}" cy="${(s[1] + 0.5) * k}" r="10"/><text x="${(s[0] + 0.5) * k}" y="${(s[1] + 0.5) * k + 4}" text-anchor="middle">${t}</text>`;
    const show = searched && open;
    $('#pla-view').innerHTML = `<svg viewBox="0 0 528 352" role="img" aria-label="The flat from above with the start S and the goal G at column ${g[0]} row ${g[1]}">
      ${drawGrid(grid, k, 0, 0, show ? explored : [])}
      ${show && route ? `<path class="accent" d="M${route.map(mid).join('L')}"/>` : ''}${label(START, 'S')}${label(g, 'G')}
      ${drawRobot((show && route ? route : [START]).map(([c, r]) => [(c + 0.5) * k, (r + 0.5) * k]), 9, reducedMotion())}</svg>`;
    const out = $('#pla-status');
    out.textContent = !open ? 'The goal is on a blocked square. Move it.' : !searched ? 'Choose a goal and a weight, then press Search.'
      : route ? `Weight ${w}: route of ${route.length - 1} steps, ${explored.length} squares explored.` : `Weight ${w}: no route, after ${explored.length} squares.`;
    out.className = `status ${!open ? 'bad' : searched ? 'good' : ''}`;
  };
  for (const id of ['col', 'row', 'w']) {
    $<HTMLInputElement>(`#pla-${id}`).addEventListener('input', (e) => { $(`#pla-${id}-out`).textContent = (e.target as HTMLInputElement).value; searched = false; paint(); });
  }
  $('#pla-go').addEventListener('click', () => {
    if (!free(grow(15), [num('col'), num('row')])) return;
    searched = true;
    runs.push(`${num('col')},${num('row')},${num('w')}`);
    paint();
  });
  paint();
  const pass = missions(el, 'pln-astar', tasks);
  onAct(el, () => met({ runs }).forEach(pass));
}
