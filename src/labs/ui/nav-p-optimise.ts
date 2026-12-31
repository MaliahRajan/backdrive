import { html, onSeg, reducedMotion, seg, slider } from '../dom';
import { drawRobot } from '../logic/flat-draw';
import { gapAlongLine, gapAtPoints, guess, GOAL, length, REACH, START, TABLE, type Guess, type Point } from '../logic/nav-optimise';
import { met, outcome, ROUNDS, tasks } from '../goals/nav-p-optimise';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('npo-guess', 'First guess', [['above', 'Guess above'], ['straight', 'Guess straight'], ['below', 'Guess below']], 'straight')}
    ${slider('npo-pieces', 'Straight pieces in the path', 3, 32, 1, 16)}${slider('npo-weight', 'Weight of the obstacle term', 0.5, 8, 0.5, 2)}${slider('npo-step', 'Step size', 0.01, 0.1, 0.01, 0.02)}
    <p><button type="button" class="btn" id="npo-go">Optimise</button></p>
    <div class="draw" id="npo-view"></div><p class="status" role="status" id="npo-status"></p>`);
  const ids = ['pieces', 'weight', 'step'] as const;
  const num = (id: string) => Number($<HTMLInputElement>(`#npo-${id}`).value);
  let kind: Guess = 'straight', done = false;
  const runs: string[] = [];
  const paint = () => {
    const result = done ? outcome(runs.at(-1)!) : null;
    const path = result?.path ?? guess(kind, num('pieces'));
    const k = 2, X = (x: number) => (x * k + 30).toFixed(1), Y = (y: number) => (y * k - 20).toFixed(1);
    const line = (p: Point[]) => `M${p.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}`;
    const show = !result || result.fine;
    $('#npo-view').innerHTML = `<svg viewBox="0 0 520 330" role="img" aria-label="A round obstacle with the path from S to G">
      <circle class="soft" cx="${X(TABLE[0])}" cy="${Y(TABLE[1])}" r="${REACH * k}"/><text class="dim" x="${X(TABLE[0])}" y="${Y(TABLE[1] + 25)}" text-anchor="middle">table, grown</text>
      ${show ? `<path class="accent" d="${line(path)}" fill="none"/>${path.map(([x, y]) => `<circle class="fill-ink" cx="${X(x)}" cy="${Y(y)}" r="3"/>`).join('')}` : ''}
      ${show ? drawRobot((result ? path : [START]).map(([x, y]) => [Number(X(x)), Number(Y(y))]), 9, reducedMotion()) : ''}
      <text x="${X(START[0] - 9)}" y="${Y(START[1] + 2)}" text-anchor="middle">S</text><text x="${X(GOAL[0] + 9)}" y="${Y(GOAL[1] + 2)}" text-anchor="middle">G</text></svg>`;
    const out = $('#npo-status');
    if (!result) { out.textContent = 'This is the first guess. Press Optimise.'; out.className = 'status'; return; }
    if (!result.fine) { out.textContent = 'Blew up: each step overshot further than the last, and the points flew out of the room.'; out.className = 'status bad'; return; }
    if (!result.settled) { out.textContent = 'Not settled: the points are jumping to and fro. Try a smaller step.'; out.className = 'status bad'; return; }
    const room = (g: number) => (g >= 0 ? `clear by ${g.toFixed(1)} cm` : `${(-g).toFixed(1)} cm inside`);
    out.textContent = `After ${ROUNDS} steps: length ${length(path).toFixed(0)} cm. Waypoints: ${room(gapAtPoints(path))}. Whole line: ${room(gapAlongLine(path))}.`;
    out.className = `status ${result.line >= 0 ? 'good' : 'bad'}`;
  };
  for (const id of ids) $<HTMLInputElement>(`#npo-${id}`).addEventListener('input', (e) => { $(`#npo-${id}-out`).textContent = (e.target as HTMLInputElement).value; done = false; paint(); });
  onSeg($('#npo-guess'), (v) => { kind = v as Guess; done = false; paint(); });
  $('#npo-go').addEventListener('click', () => { done = true; runs.push([kind, ...ids.map(num)].join(',')); paint(); });
  paint();
  const pass = missions(el, 'nav-p-optimise', tasks);
  onAct(el, () => met({ runs }).forEach(pass));
}
