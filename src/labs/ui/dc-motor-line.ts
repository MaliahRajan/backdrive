import { html, slider } from '../dom';
import { MOTOR, settledRise, steady } from '../logic/dc-motor';
import { scene, wheel } from '../scene';

const W = 560, H = 250, L = 48, R = 12, T = 22, B = H - 40;
const X = (mNm: number) => L + (mNm / 30) * (W - L - R);
const Y = (speed: number) => B - ((speed + 1500) / 2100) * (B - T);

function chart(volts: number, load: number) {
  const { speed } = steady(volts, load / 1000);
  const grid = [-1500, -1000, -500, 0, 500].map((v) => `<line class="${v ? 'axis' : 'line'}" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const ticks = [0, 10, 20, 30].map((v) => `<text class="dim" x="${X(v)}" y="${B + 16}" text-anchor="${v === 30 ? 'end' : 'middle'}">${v}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Speed against load torque at the chosen supply voltage, with the present operating point">
    ${grid}${ticks}
    <text class="dim" x="${L}" y="12">speed (rad/s)</text><text class="dim" x="${(L + W) / 2}" y="${H - 6}" text-anchor="middle">load torque (mN·m)</text>
    <path class="accent" d="M${X(0)} ${Y(steady(volts, 0).speed)}L${X(30)} ${Y(steady(volts, 0.03).speed)}"/>
    <circle class="fill-ink" cx="${X(load)}" cy="${Y(speed)}" r="5"/></svg>`;
}
import { met, tasks } from '../goals/dc-motor-line';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('dm-duty', 'PWM duty (%, sign is direction)', -100, 100, 5, 100)}${slider('dm-load', 'Load torque (mN·m)', 0, 30, 1, 5)}
    <div class="draw" id="dm-plot"></div><p class="status" role="status" id="dm-status"></p>`);
  const show = scene(el, $('#dm-plot'));
  const paint = () => {
    const duty = Number($<HTMLInputElement>('#dm-duty').value), load = Number($<HTMLInputElement>('#dm-load').value);
    const volts = (duty / 100) * MOTOR.SUPPLY;
    const { amps, speed } = steady(volts, load / 1000);
    const rise = settledRise(amps);
    $('#dm-plot').innerHTML = chart(volts, load);
    // Shown 100 times slower: at full speed the spokes would only blur.
    show(3, (t) => wheel((speed * t) / (200 * Math.PI), Math.abs(speed) < 0.5 ? 'shaft still' : '100 times slower than life'));
    const motion = Math.abs(speed) < 0.5 ? (duty === 0 ? 'Not turning' : 'Stalled') : speed > 0 ? `Turning forward at ${speed.toFixed(0)} rad/s` : `${volts < 0 ? 'Turning in reverse' : 'The load wins: turning backwards'} at ${(-speed).toFixed(0)} rad/s`;
    const temp = rise > MOTOR.LIMIT ? `Left like this it would pass the ${MOTOR.LIMIT} K heating limit.` : `The windings would level off ${rise.toFixed(0)} K above the room.`;
    const out = $('#dm-status');
    out.textContent = `${motion}. Current ${amps.toFixed(2)} A, heat ${(amps ** 2 * MOTOR.R).toFixed(1)} W. ${temp}`;
    out.className = `status ${rise > MOTOR.LIMIT ? 'bad' : 'good'}`;
  };
  for (const id of ['dm-duty', 'dm-load']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  paint();
  const pass = missions(el, 'dc-motor-line', tasks);
  const read = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  onAct(el, () => met({ duty: read('dm-duty'), load: read('dm-load') }).forEach(pass));
}
