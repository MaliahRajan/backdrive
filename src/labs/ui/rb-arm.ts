import { html, slider } from '../dom';
import { ARM_LIMIT, armTorque, type Arm } from '../logic/basics';
import { met, tasks } from '../goals/rb-arm';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('rba-mass', 'Load (kg)', 0.1, 2, 0.05, 0.5)}${slider('rba-length', 'Arm length (m)', 0.05, 0.4, 0.01, 0.2)}
    ${slider('rba-angle', 'Arm angle above level (degrees)', 0, 90, 5, 0)}<div class="draw" id="rba-view"></div><p class="status" role="status" id="rba-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (): Arm => ({ mass: num('#rba-mass'), length: num('#rba-length'), angle: num('#rba-angle') });
  const paint = () => {
    const arm = read(), need = armTorque(arm), holds = need <= ARM_LIMIT;
    const a = ((holds ? arm.angle : -75) * Math.PI) / 180, r = arm.length * 600;
    const x = 80 + r * Math.cos(a), y = 130 - r * Math.sin(a) * 0.45;
    $('#rba-view').innerHTML = `<svg viewBox="0 0 360 250" role="img" aria-label="${holds ? 'The arm holds the load' : 'The arm drops the load'}">
      <rect class="box" x="50" y="90" width="30" height="100" rx="4"/><line class="accent" x1="80" y1="130" x2="${x}" y2="${y}"/>
      <circle class="box" cx="80" cy="130" r="9"/><circle class="soft" cx="${x}" cy="${y}" r="${8 + arm.mass * 8}"/></svg>`;
    const out = $('#rba-status');
    out.textContent = `Needs ${need.toFixed(2)} N·m of ${ARM_LIMIT} N·m. ${holds ? 'The motor holds it.' : 'Too much: the arm drops.'}`;
    out.className = `status ${holds ? 'good' : 'bad'}`;
  };
  for (const id of ['rba-mass', 'rba-length', 'rba-angle']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'rb-arm', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
