import { html, onSeg, seg, slider } from '../dom';
import { run } from '../logic/flt-kfn';
import { encode, met, tasks, type Setting } from '../goals/flt-kfn';
import { chart } from '../flt-chart';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('fltn-a', 'Unplanned acceleration the filter expects (standard deviation, cm/s²)', 0.5, 40, 0.5, 8)}
    ${seg('fltn-brake', 'The robot', [['off', 'Cruises for 20 s'], ['on', 'Stops dead at 10 s']], 'off')}
    <div class="row"><button class="btn small" type="button" id="fltn-go">Run the filter</button></div>
    <div class="draw" id="fltn-view"></div><p class="status" role="status" id="fltn-status"></p>`);
  let brake = false;
  const history: string[] = [];
  const a = () => Number($<HTMLInputElement>('#fltn-a').value);
  const clear = () => {
    $('#fltn-view').innerHTML = '';
    $('#fltn-status').textContent = 'Press “Run the filter”.';
    $('#fltn-status').className = 'status';
  };
  $<HTMLInputElement>('#fltn-a').addEventListener('input', () => { $('#fltn-a-out').textContent = String(a()); clear(); });
  onSeg($('#fltn-brake'), (v) => { brake = v === 'on'; clear(); });
  clear();
  const pass = missions(el, 'flt-kfn', tasks);
  $('#fltn-go').addEventListener('click', () => {
    const s: Setting = { accelSd: a(), brake };
    const r = run(s);
    $('#fltn-view').innerHTML = chart([
      { points: r.rows.map((q) => [q.t, q.raw]), cls: 'second' },
      { points: r.rows.map((q) => [q.t, q.speed]), cls: 'line dash' },
      { points: r.rows.map((q) => [q.t, q.v]), cls: 'accent' },
    ], { x: [0, 20], y: [-20, 40], xName: 'seconds', key: 'cm/s. Dashed: true speed. Orange: two readings. Blue: filter.', label: `Speed over 20 seconds; the filter's typical error after the first 5 seconds is ${r.rms.toFixed(1)} centimetres a second` });
    const out = $('#fltn-status');
    out.textContent = `Typical speed error after 5 s: filter ${r.rms.toFixed(2)} cm/s, two readings ${r.rawRms.toFixed(1)}. At 12 s the filter is out by ${Math.abs(r.at12).toFixed(1)} cm/s. Worst position error ${r.worst.toFixed(1)} cm.`;
    out.className = `status ${r.rms < 1.5 ? 'good' : ''}`;
    history.push(encode(s));
    met({ history }).forEach(pass);
  });
}
