import { html, slider } from '../dom';
import { solve, turn } from '../logic/linkage';
import { met, tasks, type State } from '../goals/des-fourbar';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('dfb-a', 'Crank (mm)', 20, 80, 5, 20)}${slider('dfb-b', 'Coupler (mm)', 40, 140, 5, 100)}
    ${slider('dfb-c', 'Rocker (mm)', 30, 120, 5, 70)}${slider('dfb-d', 'Ground (mm)', 40, 140, 5, 90)}${slider('dfb-t', 'Crank angle (degrees)', 0, 360, 5, 60)}
    <button type="button" id="dfb-run">Run a full turn</button>
    <div class="draw" id="dfb-view"></div><p class="status" role="status" id="dfb-status"></p>`);
  let ran = false;
  const num = (id: string) => Number($<HTMLInputElement>(`#dfb-${id}`).value);
  const read = (): State => ({ a: num('a'), b: num('b'), c: num('c'), d: num('d'), ran });
  const paint = () => {
    const s = read(), t = num('t'), p = solve(s, t);
    const X = (x: number) => 190 + x * 1.3, Y = (y: number) => 220 - y * 1.3;
    const line = (x1: number, y1: number, x2: number, y2: number, cls: string) => `<line class="${cls}" x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}"/>`;
    const pin = (x: number, y: number) => `<circle class="box" cx="${X(x)}" cy="${Y(y)}" r="5"/>`;
    const rad = (t * Math.PI) / 180;
    const trail: string[] = [];
    if (ran) for (let deg = 0; deg <= 360; deg += 3) { const q = solve(s, deg); if (!q) break; trail.push(`<circle class="fill-ink" cx="${X(q.bx)}" cy="${Y(q.by)}" r="1.5"/>`); }
    $('#dfb-view').innerHTML = `<svg viewBox="0 0 540 340" role="img" aria-label="Four-bar linkage with the crank at ${t} degrees">
      ${line(0, 0, s.d, 0, 'line dash')}${trail.join('')}
      ${p ? line(0, 0, p.ax, p.ay, 'accent') + line(p.ax, p.ay, p.bx, p.by, 'line') + line(p.bx, p.by, s.d, 0, 'second') + pin(p.ax, p.ay) + pin(p.bx, p.by)
        : line(0, 0, s.a * Math.cos(rad), s.a * Math.sin(rad), 'accent') + pin(s.a * Math.cos(rad), s.a * Math.sin(rad))}
      ${pin(0, 0)}${pin(s.d, 0)}</svg>`;
    const out = $('#dfb-status');
    if (!ran) {
      out.textContent = p ? `At ${t}° the bars close. Transmission angle ${p.mu.toFixed(0)}°.` : `At ${t}° the bars cannot reach each other.`;
      out.className = 'status';
      return;
    }
    const r = turn(s);
    out.textContent = r.full && r.swing >= 180 ? 'Full turn, and pin B goes right round too: a double-crank, not a rocker.'
      : r.full ? `Full turn. The rocker swings ${r.swing.toFixed(0)}°. Smallest transmission angle ${r.worst.toFixed(0)}°. The dots trace pin B.`
      : `Jammed: turning up from 0°, the crank cannot pass ${r.stuckAt}°.`;
    out.className = `status ${r.full ? 'good' : 'bad'}`;
  };
  for (const id of ['a', 'b', 'c', 'd', 't']) $<HTMLInputElement>(`#dfb-${id}`).addEventListener('input', (e) => {
    $(`#dfb-${id}-out`).textContent = (e.target as HTMLInputElement).value;
    if (id !== 't') ran = false;
    paint();
  });
  $('#dfb-run').addEventListener('click', () => { ran = true; paint(); });
  paint();
  const pass = missions(el, 'des-fourbar', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
