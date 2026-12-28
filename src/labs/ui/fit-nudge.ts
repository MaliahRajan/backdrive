import { html, slider } from '../dom';
import { hand, L1, nudge } from '../logic/fitting';
import { met, tasks, type Nudged } from '../goals/fit-nudge';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ftn-t1', 'Shoulder angle θ₁ (°)', -90, 180, 15, 30)}${slider('ftn-t2', 'Elbow angle θ₂ (°)', -180, 180, 15, 60)}
    ${slider('ftn-d1', 'Step for θ₁ (°)', -45, 45, 1, 0)}${slider('ftn-d2', 'Step for θ₂ (°)', -45, 45, 1, 0)}
    <button class="btn small dark" type="button" id="ftn-go">Nudge</button>
    <div class="draw" id="ftn-view"></div><p class="status" role="status" id="ftn-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (nudged: boolean): Nudged => ({ t1: num('#ftn-t1'), t2: num('#ftn-t2'), d1: num('#ftn-d1'), d2: num('#ftn-d2'), nudged });
  type To = (v: number) => number;
  const arm = (t1: number, t2: number, cls: string, X: To, Y: To) => {
    const a = (t1 * Math.PI) / 180, e = { x: L1 * Math.cos(a), y: L1 * Math.sin(a) }, h = hand(t1, t2);
    return `<path class="${cls}" d="M${X(0)} ${Y(0)}L${X(e.x)} ${Y(e.y)}L${X(h.x)} ${Y(h.y)}"/>`;
  };
  const paint = (s: Nudged) => {
    const h = hand(s.t1, s.t2), n = nudge(s.t1, s.t2, s.d1, s.d2);
    // Zoom out when the guess would leave the picture.
    const k = Math.min(4.5, 170 / Math.max(35, Math.abs(h.x + n.guess.x), Math.abs(h.y + n.guess.y)));
    const X = (x: number) => 270 + x * k;
    const Y = (y: number) => 185 - y * k;
    $('#ftn-view').innerHTML = `<svg viewBox="0 0 540 370" role="img" aria-label="The arm before and after the step">
      <line class="axis" x1="100" x2="440" y1="185" y2="185"/><line class="axis" x1="270" x2="270" y1="10" y2="360"/>
      ${arm(s.t1, s.t2, 'line', X, Y)}${arm(s.t1 + s.d1, s.t2 + s.d2, 'line dash', X, Y)}
      <line class="accent" x1="${X(h.x)}" y1="${Y(h.y)}" x2="${X(h.x + n.guess.x)}" y2="${Y(h.y + n.guess.y)}"/>
      <circle class="fill-accent" cx="${X(h.x + n.guess.x)}" cy="${Y(h.y + n.guess.y)}" r="5"/>
      <circle class="box" cx="${X(h.x + n.real.x)}" cy="${Y(h.y + n.real.y)}" r="6"/>
      <text class="dim" x="6" y="20">solid: before</text><text class="dim" x="6" y="38">dashed: after</text><text class="dim" x="6" y="56">dot: straight-line guess</text><text class="dim" x="6" y="74">ring: truth</text></svg>`;
    const f = (v: number) => v.toFixed(1);
    $('#ftn-status').textContent = `Guess: (${f(n.guess.x)}, ${f(n.guess.y)}) cm. Really moved: (${f(n.real.x)}, ${f(n.real.y)}) cm. The guess is ${f(n.miss)} cm out.`;
  };
  for (const id of ['ftn-t1', 'ftn-t2', 'ftn-d1', 'ftn-d2']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  paint(read(false));
  const pass = missions(el, 'fit-nudge', tasks);
  $('#ftn-go').addEventListener('click', () => { paint(read(true)); met(read(true)).forEach(pass); });
}
