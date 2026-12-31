import { html, onSeg, seg, slider } from '../dom';
import { run } from '../logic/flt-kfn';
import { encode, met, tasks, type Setting } from '../goals/flt-kfn';
import { chart } from '../flt-chart';
import { picture, sideBot } from '../est-pictures';
import { at, scene } from '../scene';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('fltn-a', 'Unplanned acceleration the filter expects (standard deviation, cm/s²)', 0.5, 40, 0.5, 8)}
    ${seg('fltn-brake', 'The robot', [['off', 'Cruises for 20 s'], ['on', 'Stops dead at 10 s']], 'off')}
    <div class="row"><button class="btn small" type="button" id="fltn-go">Run the filter</button></div>
    <div class="draw" id="fltn-view"></div><p class="status" role="status" id="fltn-status"></p>`);
  let brake = false;
  const show = scene(el, $('#fltn-view'));
  // The bars are speeds: 4 units for each cm/s, to the right of the zero mark.
  const track = (position: number, speed: number, est: number | null) => {
    const bar = (v: number, y: number, cls: string) => `<line class="${cls}" style="stroke-width:8" x1="124" x2="${(124 + v * 4).toFixed(1)}" y1="${y}" y2="${y}"/>`;
    return picture(`A robot ${position.toFixed(0)} centimetres along its track, moving at ${speed} centimetres a second${est === null ? '' : `; the filter says ${est.toFixed(0)}`}`, `
      <line class="axis" x1="6" x2="314" y1="160" y2="160"/>${sideBot(30 + position * 1.3, 160)}
      <line class="axis" x1="124" x2="124" y1="14" y2="70"/>${bar(speed, 26, 'line')}${est === null ? '' : bar(est, 54, 'accent')}
      <text class="dim" x="8" y="30">true speed</text><text class="t-accent" x="8" y="58">filter's speed</text>
      <text class="dim" x="314" y="88" text-anchor="end">${speed ? 'cruising' : 'stopped'}</text>`);
  };
  const history: string[] = [];
  const a = () => Number($<HTMLInputElement>('#fltn-a').value);
  const clear = () => {
    $('#fltn-view').innerHTML = '';
    show(0.001, () => track(0, 10, null));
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
    show(20, (t) => { const q = at(r.rows, t); return track(q.truth, q.speed, q.v); });
    const out = $('#fltn-status');
    out.textContent = `Typical speed error after 5 s: filter ${r.rms.toFixed(2)} cm/s, two readings ${r.rawRms.toFixed(1)}. At 12 s the filter is out by ${Math.abs(r.at12).toFixed(1)} cm/s. Worst position error ${r.worst.toFixed(1)} cm.`;
    out.className = `status ${r.rms < 1.5 ? 'good' : ''}`;
    history.push(encode(s));
    met({ history }).forEach(pass);
  });
}
