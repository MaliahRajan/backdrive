import { html, onSeg, seg, slider } from '../dom';
import { BOX, encode, HALF_BEAM, ping, type Ping } from '../logic/sen-range';
import { met, tasks } from '../goals/sen-range';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('senr-sensor', 'Sensor', [['sonar', 'Ultrasonic'], ['lidar', 'Lidar beam']], 'sonar')}
    ${slider('senr-d', 'Wall distance straight ahead (cm)', 40, 300, 5, 100)}${slider('senr-tilt', 'Wall turned away (degrees)', 0, 80, 5, 0)}
    ${seg('senr-box', 'Box to one side', [['off', 'No box'], ['on', 'Box at 60 cm']], 'off')}
    ${slider('senr-air', 'Real air temperature (°C)', -10, 40, 5, 20)}${slider('senr-assumed', 'Temperature the program assumes (°C)', -10, 40, 5, 20)}
    <div class="row"><button class="btn small" type="button" id="senr-go">Send a ping</button></div>
    <div class="draw" id="senr-view"></div><p class="status" role="status" id="senr-status"></p>`);
  let sensor: Ping['sensor'] = 'sonar', box = false;
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const read = (): Ping => ({ sensor, box, d: num('senr-d'), tilt: num('senr-tilt'), air: num('senr-air'), assumed: num('senr-assumed') });
  const draw = (value: number | null) => {
    const p = read(), k = 1.35, X = (cm: number) => 40 + cm * k, y = 150;
    const rad = (a: number) => (a * Math.PI) / 180;
    const half = p.sensor === 'sonar' ? HALF_BEAM : 0.4;
    const reach = p.d, spread = reach * Math.tan(rad(half)) * k;
    const lean = 70 * Math.sin(rad(p.tilt)), rise = 70 * Math.cos(rad(p.tilt));
    $('#senr-view').innerHTML = `<svg viewBox="0 0 560 300" role="img" aria-label="Sensor on the left, wall ${p.d} cm ahead, turned ${p.tilt} degrees${p.box ? ', with a box to one side' : ''}">
      <path class="${p.sensor === 'sonar' ? 'axis' : 'accent'}" d="M40 ${y} L${X(reach)} ${y - spread} L${X(reach)} ${y + spread} Z"/>
      <line class="line" x1="${X(p.d) - lean}" y1="${y + rise}" x2="${X(p.d) + lean}" y2="${y - rise}"/>
      ${p.box ? `<rect class="soft" x="${X(BOX.distance * Math.cos(rad(BOX.bearing)))}" y="${y - BOX.distance * Math.sin(rad(BOX.bearing)) * k - 9}" width="18" height="18" rx="2"/>` : ''}
      <rect class="box" x="14" y="${y - 16}" width="26" height="32" rx="4"/>
      ${value !== null && Number.isFinite(value) ? `<line class="second dash" x1="${X(value)}" x2="${X(value)}" y1="50" y2="250"/>` : ''}
      <text class="dim" x="20" y="290">orange dashed line: the reported distance</text></svg>`;
  };
  const clear = () => { draw(null); $('#senr-status').textContent = 'Press “Send a ping”.'; $('#senr-status').className = 'status'; };
  for (const id of ['senr-d', 'senr-tilt', 'senr-air', 'senr-assumed']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(num(id)); clear(); });
  onSeg($('#senr-sensor'), (v) => { sensor = v as Ping['sensor']; clear(); });
  onSeg($('#senr-box'), (v) => { box = v === 'on'; clear(); });
  clear();
  const history: string[] = [];
  const pass = missions(el, 'sen-range', tasks);
  $('#senr-go').addEventListener('click', () => {
    const p = read(), value = ping(p);
    history.push(encode(p));
    draw(value);
    const out = $('#senr-status');
    const good = Number.isFinite(value) && Math.abs(value - p.d) <= 0.5;
    out.textContent = Number.isFinite(value) ? `Reported ${value.toFixed(1)} cm. The wall is at ${p.d} cm.` : `No echo came back, so the reading is infinity. The wall is at ${p.d} cm.`;
    out.className = `status ${good ? 'good' : 'bad'}`;
    met({ history }).forEach(pass);
  });
}
