import { html, onSeg, seg, slider } from '../dom';
import { CELL, type Square } from '../logic/flat';
import { bestFirst } from '../logic/grid-search';
import { routeLength, rrt, type Point } from '../logic/nav-rrt';
import { COLS, COURSES, openAt, ROWS, type CourseId } from '../logic/workbench';

const K = 22;

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('wbp-map', 'Map', (Object.keys(COURSES) as CourseId[]).map((k) => [k, COURSES[k].name]), 'warehouse')}
    ${seg('wbp-brush', 'A tap or drag does', [['wall', 'Paint wall'], ['erase', 'Erase'], ['start', 'Move start'], ['goal', 'Move goal']], 'wall')}
    <div class="draw" id="wbp-view"><svg viewBox="0 0 ${COLS * K} ${ROWS * K}" role="application" tabindex="0" style="touch-action:none;cursor:pointer"></svg></div>
    <ul class="key-list"><li><i style="background:var(--ink)"></i>Wall</li><li><i style="background:color-mix(in srgb, var(--orange) 14%, var(--card))"></i>Looked at by A*</li><li><i style="background:var(--orange)"></i>Route</li><li>S start · G goal</li></ul>
    <p class="label">With a keyboard: arrow keys move the square, Enter uses the brush.</p>
    ${seg('wbp-method', 'Planner', [['astar', 'A* on the grid'], ['rrt', 'Random tree (RRT)']], 'astar')}
    ${slider('wbp-seed', 'Random seed, for the tree', 1, 20, 1, 1)}
    <p><button type="button" class="btn dark" id="wbp-go">Run search</button></p>
    <p class="status" role="status" id="wbp-status"></p>`);
  const svg = $<SVGSVGElement>('svg');
  let map: string[] = [...COURSES.warehouse.map], start: Square = [2, 13], goal: Square = [21, 2];
  let brush = 'wall', method = 'astar', ran = false;
  let cursor: Square = [12, 8], keys = false;
  // Only the press of Run plays the search out; a repaint afterwards shows it finished.
  let play = false;
  const later = (i: number, step: number) => (play ? ` class="soft grow" style="stroke:none;animation-delay:${i * step}ms"` : ' class="soft" style="stroke:none"');
  const drawn = (ms: number) => (play ? ` class="accent grow" style="animation-delay:${ms}ms"` : ' class="accent"');
  const mid = ([c, r]: Square): Point => [c * CELL + CELL / 2, r * CELL + CELL / 2];
  const same = (a: Square, b: Square) => a[0] === b[0] && a[1] === b[1];

  const paint = () => {
    const s = K / CELL;
    let under = '', over = '', text = 'Paint a map, choose a planner, then run the search.', tone = '';
    if (ran && method === 'astar') {
      const found = bestFirst(map, start, goal, 1);
      under = found.explored.map(([c, r], i) => `<rect${later(i, 6)} x="${c * K}" y="${r * K}" width="${K}" height="${K}"/>`).join('');
      over = found.route ? `<path${drawn(found.explored.length * 6)} d="M${found.route.map((q) => { const p = mid(q); return `${p[0] * s} ${p[1] * s}`; }).join('L')}" fill="none"/>` : '';
      text = found.route ? `A* found a route of ${(found.route.length - 1) * CELL} cm after looking at ${found.explored.length} squares. On this grid no route is shorter.` : `No route: A* looked at all ${found.explored.length} squares it could reach.`;
      tone = found.route ? 'good' : 'bad';
    } else if (ran) {
      const tree = rrt({ step: 30, tries: 3000, spacing: 2, seed: Number($<HTMLInputElement>('#wbp-seed').value) }, 0.05, { start: mid(start), goal: mid(goal), open: openAt(map) });
      const at = (p: Point) => `${(p[0] * s).toFixed(1)} ${(p[1] * s).toFixed(1)}`;
      over = `${tree.nodes.map((p, i) => (tree.parent[i] === null ? '' : `<path class="line${play ? ' grow' : ''}"${play ? ` style="animation-delay:${i * 4}ms"` : ''} d="M${at(tree.nodes[tree.parent[i]!]!)}L${at(p)}"/>`)).join('')}
        ${tree.route ? `<path${drawn(tree.nodes.length * 4)} d="M${tree.route.map(at).join('L')}" fill="none"/>` : ''}`;
      text = tree.route ? `The tree reached the goal on try ${tree.used}, with a route of ${routeLength(tree.route).toFixed(0)} cm. Another seed gives another route.` : `No route after ${tree.used} tries. That does not prove there is none.`;
      tone = tree.route ? 'good' : 'bad';
    }
    const walls = map.map((line, r) => [...line].map((m, c) => (m === '#' ? `<rect class="fill-ink" opacity="0.75" x="${c * K}" y="${r * K}" width="${K}" height="${K}"/>` : '')).join('')).join('');
    const lines = `<path class="axis" d="${Array.from({ length: COLS - 1 }, (_, i) => `M${(i + 1) * K} 0V${ROWS * K}`).join('')}${Array.from({ length: ROWS - 1 }, (_, i) => `M0 ${(i + 1) * K}H${COLS * K}`).join('')}" fill="none"/>`;
    const flag = ([c, r]: Square, t: string) => `<circle class="box" cx="${(c + 0.5) * K}" cy="${(r + 0.5) * K}" r="10"/><text x="${(c + 0.5) * K}" y="${(r + 0.5) * K + 4}" text-anchor="middle">${t}</text>`;
    svg.innerHTML = `${under}${lines}${walls}${over}${flag(start, 'S')}${flag(goal, 'G')}
      ${keys ? `<rect class="accent" x="${cursor[0] * K}" y="${cursor[1] * K}" width="${K}" height="${K}" fill="none"/>` : ''}`;
    svg.setAttribute('aria-label', `Map editor, ${COLS} by ${ROWS} squares. Square ${cursor[0] + 1} across, ${cursor[1] + 1} down, is ${map[cursor[1]]![cursor[0]] === '#' ? 'a wall' : 'free'}.`);
    $('#wbp-status').textContent = text;
    $('#wbp-status').className = `status ${tone}`;
  };

  const apply = ([c, r]: Square) => {
    if (c < 1 || r < 1 || c > COLS - 2 || r > ROWS - 2) return;
    const set = (mark: string) => { map[r] = map[r]!.slice(0, c) + mark + map[r]!.slice(c + 1); };
    if (brush === 'wall' && !same([c, r], start) && !same([c, r], goal)) set('#');
    else if (brush === 'erase') set('.');
    else if (brush === 'start' && !same([c, r], goal)) { set('.'); start = [c, r]; }
    else if (brush === 'goal' && !same([c, r], start)) { set('.'); goal = [c, r]; }
    ran = false;
    paint();
  };
  const square = (e: PointerEvent): Square => {
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    return [Math.floor(at.x / K), Math.floor(at.y / K)];
  };
  svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); keys = false; cursor = square(e); apply(cursor); });
  svg.addEventListener('pointermove', (e) => { if (svg.hasPointerCapture(e.pointerId)) { cursor = square(e); apply(cursor); } });
  svg.addEventListener('keydown', (e) => {
    const move: Record<string, Square> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const by = move[e.key];
    if (!by && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    keys = true;
    if (by) { cursor = [Math.min(COLS - 2, Math.max(1, cursor[0] + by[0])), Math.min(ROWS - 2, Math.max(1, cursor[1] + by[1]))]; paint(); } else apply(cursor);
  });
  onSeg($('#wbp-map'), (v) => { map = [...COURSES[v as CourseId].map]; start = [2, 13]; goal = [21, 2]; ran = false; paint(); });
  onSeg($('#wbp-brush'), (v) => { brush = v; });
  onSeg($('#wbp-method'), (v) => { method = v; ran = false; paint(); });
  $<HTMLInputElement>('#wbp-seed').addEventListener('input', (e) => { $('#wbp-seed-out').textContent = (e.target as HTMLInputElement).value; ran = false; paint(); });
  $('#wbp-go').addEventListener('click', () => { ran = play = true; paint(); play = false; });
  paint();
}
