import { html, onSeg, reducedMotion, seg, slider } from '../dom';
import { free, type Square } from '../logic/flat';
import { drawGrid, drawRobot } from '../logic/flat-draw';
import { waitingSearch } from '../logic/grid-search';
import { met, START, tasks, world } from '../goals/pln-bfs';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('plb-col', 'Goal: column', 1, 22, 1, 8)}${slider('plb-row', 'Goal: row (0 is the top)', 1, 14, 1, 9)}
    ${seg('plb-order', 'Which square next', [['old', 'Oldest first'], ['new', 'Newest first']], 'old')}
    ${seg('plb-door', 'Doorway', [['open', 'Door open'], ['shut', 'Door shut']], 'open')}
    <p class="row"><button type="button" class="btn" id="plb-step">Explore 10 squares</button><button type="button" class="btn" id="plb-run">Run to the end</button></p>
    <div class="draw" id="plb-view"></div><p class="status" role="status" id="plb-status"></p>`);
  let newest = false, shut = false, shown = 0;
  const runs: string[] = [];
  const goal = (): Square => [Number($<HTMLInputElement>('#plb-col').value), Number($<HTMLInputElement>('#plb-row').value)];
  const paint = () => {
    const grid = world(shut), g = goal(), k = 22;
    const open = free(grid, g);
    const { route, explored } = waitingSearch(grid, START, g, newest);
    const done = shown >= explored.length;
    const mid = ([c, r]: Square) => `${(c + 0.5) * k} ${(r + 0.5) * k}`;
    const label = (s: Square, t: string) => `<circle class="box" cx="${(s[0] + 0.5) * k}" cy="${(s[1] + 0.5) * k}" r="10"/><text x="${(s[0] + 0.5) * k}" y="${(s[1] + 0.5) * k + 4}" text-anchor="middle">${t}</text>`;
    $('#plb-view').innerHTML = `<svg viewBox="0 0 528 352" role="img" aria-label="The flat from above with the start S, the goal G at column ${g[0]} row ${g[1]}, and ${Math.min(shown, explored.length)} explored squares">
      ${drawGrid(grid, k, 0, 0, open ? explored.slice(0, shown) : [])}
      ${done && open && route ? `<path class="accent" d="M${route.map(mid).join('L')}"/>` : ''}${label(START, 'S')}${label(g, 'G')}
      ${drawRobot((done && open && route ? route : [START]).map(([c, r]) => [(c + 0.5) * k, (r + 0.5) * k]), 9, reducedMotion())}</svg>`;
    const out = $('#plb-status');
    out.textContent = !open ? 'The goal is on a blocked square. Move it.' : shown === 0 ? 'Press a button to start searching.'
      : !done ? `${shown} squares explored. The goal has not come out yet.`
        : route ? `Found a route of ${route.length - 1} steps after exploring ${explored.length} squares.` : `No route. The list ran empty after ${explored.length} squares.`;
    out.className = `status ${!open || (done && !route) ? 'bad' : done ? 'good' : ''}`;
  };
  const advance = (by: number) => {
    const grid = world(shut), g = goal();
    if (!free(grid, g)) return;
    const total = waitingSearch(grid, START, g, newest).explored.length;
    shown = Math.min(total, shown + by);
    if (shown === total) runs.push(`${g[0]},${g[1]},${newest ? 1 : 0},${shut ? 1 : 0}`);
    paint();
  };
  const restart = () => { shown = 0; paint(); };
  for (const id of ['plb-col', 'plb-row']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; restart(); });
  onSeg($('#plb-order'), (v) => { newest = v === 'new'; restart(); });
  onSeg($('#plb-door'), (v) => { shut = v === 'shut'; restart(); });
  $('#plb-step').addEventListener('click', () => advance(10));
  $('#plb-run').addEventListener('click', () => advance(1000));
  paint();
  const pass = missions(el, 'pln-bfs', tasks);
  onAct(el, () => met({ runs }).forEach(pass));
}
