import { html, onSeg, seg, slider } from '../dom';
import { DT, touch, type Touch } from '../logic/arm-impedance';
import { met, tasks, type ImpedanceState } from '../goals/arm-impedance';
import { missions } from '../missions';
import { plot } from '../plot';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('armi-stiffness', 'Stiffness of the virtual spring (N/m)', 100, 4000, 50, 1000)}${slider('armi-ratio', 'Damping ratio', 0.1, 1.5, 0.1, 0.7)}
    ${slider('armi-depth', 'Target below the expected table top (mm)', 0, 30, 1, 10)}${slider('armi-speed', 'Approach speed (cm each second)', 1, 20, 1, 5)}
    ${seg('armi-rise', 'Real table height', [['-5', '5 mm low'], ['0', 'As expected'], ['5', '5 mm high']], '0')}
    ${seg('armi-delay', 'Delay in the control loop', [['0', 'No delay'], ['10', '10 ms delay']], '0')}
    <button class="btn dark" type="button" id="armi-go">Lower the finger</button>
    <div class="draw" id="armi-view"></div><p class="status" role="status" id="armi-status"></p>`);
  const state: ImpedanceState = { stiffness: 1000, ratio: 0.7, depth: 10, speed: 5, rise: 0, delay: 0, run: false, previous: null };
  const say = (text: string, cls = '') => { $('#armi-status').textContent = text; $('#armi-status').className = `status ${cls}`; };
  const show = scene(el, $('#armi-view'));
  /** The finger seen from the side. Heights in mm above where the table was expected to be. */
  const picture = (tip: number, target: number, force: number) => {
    const Y = (mm: number) => 100 - Math.max(-34, Math.min(40, mm)) * 2;
    const y = Y(tip), end = Y(target), table = Y(state.rise);
    const zigzag = Array.from({ length: 9 }, (_, i) => `L${i === 8 ? 196 : i % 2 ? 190 : 202} ${(y - 9 + ((end - y + 9) * (i + 1)) / 9).toFixed(1)}`).join('');
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A fingertip ${tip.toFixed(0)} mm above the expected table top, pulled by a spring towards a target at ${target.toFixed(0)} mm. Force on the table ${force.toFixed(1)} newtons">
      <rect class="soft" x="40" y="${table}" width="240" height="${178 - table}"/><line class="axis" x1="20" x2="300" y1="${Y(0)}" y2="${Y(0)}"/>
      <line class="line" x1="110" x2="110" y1="4" y2="${y - 18}" style="stroke-width:8"/><circle class="fill-accent" cx="110" cy="${y.toFixed(1)}" r="9" transform="translate(0 -9)"/>
      <path class="line" d="M110 ${(y - 9).toFixed(1)}L196 ${(y - 9).toFixed(1)}${zigzag}"/>
      <line class="second dash" x1="70" x2="250" y1="${end}" y2="${end}"/><text class="dim" x="254" y="${end + 4}">target</text>
      <text class="dim" x="44" y="174">table</text><text x="8" y="16">${force.toFixed(1)} N</text></svg>`;
  };
  const changed = () => { state.run = false; $('#armi-view').innerHTML = ''; show(0.001, () => picture(30, 30, 0)); say('Press Lower the finger.'); };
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
    show(2, (t) => {
      const i = Math.min(r.forces.length - 1, Math.round(t / DT));
      return picture(r.heights[i]! * 1000, Math.max(30 - speed * 10 * t, -depth), r.forces[i]!);
    });
    const points = r.forces.filter((_, i) => i % 40 === 0).map((f, i): [number, number] => [i * 0.004, f]);
    $('#armi-view').innerHTML = plot(points, { x: [0, 2], y: [0, top], label: `Force on the table over 2 seconds, highest ${r.peak.toFixed(1)} N` });
    say(`Force on the table in newtons. Highest ${r.peak.toFixed(1)} N, average at the end ${r.final.toFixed(1)} N. ${r.shaking ? 'Still shaking.' : 'Settled.'}`, r.shaking || r.peak > 15 ? 'bad' : 'good');
    met(state).forEach(pass);
  });
}
