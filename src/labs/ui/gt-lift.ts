import { html, slider } from '../dom';
import { lift, output, reflected } from '../logic/gearing-torque';
import { plot } from '../plot';
import { at, joint, scene } from '../scene';
import { met, tasks } from '../goals/gt-lift';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('gt-n', 'Gear ratio', 30, 500, 5, 100)}${slider('gt-eta', 'Efficiency', 0.4, 1, 0.01, 0.73)}${slider('gt-j', 'Rotor inertia (millionths of kg·m²)', 0, 3, 0.1, 1)}
    <div class="draw" id="gt-plot"></div><p class="status" role="status" id="gt-status"></p>`);
  const show = scene(el, $('#gt-plot'));
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const paint = () => {
    const n = value('gt-n'), eta = value('gt-eta'), rotorJ = value('gt-j') * 1e-6;
    const { seconds, trace } = lift(n, eta, rotorJ);
    const { stall, free } = output(n, eta);
    const points = trace.filter((_, i) => i % 20 === 0 || i === trace.length - 1).filter(([t]) => t <= 1.5);
    $('#gt-plot').innerHTML = plot(points, { x: [0, 1.5], y: [-0.5, 1.5], target: 1, label: 'Arm angle in radians against time, lifting from level towards 1 radian' });
    const samples = trace.map(([t, angle]) => ({ t, angle }));
    show(1.5, (t) => joint(at(samples, t).angle, 1, 'dashed: 1 rad'));
    const out = $('#gt-status');
    const result = seconds === null ? 'It does not reach 1 rad.' : `Reaches 1 rad in ${seconds.toFixed(3)} s.`;
    out.textContent = `${result} Stall ${stall.toFixed(2)} N·m, free speed ${free.toFixed(1)} rad/s, rotor at the joint ${reflected(n, rotorJ).toFixed(4)} kg·m².`;
    out.className = `status ${seconds !== null && seconds < 0.4 ? 'good' : ''}`;
  };
  for (const id of ['gt-n', 'gt-eta', 'gt-j']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(value(id)); paint(); });
  paint();
  const pass = missions(el, 'gt-lift', tasks);
  onAct(el, () => met({ n: value('gt-n'), eta: value('gt-eta'), j: value('gt-j') }).forEach(pass));
}
