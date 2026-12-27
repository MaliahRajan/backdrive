import { html, slider } from '../dom';
import { geared } from '../logic/choosing-motor';

const W = 560, H = 240, L = 44, B = H - 34;
import { met, tasks } from '../goals/choosing-motor-bench';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('cm-mass', 'Mass at the end (kg)', 0.1, 2, 0.1, 0.5)}${slider('cm-len', 'Arm length (m)', 0.1, 0.5, 0.05, 0.2)}
    ${slider('cm-time', 'Time for the 90° lift (s)', 0.2, 2, 0.1, 0.8)}${slider('cm-n', 'Gear ratio', 1, 100, 1, 20)}
    <div class="draw" id="cm-plot"></div><p class="status" role="status" id="cm-status"></p>`);
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const paint = () => {
    const d = geared(value('cm-n'), value('cm-mass'), value('cm-len'), value('cm-time'));
    const xMax = Math.ceil(d.need.speed * 2), yMax = Math.ceil(d.need.peak * 2);
    const X = (v: number) => L + (v / xMax) * (W - L - 12);
    const Y = (v: number) => B - (Math.min(v, yMax) / yMax) * (B - 14);
    const line = Array.from({ length: 101 }, (_, i) => (i / 100) * Math.min(xMax, d.free))
      .map((w, i) => `${i ? 'L' : 'M'}${X(w).toFixed(1)} ${Y(d.peak * (1 - w / d.free)).toFixed(1)}`).join('');
    const ticks = [0, 0.5, 1];
    $('#cm-plot').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Torque against speed: the geared motor's limit line, its continuous torque, and the point the joint needs">
      ${ticks.map((t) => `<line class="axis" x1="${L}" x2="${W - 12}" y1="${Y(t * yMax)}" y2="${Y(t * yMax)}"/><text class="dim" x="${L - 6}" y="${Y(t * yMax) + 4}" text-anchor="end">${+(t * yMax).toFixed(1)}</text>`).join('')}
      ${ticks.map((t) => `<text class="dim" x="${X(t * xMax)}" y="${B + 16}" text-anchor="${t === 1 ? 'end' : 'middle'}">${+(t * xMax).toFixed(1)}</text>`).join('')}
      <text class="dim" x="${(L + W) / 2}" y="${H - 3}" text-anchor="middle">speed (rad/s); torque (N·m) upward</text>
      <path class="accent" d="${line}"/>
      <line class="second dash" x1="${L}" x2="${W - 12}" y1="${Y(d.cont)}" y2="${Y(d.cont)}"/>
      <circle class="fill-accent" cx="${X(d.need.speed)}" cy="${Y(d.need.peak)}" r="5.5"/></svg>`;
    const failed = Object.entries(d.ok).filter(([, ok]) => !ok).map(([k]) => k);
    const hot = d.temp >= 125;
    const out = $('#cm-status');
    out.textContent = `${failed.length ? `Fails: ${failed.join(', ')}.` : 'Passes continuous, peak and speed.'} Holding level: winding ${hot ? 'over 125' : `about ${Math.round(d.temp)}`} °C. Rotor inertia is ${d.rotorShare.toFixed(2)} times the load's.`;
    out.className = `status ${!failed.length && !hot ? 'good' : ''}`;
  };
  for (const id of ['cm-mass', 'cm-len', 'cm-time', 'cm-n']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'choosing-motor-bench', tasks);
  onAct(el, () => met({ mass: value('cm-mass'), length: value('cm-len'), time: value('cm-time'), n: value('cm-n') }).forEach(pass));
}
