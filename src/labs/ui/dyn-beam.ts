import { html, slider } from '../dom';
import { SHELF, supports } from '../logic/dyn-force';
import { met, tasks, type Beam } from '../goals/dyn-beam';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('dbm-load', 'Load on the shelf (kg)', 0, 4, 0.5, 0)}${slider('dbm-x', 'Load position from the left end (cm)', 0, 100, 1, 50)}
    ${slider('dbm-guess', 'Your guess for the right support (N)', 0, 80, 0.5, 0)}
    <button class="btn small dark" type="button" id="dbm-go">Check</button>
    <div class="draw" id="dbm-view"></div><p class="status" role="status" id="dbm-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const seen = new Set<string>();
  const X = (cm: number) => 70 + cm * 4;
  const paint = (tipped: boolean) => {
    const load = num('dbm-load'), x = num('dbm-x');
    // A tipping shelf turns about the right-hand support.
    const turn = tipped ? `rotate(9 ${X(SHELF.b)} 100)` : '';
    const size = 16 + load * 6;
    const support = (cm: number, name: string) => `<path class="soft" d="M${X(cm)} 100L${X(cm) - 16} 130L${X(cm) + 16} 130Z"/><text x="${X(cm)}" y="148" text-anchor="middle">${name} ${cm} cm</text>`;
    $('#dbm-view').innerHTML = `<svg viewBox="0 0 540 180" role="img" aria-label="A shelf on two supports with a ${load} kilogram load at ${x} centimetres${tipped ? ', tipping' : ''}">
      ${support(SHELF.a, 'left')}${support(SHELF.b, 'right')}
      <g transform="${turn}"><rect class="box" x="${X(0)}" y="90" width="400" height="10" rx="2"/>
      ${load ? `<rect class="soft" x="${X(x) - size / 2}" y="${90 - size}" width="${size}" height="${size}" rx="3"/>` : ''}
      <circle class="fill-ink" cx="${X(SHELF.middle)}" cy="95" r="3"/></g>
      <text class="dim" x="${X(0)}" y="170">dot: where the shelf’s own 2 kg weight acts</text></svg>`;
  };
  paint(false);
  const status = $('#dbm-status');
  status.textContent = 'Set a load, work out the force, set your guess, then press Check.';
  const pass = missions(el, 'dyn-beam', tasks);
  for (const id of ['dbm-load', 'dbm-x', 'dbm-guess']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => {
    $(`#${id}-out`).textContent = String(num(id));
    if (id === 'dbm-guess') return;
    paint(false);
    status.textContent = 'Load changed. Press Check when you are ready.';
    status.className = 'status';
  });
  $('#dbm-go').addEventListener('click', () => {
    const state: Beam = { load: num('dbm-load'), x: num('dbm-x'), guess: num('dbm-guess'), checked: true, fresh: !seen.has(`${num('dbm-load')},${num('dbm-x')}`) };
    seen.add(`${state.load},${state.x}`);
    const { left, right, tips } = supports(state.load, state.x);
    paint(tips);
    const close = Math.abs(state.guess - right) <= 0.5 + 1e-9;
    // The forces stay hidden until the guess is right, so that they have to be worked out and not read off.
    status.textContent = tips
      ? 'It tips. To hold it level, the left support would have to pull down, and it can only push.'
      : `It holds level, and the two supports ${Math.abs(left - right) <= 0.2 + 1e-9 ? 'push equally' : 'do not push equally'}. ${close
        ? `Your guess is right: left ${left.toFixed(2)} N, right ${right.toFixed(2)} N, total ${(left + right).toFixed(2)} N.`
        : `Your guess of ${state.guess} N for the right support is not within 0.5 N. The forces stay hidden until it is.`}`;
    status.className = `status ${tips ? 'bad' : close ? 'good' : ''}`;
    met(state).forEach(pass);
  });
}
