import { html, onSeg, seg, slider } from '../dom';
import { body, corner } from '../logic/m3-draw';
import { code, decode, qMatrix, qPose, type Axis, type Pose, type Q } from '../logic/m3-maths';
import { met, tasks, type Compared } from '../goals/m3-quat';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('m3q-mode', 'Describe the turn by', [['rpy', 'Roll, pitch, yaw'], ['axis', 'Axis and angle']], 'rpy')}
    <div id="m3q-rpy">${slider('m3q-roll', 'Roll, about x (°)', -180, 180, 15, 0)}${slider('m3q-pitch', 'Pitch, about y (°)', -90, 90, 15, 0)}${slider('m3q-yaw', 'Yaw, about z (°)', -180, 180, 15, 0)}</div>
    <div id="m3q-ax" hidden>${seg('m3q-axis', 'Axis', [['x', 'x'], ['y', 'y'], ['z', 'z'], ['d', '(1, 1, 1)']], 'z')}${slider('m3q-angle', 'Angle (°)', -360, 360, 30, 0)}</div>
    <button class="btn small dark" type="button" id="m3q-go">Turn the part</button>
    <div class="draw" id="m3q-view"></div><p class="status" role="status" id="m3q-status"></p>`);
  let mode: Pose['mode'] = 'rpy', axis: Axis = 'z', prev = '';
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (): Compared => ({ mode, axis, prev, roll: num('#m3q-roll'), pitch: num('#m3q-pitch'), yaw: num('#m3q-yaw'), angle: num('#m3q-angle') });
  const show = (q: Q) => `(${q.map((v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3)).join(', ')})`;
  const paint = (s: Compared) => {
    const before = decode(s.prev), q = qPose(s);
    $('#m3q-view').innerHTML = `<svg viewBox="0 0 560 300" role="img" aria-label="The part as turned now, and as turned the time before">
      ${body(qMatrix(q), 140, 125, 70)}${before ? body(qMatrix(qPose(before)), 420, 125, 70) : ''}
      <text class="dim" x="140" y="250" text-anchor="middle">this time</text><text class="dim" x="420" y="250" text-anchor="middle">${before ? 'the time before' : 'nothing to compare yet'}</text>${corner(30, 278)}</svg>`;
    $('#m3q-status').textContent = `w, x, y, z = ${show(q)}.${before ? ` The time before: ${show(qPose(before))}.` : ''}`;
  };
  for (const id of ['m3q-roll', 'm3q-pitch', 'm3q-yaw', 'm3q-angle']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  onSeg($('#m3q-mode'), (v) => { mode = v as Pose['mode']; $('#m3q-rpy').hidden = mode !== 'rpy'; $('#m3q-ax').hidden = mode !== 'axis'; });
  onSeg($('#m3q-axis'), (v) => { axis = v as Axis; });
  paint(read());
  $('#m3q-status').textContent = 'Set a turn, then press the button.';
  const pass = missions(el, 'm3-quat', tasks);
  $('#m3q-go').addEventListener('click', () => { const s = read(); paint(s); met(s).forEach(pass); prev = code(s); });
}
