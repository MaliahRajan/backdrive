import { html, slider } from '../dom';
import { angleFor } from '../logic/steppers-servos';
import { met, tasks } from '../goals/steppers-servos-pulse';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('ssp-us', 'Pulse width (µs)', 800, 2200, 10, 1500)}${slider('ssp-low', 'Your servo: pulse at 0° (µs)', 900, 1100, 10, 1000)}
    <div class="draw" id="ssp-draw"></div><p class="status" role="status" id="ssp-status"></p>`);
  const paint = () => {
    const us = Number($<HTMLInputElement>('#ssp-us').value), low = Number($<HTMLInputElement>('#ssp-low').value);
    const angle = angleFor(us, low);
    const shown = Math.max(0, Math.min(180, angle));
    const rad = (shown * Math.PI) / 180;
    const x = 280 - 80 * Math.cos(rad), y = 190 - 80 * Math.sin(rad);
    const edge = 40 + (us / 20000) * 480;
    $('#ssp-draw').innerHTML = `<svg viewBox="0 0 560 230" role="img" aria-label="One 20 millisecond frame with its pulse, and the horn angle">
      <path class="accent" d="M40 70L40 30L${edge} 30L${edge} 70L520 70"/>
      <text class="dim" x="40" y="90" text-anchor="start">0 ms</text><text class="dim" x="520" y="90" text-anchor="end">20 ms</text>
      <path class="line" d="M200 190L360 190"/><line class="second" x1="280" y1="190" x2="${x}" y2="${y}"/><circle class="box" cx="280" cy="190" r="8"/>
      <text class="dim" x="190" y="194" text-anchor="end">0°</text><text class="dim" x="370" y="194" text-anchor="start">180°</text></svg>`;
    const out = $('#ssp-status');
    const outside = angle < 0 || angle > 180;
    out.textContent = outside ? `This asks for ${angle.toFixed(0)}°, past the end of travel. A real servo may strain against its stop.` : `Horn at ${angle.toFixed(0)}°. Duty cycle ${((100 * us) / 20000).toFixed(1)}%.`;
    out.className = `status ${outside ? 'bad' : 'good'}`;
  };
  for (const id of ['ssp-us', 'ssp-low']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'steppers-servos-pulse', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ us: read('ssp-us'), low: read('ssp-low') }).forEach(pass));
}
