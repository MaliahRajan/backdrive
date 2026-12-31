import { html, onSeg, seg, slider } from '../dom';
import { alphaFor, run, type Run } from '../logic/flt-comp';
import { encode, met, tasks } from '../goals/flt-comp';
import { chart } from '../flt-chart';
import { picture } from '../est-pictures';
import { at, scene } from '../scene';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('fltc-tau', 'Time constant τ (seconds)', 0.1, 10, 0.1, 0.5)}
    ${seg('fltc-bias', 'Gyro bias', [['1', 'Gyro bias 1°/s'], ['0', 'No bias']], '1')}
    ${seg('fltc-push', 'Push', [['on', 'Push from 10 to 13 s'], ['off', 'No push']], 'on')}
    <div class="row"><button class="btn small" type="button" id="fltc-go">Run the filter</button></div>
    <div class="draw" id="fltc-view"></div><p class="status" role="status" id="fltc-status"></p>`);
  let bias = 1, push = true;
  const show = scene(el, $('#fltc-view'));
  // The board seen from the side, nose to the right: solid is the truth, dashed blue the filter's angle.
  const board = (truth: number, angle: number | null, pushing: boolean) => {
    const line = (deg: number, cls: string) => {
      const x = 90 * Math.cos((deg * Math.PI) / 180), y = 90 * Math.sin((deg * Math.PI) / 180);
      return `<line class="${cls}" x1="${(160 - x).toFixed(1)}" y1="${(105 + y).toFixed(1)}" x2="${(160 + x).toFixed(1)}" y2="${(105 - y).toFixed(1)}"/>`;
    };
    return picture(`A board tipped ${truth.toFixed(0)} degrees${angle === null ? '' : `; the filter says ${angle.toFixed(0)} degrees`}${pushing ? '; it is speeding up' : ''}`, `
      <line class="axis" x1="30" x2="290" y1="105" y2="105"/>${line(truth, 'line')}${angle === null ? '' : line(angle, 'accent dash')}
      <circle class="box" cx="160" cy="105" r="10"/>
      ${pushing ? '<path class="second" d="M30 150h60m-12-8l12 8l-12 8"/><text class="t-second" x="100" y="154">speeding up</text>' : ''}
      <text class="dim" x="8" y="16">solid: the board</text><text class="t-accent" x="8" y="32">dashed: the filter</text>`);
  };
  const history: string[] = [];
  const tau = () => Number($<HTMLInputElement>('#fltc-tau').value);
  const clear = () => {
    $('#fltc-view').innerHTML = '';
    show(0.001, () => board(0, null, false));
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
    show(20, (t) => { const q = at(r.rows, t); return board(q.truth, q.angle, s.push && q.t > 10 && q.t <= 13); });
    const out = $('#fltc-status');
    out.textContent = `α = ${alphaFor(s.tau).toFixed(4)}. Worst error ${r.worst.toFixed(1)}°. Error at 20 s ${r.end.toFixed(1)}°.`;
    out.className = `status ${r.worst < 5 ? 'good' : 'bad'}`;
    history.push(encode(s));
    met({ history }).forEach(pass);
  });
}
