import { html, onSeg, seg, slider } from '../dom';
import { RECORDED_STOP, play, readings, type Play, type Setup } from '../logic/ros-bag';
import { met, tasks } from '../goals/ros-s-bag';
import { missions } from '../missions';
import { cart, scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('rb-r', 'Topics recorded', [['distance', 'Recorded /distance'], ['cmd', 'Recorded /cmd_vel'], ['both', 'Recorded both']], 'distance')}
    ${seg('rb-l', 'Live sensor node during replay', [['0', 'Live sensor stopped'], ['1', 'Live sensor still running']], '0')}
    ${slider('rb-s', "New driver's stop distance (m)", 0.2, 0.8, 0.05, RECORDED_STOP)}
    <p class="row"><button type="button" class="btn small" id="rb-go">ros2 bag play</button></p>
    <div class="draw" id="rb-view"></div><p class="status" role="status" id="rb-status"></p>`);
  const s: Setup = { record: 'distance', live: false, stop: RECORDED_STOP };
  const pass = missions(el, 'ros-s-bag', tasks);
  const show = scene(el, $('#rb-view'));
  // The robot moves as it did when it was recorded, whatever the new driver says.
  const picture = (p: Play | null) => {
    const last = readings.length - 1;
    show(last / 10, (t) => {
      const i = Math.min(last, Math.round(t * 10)), d = readings[i]!;
      let says = 'recorded run';
      if (p) {
        // Two messages arrive per step when the live sensor is left running.
        const per = p.moving.length / readings.length;
        const now = per ? p.moving.slice(i * per, (i + 1) * per) : [];
        says = now.length ? `new driver: ${now.map((m) => (m ? 'drive' : 'stop')).join(', then ')}` : 'new driver hears no distance';
      }
      return cart(1 - d, 0, 1, 1, `${d.toFixed(2)} m. ${says}`);
    });
  };
  const clear = () => { $('#rb-view').innerHTML = ''; const o = $('#rb-status'); o.textContent = 'Press "ros2 bag play".'; o.className = 'status'; picture(null); };
  const go = () => {
    const p = play(s);
    const w = p.moving.length ? 500 / p.moving.length : 0;
    $('#rb-view').innerHTML = `<svg viewBox="0 0 540 70" role="img" aria-label="${p.got} messages reached the driver">
      ${p.moving.map((m, i) => `<rect class="${m ? 'soft' : 'box'}" x="${(20 + i * w).toFixed(1)}" y="10" width="${(w - 1).toFixed(1)}" height="26"/>`).join('')}
      <text class="dim" x="20" y="58">shaded: told to drive. plain: told to stop.</text></svg>`;
    const out = $('#rb-status');
    out.textContent = p.got === 0 ? 'No distance messages reached the driver, so it published no commands.'
      : `${p.got} readings received. ${p.stopAt === null ? 'It never stopped.' : `First stop at t = ${p.stopAt.toFixed(1)} s.`} Drive/stop changes: ${p.flips}.`;
    out.className = `status ${p.got === 0 || p.flips >= 4 ? 'bad' : ''}`;
    picture(p);
    met(s).forEach(pass);
  };
  onSeg($('#rb-r'), (v) => { s.record = v as Setup['record']; clear(); });
  onSeg($('#rb-l'), (v) => { s.live = v === '1'; clear(); });
  $<HTMLInputElement>('#rb-s').addEventListener('input', (e) => { s.stop = Number((e.target as HTMLInputElement).value); $('#rb-s-out').textContent = s.stop.toFixed(2); clear(); });
  $('#rb-go').addEventListener('click', go);
  clear();
}
