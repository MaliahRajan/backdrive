import { html, onSeg, seg, slider } from '../dom';
import { touch, type Touch } from '../logic/arm-impedance';
import { met, tasks, type ImpedanceState } from '../goals/arm-impedance';
import { missions } from '../missions';
import { plot } from '../plot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('armi-stiffness', 'Stiffness of the virtual spring (N/m)', 100, 4000, 50, 1000)}${slider('armi-ratio', 'Damping ratio', 0.1, 1.5, 0.1, 0.7)}
    ${slider('armi-depth', 'Target below the expected table top (mm)', 0, 30, 1, 10)}${slider('armi-speed', 'Approach speed (cm each second)', 1, 20, 1, 5)}
    ${seg('armi-rise', 'Real table height', [['-5', '5 mm low'], ['0', 'As expected'], ['5', '5 mm high']], '0')}
    ${seg('armi-delay', 'Delay in the control loop', [['0', 'No delay'], ['10', '10 ms delay']], '0')}
    <button class="btn dark" type="button" id="armi-go">Lower the finger</button>
    <div class="draw" id="armi-view"></div><p class="status" role="status" id="armi-status"></p>`);
  const state: ImpedanceState = { stiffness: 1000, ratio: 0.7, depth: 10, speed: 5, rise: 0, delay: 0, run: false, previous: null };
  const say = (text: string, cls = '') => { $('#armi-status').textContent = text; $('#armi-status').className = `status ${cls}`; };
  const changed = () => { state.run = false; $('#armi-view').innerHTML = ''; say('Press Lower the finger.'); };
  for (const key of ['stiffness', 'ratio', 'depth', 'speed'] as const) {
    $<HTMLInputElement>(`#armi-${key}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#armi-${key}-out`).textContent = String(state[key]);
      changed();
    });
  }
  onSeg($('#armi-rise'), (v) => { state.rise = Number(v); changed(); });
  onSeg($('#armi-delay'), (v) => { state.delay = Number(v); changed(); });
  changed();
  let last: Touch | null = null;
  const pass = missions(el, 'arm-impedance', tasks);
  $('#armi-go').addEventListener('click', () => {
    const { stiffness, ratio, depth, speed, rise, delay } = state;
    const now = { stiffness, ratio, depth, speed, rise, delay };
    const r = touch(now);
    state.run = true;
    state.previous = last;
    last = now;
    const top = Math.max(10, Math.ceil(r.peak / 10) * 10);
    const points = r.forces.filter((_, i) => i % 40 === 0).map((f, i): [number, number] => [i * 0.004, f]);
    $('#armi-view').innerHTML = plot(points, { x: [0, 2], y: [0, top], label: `Force on the table over 2 seconds, highest ${r.peak.toFixed(1)} N` });
    say(`Force on the table in newtons. Highest ${r.peak.toFixed(1)} N, average at the end ${r.final.toFixed(1)} N. ${r.shaking ? 'Still shaking.' : 'Settled.'}`, r.shaking || r.peak > 15 ? 'bad' : 'good');
    met(state).forEach(pass);
  });
}
