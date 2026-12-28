import { html, onSeg, seg, slider } from '../dom';
import { alphaFor, run, type Run } from '../logic/flt-comp';
import { encode, met, tasks } from '../goals/flt-comp';
import { chart } from '../flt-chart';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('fltc-tau', 'Time constant τ (seconds)', 0.1, 10, 0.1, 0.5)}
    ${seg('fltc-bias', 'Gyro bias', [['1', 'Gyro bias 1°/s'], ['0', 'No bias']], '1')}
    ${seg('fltc-push', 'Push', [['on', 'Push from 10 to 13 s'], ['off', 'No push']], 'on')}
    <div class="row"><button class="btn small" type="button" id="fltc-go">Run the filter</button></div>
    <div class="draw" id="fltc-view"></div><p class="status" role="status" id="fltc-status"></p>`);
  let bias = 1, push = true;
  const history: string[] = [];
  const tau = () => Number($<HTMLInputElement>('#fltc-tau').value);
  const clear = () => {
    $('#fltc-view').innerHTML = '';
    $('#fltc-status').textContent = `α = ${alphaFor(tau()).toFixed(4)}. Press “Run the filter”.`;
    $('#fltc-status').className = 'status';
  };
  $<HTMLInputElement>('#fltc-tau').addEventListener('input', () => { $('#fltc-tau-out').textContent = String(tau()); clear(); });
  onSeg($('#fltc-bias'), (v) => { bias = Number(v); clear(); });
  onSeg($('#fltc-push'), (v) => { push = v === 'on'; clear(); });
  clear();
  const pass = missions(el, 'flt-comp', tasks);
  $('#fltc-go').addEventListener('click', () => {
    const s: Run = { tau: tau(), bias, push };
    const r = run(s);
    const every = r.rows.filter((_, i) => i % 5 === 4);
    $('#fltc-view').innerHTML = chart([
      { points: every.map((q) => [q.t, q.acc]), cls: 'second' },
      { points: every.map((q) => [q.t, q.truth]), cls: 'line dash' },
      { points: every.map((q) => [q.t, q.angle]), cls: 'accent' },
    ], { x: [0, 20], y: [-10, 50], xName: 'seconds', key: 'degrees. Dashed: truth. Orange: accelerometer. Blue: filter.', label: `Filter output over 20 seconds, ending ${r.end.toFixed(1)} degrees from the truth` });
    const out = $('#fltc-status');
    out.textContent = `α = ${alphaFor(s.tau).toFixed(4)}. Worst error ${r.worst.toFixed(1)}°. Error at 20 s ${r.end.toFixed(1)}°.`;
    out.className = `status ${r.worst < 5 ? 'good' : 'bad'}`;
    history.push(encode(s));
    met({ history }).forEach(pass);
  });
}
