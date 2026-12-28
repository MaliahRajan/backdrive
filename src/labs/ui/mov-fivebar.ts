import { html, slider } from '../dom';
import { elbows, give, hand } from '../logic/fivebar';
import { SPOT, met, tasks, type State } from '../goals/mov-fivebar';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('mf-q1', 'Left motor angle (°)', 30, 180, 1, 105)}${slider('mf-q2', 'Right motor angle (°)', 0, 150, 1, 75)}
    <button class="btn small dark" type="button" id="mf-go">Turn the motors</button>
    <div class="draw" id="mf-view"></div><p class="status" role="status" id="mf-status"></p>`);
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const read = (ran: boolean): State => ({ q1: value('mf-q1'), q2: value('mf-q2'), ran });
  const X = (x: number) => 270 + x * 750;
  const Y = (y: number) => 300 - y * 750;
  const paint = ({ q1, q2 }: State) => {
    const [e1, e2] = elbows(q1, q2);
    const p = hand(q1, q2);
    const soft = give(q1, q2);
    $('#mf-view').innerHTML = `<svg viewBox="0 0 540 400" role="img" aria-label="${p ? `The hand is at x ${(p.x * 100).toFixed(1)}, y ${(p.y * 100).toFixed(1)} cm` : 'The two hand links cannot meet'}">
      <line class="axis" x1="20" x2="520" y1="${Y(0)}" y2="${Y(0)}"/>
      <rect class="box" x="${X(SPOT.x) - 6}" y="${Y(SPOT.y) - 6}" width="12" height="12"/>
      <path class="accent" d="M${X(-0.05)} ${Y(0)}L${X(e1!.x)} ${Y(e1!.y)}"/><path class="second" d="M${X(0.05)} ${Y(0)}L${X(e2!.x)} ${Y(e2!.y)}"/>
      ${p ? `<path class="line" d="M${X(e1!.x)} ${Y(e1!.y)}L${X(p.x)} ${Y(p.y)}L${X(e2!.x)} ${Y(e2!.y)}"/><circle class="fill-ink" cx="${X(p.x)}" cy="${Y(p.y)}" r="5"/>` : ''}
      ${[[-0.05, 0], [0.05, 0]].map(([x, y]) => `<circle class="box" cx="${X(x!)}" cy="${Y(y!)}" r="7"/>`).join('')}
      <circle class="box" cx="${X(e1!.x)}" cy="${Y(e1!.y)}" r="5"/><circle class="box" cx="${X(e2!.x)}" cy="${Y(e2!.y)}" r="5"/>
      <text class="dim" x="8" y="18">square: the spot</text></svg>`;
    const out = $('#mf-status');
    const hit = p && p.y < 0 ? ' The hand is below the base: the links would collide here.' : p && e1!.x > e2!.x ? ' The links cross each other: a robot built in one flat layer could not do this.' : '';
    out.textContent = !p
      ? `Left ${q1}°, right ${q2}°. The elbows are too far apart for the hand links to meet. A real robot would strain or break here.`
      : `Left ${q1}°, right ${q2}°. Hand (${(p.x * 100).toFixed(1)}, ${(p.y * 100).toFixed(1)}) cm. A 5 N push moves it up to ${soft! > 1000 ? 'more than 1000' : soft!.toFixed(1)} mm.${hit}`;
    out.className = `status ${!p || hit || soft! > 50 ? 'bad' : 'good'}`;
  };
  for (const id of ['mf-q1', 'mf-q2']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = $<HTMLInputElement>(`#${id}`).value; });
  paint(read(false));
  const pass = missions(el, 'mov-fivebar', tasks);
  $('#mf-go').addEventListener('click', () => { const s = read(true); paint(s); met(s).forEach(pass); });
}
