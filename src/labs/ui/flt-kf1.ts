import { html, onSeg, seg, slider } from '../dom';
import { run } from '../logic/flt-kf1';
import { encode, met, tasks, type Setting } from '../goals/flt-kf1';
import { chart } from '../flt-chart';
import { picture, sideBot } from '../est-pictures';
import { at, scene } from '../scene';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('fltk-q', 'Filter’s guess of motion error each step (standard deviation, cm)', 0.1, 5, 0.1, 0.5)}
    ${slider('fltk-r', 'Filter’s guess of sensor error (standard deviation, cm)', 1, 15, 1, 4)}
    ${seg('fltk-slip', 'Wheels', [['off', 'Wheels grip'], ['on', 'Wheels spin from 10 to 15 s']], 'off')}
    <div class="row"><button class="btn small" type="button" id="fltk-go">Run the filter</button></div>
    <div class="draw" id="fltk-view"></div><p class="status" role="status" id="fltk-status"></p>`);
  let slip = false;
  const show = scene(el, $('#fltk-view'));
  // The wall is on the right. 1 cm is 1 unit.
  const room = (truth: number, est: number | null, reading: number | null, spinning: boolean) => {
    const X = (cm: number) => 300 - cm;
    return picture(`A robot ${truth.toFixed(0)} centimetres from a wall${est === null ? '' : `; the filter says ${est.toFixed(0)}`}`, `
      <line class="axis" x1="6" x2="300" y1="140" y2="140"/><line class="line" x1="300" x2="300" y1="60" y2="140"/>
      ${sideBot(X(truth) - 22, 140)}${est === null ? '' : sideBot(X(est) - 22, 140, 'accent dash')}
      ${reading === null ? '' : `<line class="second" x1="${X(reading).toFixed(1)}" x2="${X(reading).toFixed(1)}" y1="90" y2="140"/>`}
      <text class="dim" x="8" y="16">solid: the robot</text><text class="t-accent" x="8" y="32">dashed: the estimate</text>
      <text class="t-second" x="8" y="48">orange line: the reading</text>${spinning ? '<text x="8" y="166">wheels spinning</text>' : ''}`);
  };
  const history: string[] = [];
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const clear = () => {
    $('#fltk-view').innerHTML = '';
    show(0.001, () => room(250, null, null, false));
    $('#fltk-status').textContent = 'Press “Run the filter”.';
    $('#fltk-status').className = 'status';
  };
  for (const id of ['fltk-q', 'fltk-r']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(num(id)); clear(); });
  onSeg($('#fltk-slip'), (v) => { slip = v === 'on'; clear(); });
  clear();
  const pass = missions(el, 'flt-kf1', tasks);
  $('#fltk-go').addEventListener('click', () => {
    const s: Setting = { procSd: num('fltk-q'), sensorSd: num('fltk-r'), slip };
    const r = run(s);
    $('#fltk-view').innerHTML = chart([
      { points: r.rows.map((q) => [q.t, q.z]), cls: 'second' },
      { points: r.rows.map((q) => [q.t, q.truth]), cls: 'line dash' },
      { points: r.rows.map((q) => [q.t, q.x]), cls: 'accent' },
    ], { x: [0, 20], y: [0, 260], xName: 'seconds', key: 'cm. Dashed: truth. Orange: readings. Blue: filter.', label: `Distance to the wall over 20 seconds; the filter's typical error is ${r.rms.toFixed(1)} centimetres` });
    show(20, (t) => { const q = at(r.rows, t); return room(q.truth, q.x, q.z, s.slip && q.t > 10 && q.t <= 15); });
    const out = $('#fltk-status');
    out.textContent = `Last gain K = ${r.k.toFixed(3)}. Typical error: filter ${r.rms.toFixed(2)} cm, raw readings ${r.raw.toFixed(2)} cm. Worst filter error ${r.worst.toFixed(1)} cm.`;
    out.className = `status ${r.rms < r.raw ? 'good' : 'bad'}`;
    history.push(encode(s));
    met({ history }).forEach(pass);
  });
}
