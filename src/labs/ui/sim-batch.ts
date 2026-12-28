import { html, onSeg, seg } from '../dom';
import { batchRate, batchTime, fits, type Device } from '../logic/sim-rl';
import { met, tasks } from '../goals/sim-batch';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('sbt-worlds', 'Number of worlds', ['1', '8', '64', '512', '4096', '16384'].map((w) => [w, w] as [string, string]), '1')}
    ${seg('sbt-device', 'Where the physics runs', [['cpu', 'CPU, 8 cores'], ['gpu', 'GPU, 8 GB']], 'cpu')}
    ${seg('sbt-copy', 'GPU results', [['stay', 'Stay on the GPU'], ['copy', 'Copied to the CPU each step']], 'stay')}
    <div class="row"><button class="btn small" type="button" id="sbt-run">Measure</button></div>
    <p class="status" role="status" id="sbt-status">Choose a setup and press Measure.</p>
    <table><caption>Your measurements on the pretend computer</caption><thead><tr><th>Worlds</th><th>Device</th><th>Microseconds per step</th><th>World-steps per second</th></tr></thead><tbody id="sbt-rows"></tbody></table>`);
  let worlds = 1, device: Device = 'cpu', copy = false;
  const log: string[] = [];
  const pass = missions(el, 'sim-batch', tasks);
  onSeg($('#sbt-worlds'), (v) => (worlds = Number(v)));
  onSeg($('#sbt-device'), (v) => (device = v as Device));
  onSeg($('#sbt-copy'), (v) => (copy = v === 'copy'));
  $('#sbt-run').addEventListener('click', () => {
    const copied = device === 'gpu' && copy;
    log.push(`${worlds}:${device}:${copied ? 'copy' : 'stay'}`);
    const name = device === 'cpu' ? 'CPU' : copied ? 'GPU, copying' : 'GPU';
    const ok = fits(worlds, device);
    const rate = Math.round(batchRate(worlds, device, copied)).toLocaleString('en-GB');
    const out = $('#sbt-status');
    out.textContent = ok ? `${name} with ${worlds} worlds: ${rate} world-steps per second.` : `Out of memory: ${worlds} worlds do not fit on the card. Nothing ran.`;
    out.className = `status ${ok ? '' : 'bad'}`;
    $('#sbt-rows').insertAdjacentHTML('afterbegin', `<tr><td>${worlds}</td><td>${name}</td><td>${ok ? batchTime(worlds, device, copied).toFixed(0) : 'did not fit'}</td><td>${ok ? rate : '0'}</td></tr>`);
    met({ log }).forEach(pass);
  });
}
