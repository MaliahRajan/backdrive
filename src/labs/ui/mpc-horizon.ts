import { html, slider } from '../dom';
import { measures, planner, run } from '../logic/mpc';
import { plot } from '../plot';
import { at, joint, scene } from '../scene';
import { met, tasks } from '../goals/mpc-horizon';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('mpc-n', 'Horizon (steps of 20 ms)', 2, 40, 1, 25)}${slider('mpc-u', 'Torque limit (N·m)', 0.1, 0.5, 0.05, 0.2)}${slider('mpc-w', 'Speed limit (rad/s)', 1, 4, 0.25, 4)}
    <p class="status">Angle (rad)</p><div class="draw" id="mpc-angle"></div><p class="status">Speed (rad/s)</p><div class="draw" id="mpc-speed"></div><p class="status" role="status" id="mpc-status"></p>`);
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const show = scene(el, $('#mpc-angle').previousElementSibling!);
  const paint = () => {
    const N = value('mpc-n'), torque = value('mpc-u'), speed = value('mpc-w');
    const rows = run({ plan: planner({ N, torque, speed }), torque });
    $('#mpc-angle').innerHTML = plot(rows.map((r) => [r.t, r.angle]), { x: [0, 2], y: [0, 1.4], target: 1, label: 'Joint angle over two seconds' });
    $('#mpc-speed').innerHTML = plot(rows.map((r) => [r.t, r.speed]), { x: [0, 2], y: [-1, 5], target: speed, label: 'Joint speed over two seconds, with the speed limit dashed' });
    show(2, (t) => joint(at(rows, t).angle, 1, 'dashed: the target'));
    const m = measures(rows), lqr = measures(run({ torque }));
    const settled = (s?: number) => (s === undefined ? 'not settled after 2 s' : `settled in ${s.toFixed(2)} s`);
    const out = $('#mpc-status');
    out.textContent = `MPC: overshoot ${m.overshoot.toFixed(1)}%, top speed ${m.topSpeed.toFixed(2)} rad/s, ${settled(m.settle)}. Clipped LQR: overshoot ${lqr.overshoot.toFixed(1)}%, top speed ${lqr.topSpeed.toFixed(2)} rad/s, ${settled(lqr.settle)}.`;
    out.className = `status ${m.overshoot < 2 && m.settle !== undefined ? 'good' : ''}`;
  };
  for (const id of ['mpc-n', 'mpc-u', 'mpc-w']) {
    // Each change replans the whole run, so repaint once per frame at most.
    let waiting = false;
    $<HTMLInputElement>(`#${id}`).addEventListener('input', () => {
      $(`#${id}-out`).textContent = $<HTMLInputElement>(`#${id}`).value;
      if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; paint(); }); }
    });
  }
  paint();
  const pass = missions(el, 'mpc-horizon', tasks);
  // The picture's time slider also reports a change; watching is not an answer.
  el.addEventListener('change', (e) => {
    if (!(e.target as Element).closest('.scene')) met({ n: value('mpc-n'), torque: value('mpc-u'), speed: value('mpc-w') }).forEach(pass);
  });
}
