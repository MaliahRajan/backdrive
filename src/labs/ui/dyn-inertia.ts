import { html, slider } from '../dom';
import { pointInertia, timedAngle, timeToTurn } from '../logic/dyn-inertia';
import { met, tasks, type Swing } from '../goals/dyn-inertia';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('din-mass', 'Mass of the block (kg)', 0.1, 2, 0.1, 0.5)}${slider('din-r', 'Distance from the axis (cm)', 5, 30, 1, 20)}
    <button class="btn small dark" type="button" id="din-go">Swing</button>
    <div class="draw" id="din-view"></div><p class="status" role="status" id="din-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  let prev: { mass: number; r: number } | null = null;
  const paint = (angle: number | null) => {
    const mass = num('din-mass'), r = num('din-r');
    const x = 150 + r * 8, size = 14 + mass * 14;
    const a = angle === null ? 0 : ((angle % 360) * Math.PI) / 180;
    const mark = angle === null ? '' : `<line class="second dash" x1="150" y1="150" x2="${150 + 110 * Math.cos(a)}" y2="${150 - 110 * Math.sin(a)}"/>`;
    $('#din-view').innerHTML = `<svg viewBox="0 0 540 290" role="img" aria-label="Seen from above: a ${mass} kilogram block ${r} centimetres from the axis${angle === null ? '' : `; the timed program turns it ${angle.toFixed(0)} degrees`}">
      <line class="line" x1="150" y1="150" x2="${x}" y2="150"/><rect class="soft" x="${x - size / 2}" y="${150 - size / 2}" width="${size}" height="${size}" rx="3"/>
      <circle class="box" cx="150" cy="150" r="8"/>${mark}
      <text class="dim" x="8" y="20">seen from above</text><text class="dim" x="8" y="282">${angle === null ? '' : 'orange: where the timed program leaves the arm (whole turns not drawn)'}</text></svg>`;
  };
  paint(null);
  const status = $('#din-status');
  status.textContent = 'Set the block, then press Swing.';
  const pass = missions(el, 'dyn-inertia', tasks);
  for (const id of ['din-mass', 'din-r']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => {
    $(`#${id}-out`).textContent = String(num(id));
    paint(null);
    status.textContent = 'Load changed. Press Swing.';
  });
  $('#din-go').addEventListener('click', () => {
    const state: Swing = { mass: num('din-mass'), r: num('din-r'), prevMass: prev?.mass ?? null, prevR: prev?.r ?? null, ran: true };
    const J = pointInertia(state.mass, state.r), turned = timedAngle(J);
    paint(turned);
    status.textContent = `J = ${J.toFixed(4)} kg·m². Pushing all the way at 0.2 N·m, with no braking, a quarter turn takes ${timeToTurn(J).toFixed(3)} s.${prev ? ` The swing before took ${timeToTurn(pointInertia(prev.mass, prev.r)).toFixed(3)} s.` : ''} The program timed for 0.5 kg at 20 cm turns this load ${turned.toFixed(0)}°.`;
    prev = { mass: state.mass, r: state.r };
    met(state).forEach(pass);
  });
}
