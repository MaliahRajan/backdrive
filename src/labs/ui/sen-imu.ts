import { html, onSeg, seg, slider } from '../dom';
import { encode, estimate, type Measure } from '../logic/sen-imu';
import { met, tasks } from '../goals/sen-imu';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('seni-tilt', 'True tilt, nose up (degrees)', -30, 30, 1, 0)}${slider('seni-accel', 'Robot speeding up (m/s²)', 0, 4, 0.5, 0)}
    ${seg('seni-sensor', 'Sensor used', [['accel', 'Accelerometer'], ['gyro', 'Gyroscope']], 'accel')}
    ${slider('seni-seconds', 'Seconds since the gyro was last set right', 1, 60, 1, 1)}
    ${seg('seni-bias', 'Gyro bias', [['0.5', 'Bias 0.5°/s'], ['0', 'No bias (ideal)']], '0.5')}
    <div class="row"><button class="btn small" type="button" id="seni-go">Measure the tilt</button></div>
    <div class="draw" id="seni-view"></div><p class="status" role="status" id="seni-status"></p>`);
  let sensor: Measure['sensor'] = 'accel', bias = 0.5;
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const history: string[] = [];
  const read = (): Measure => ({ sensor, bias, tilt: num('seni-tilt'), accel: num('seni-accel'), seconds: num('seni-seconds') });
  const board = (angle: number, cls: string) => `<line class="${cls}" x1="160" y1="140" x2="${160 + 200 * Math.cos((angle * Math.PI) / 180)}" y2="${140 - 200 * Math.sin((angle * Math.PI) / 180)}"/>`;
  const draw = (value: number | null) => {
    const tilt = num('seni-tilt');
    // Angles beyond this would leave the drawing; the text below always gives the number.
    const shown = value === null ? null : Math.max(-35, Math.min(35, value));
    $('#seni-view').innerHTML = `<svg viewBox="0 0 560 280" role="img" aria-label="True tilt ${tilt} degrees${value === null ? '' : `, estimate ${value.toFixed(1)} degrees`}">
      <line class="axis" x1="40" x2="420" y1="140" y2="140"/>${board(tilt, 'line')}${shown === null ? '' : board(shown, 'accent dash')}
      <circle class="fill-ink" cx="160" cy="140" r="5"/>
      <text class="dim" x="40" y="262">solid: true tilt</text><text class="t-accent" x="200" y="262">dashed blue: estimate (drawn to 35° at most)</text></svg>`;
  };
  const clear = () => { draw(null); $('#seni-status').textContent = 'Press “Measure the tilt”.'; $('#seni-status').className = 'status'; };
  for (const id of ['seni-tilt', 'seni-accel', 'seni-seconds']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(num(id)); clear(); });
  onSeg($('#seni-sensor'), (v) => { sensor = v as Measure['sensor']; clear(); });
  onSeg($('#seni-bias'), (v) => { bias = Number(v); clear(); });
  clear();
  const pass = missions(el, 'sen-imu', tasks);
  $('#seni-go').addEventListener('click', () => {
    const s = read(), value = estimate(s), miss = Math.abs(value - s.tilt);
    draw(value);
    const out = $('#seni-status');
    out.textContent = `The ${s.sensor === 'accel' ? 'accelerometer' : 'gyro'} says ${value.toFixed(1)}°. The truth is ${s.tilt}°, so it is out by ${miss.toFixed(1)}°.`;
    out.className = `status ${miss < 1 ? 'good' : 'bad'}`;
    history.push(encode(s));
    met({ history }).forEach(pass);
  });
}
