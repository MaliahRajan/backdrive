import { html, onSeg, seg, slider } from '../dom';
import { body, corner } from '../logic/m3-draw';
import { qMatrix, turns, type Axis, type Turns } from '../logic/m3-maths';
import { met, tasks } from '../goals/m3-rot3d';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const axes: [string, string][] = [['x', 'About x'], ['y', 'About y'], ['z', 'About z']];
  const $ = html(el, `${seg('m3r-axis1', 'First turn axis', axes, 'x')}${slider('m3r-a1', 'First turn (°)', -180, 180, 30, 0)}
    ${seg('m3r-axis2', 'Second turn axis', axes, 'z')}${slider('m3r-a2', 'Second turn (°)', -180, 180, 30, 0)}
    ${seg('m3r-frame', 'Which axes', [['fixed', 'Table’s fixed axes'], ['own', 'Part’s own axes']], 'fixed')}
    <button class="btn small dark" type="button" id="m3r-go">Turn the part</button>
    <div class="draw" id="m3r-view"></div><p class="status" role="status" id="m3r-status"></p>`);
  let axis1: Axis = 'x', axis2: Axis = 'z', frame: Turns['frame'] = 'fixed';
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (): Turns => ({ axis1, a1: num('#m3r-a1'), axis2, a2: num('#m3r-a2'), frame });
  const paint = (s: Turns) => {
    const t = turns(s);
    $('#m3r-view').innerHTML = `<svg viewBox="0 0 560 300" role="img" aria-label="The part after the two turns, and after the same turns in the other order">
      ${body(qMatrix(t.q), 140, 125, 70)}${body(qMatrix(t.swapped), 420, 125, 70)}
      <text class="dim" x="140" y="250" text-anchor="middle">your order</text><text class="dim" x="420" y="250" text-anchor="middle">the other order</text>${corner(30, 278)}</svg>`;
    $('#m3r-status').textContent = `${s.axis1} by ${s.a1}°, then ${s.axis2} by ${s.a2}°. ${t.gap < 0.1 ? 'Both orders give the same pose.' : `The two orders end ${t.gap.toFixed(1)}° apart.`}`;
  };
  for (const id of ['m3r-a1', 'm3r-a2']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  onSeg($('#m3r-axis1'), (v) => { axis1 = v as Axis; });
  onSeg($('#m3r-axis2'), (v) => { axis2 = v as Axis; });
  onSeg($('#m3r-frame'), (v) => { frame = v as Turns['frame']; });
  paint(read());
  $('#m3r-status').textContent = 'Set two turns, then press the button.';
  const pass = missions(el, 'm3-rot3d', tasks);
  $('#m3r-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
