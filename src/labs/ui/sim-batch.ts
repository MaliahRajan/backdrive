import { html, onSeg, seg } from '../dom';
import { batchRate, batchTime, fits, type Device } from '../logic/sim-rl';
import { met, tasks } from '../goals/sim-batch';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('sbt-worlds', 'Number of worlds', ['1', '8', '64', '512', '4096', '16384'].map((w) => [w, w] as [string, string]), '1')}
    ${seg('sbt-device', 'Where the physics runs', [['cpu', 'CPU, 8 cores'], ['gpu', 'GPU, 8 GB']], 'cpu')}
    ${seg('sbt-copy', 'GPU results', [['stay', 'Stay on the GPU'], ['copy', 'Copied to the CPU each step']], 'stay')}
    <div class="row"><button class="btn small" type="button" id="sbt-run">Measure</button></div>
    <div class="draw" id="sbt-view"></div>
    <p class="status" role="status" id="sbt-status">Choose a setup and press Measure.</p>
    <table><caption>Your measurements on the pretend computer</caption><thead><tr><th>Worlds</th><th>Device</th><th>Microseconds per step</th><th>World-steps per second</th></tr></thead><tbody id="sbt-rows"></tbody></table>`);
  let worlds = 1, device: Device = 'cpu', copy = false;
  const log: string[] = [];
  const pass = missions(el, 'sim-batch', tasks);
  // Each small pendulum is one world. A filled bob is stepped at the same moment as the others that are filled.
  const paint = () => {
    const shown = Math.min(64, worlds), atOnce = device === 'cpu' ? 8 : shown, ok = fits(worlds, device);
    // Few worlds are drawn large, many are drawn small.
    const cols = shown === 1 ? 1 : shown <= 8 ? 4 : 16, rows = Math.ceil(shown / cols);
    const len = shown === 1 ? 90 : shown <= 8 ? 40 : 18, r = shown === 1 ? 16 : shown <= 8 ? 9 : 4;
    const swing = shown === 1 ? 1 : 0.55, top = shown === 1 ? 40 : shown <= 8 ? (rows === 1 ? 65 : 40) : 32;
    const bots = Array.from({ length: shown }, (_, i) => {
      const x = 12 + (296 / cols) * (i % cols + 0.5), y = top + Math.floor(i / cols) * (shown <= 8 ? 60 : 32), a = swing * (((i * 7) % 11 - 5) / 7 || 0.5);
      const bx = x + len * Math.sin(a), by = y + len * Math.cos(a);
      return `<line class="line" x1="${x}" y1="${y}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"/><circle class="${ok && i < atOnce ? 'fill-accent' : 'box'}" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${r}"/>`;
    }).join('');
    $('#sbt-view').innerHTML = `<svg viewBox="0 0 320 180" role="img" aria-label="${worlds} simulated pendulum worlds on the ${device === 'cpu' ? 'CPU' : 'GPU'}">
      <text class="dim" x="8" y="16" text-anchor="start">${worlds} world${worlds === 1 ? '' : 's'}${worlds > shown ? `, ${shown} drawn` : ''}</text>${bots}
      <text class="dim" x="8" y="174" text-anchor="start">${!ok ? 'too many for the card' : device === 'cpu' ? 'filled: the 8 being stepped now' : 'filled: stepped together'}</text></svg>`;
  };
  onSeg($('#sbt-worlds'), (v) => { worlds = Number(v); paint(); });
  onSeg($('#sbt-device'), (v) => { device = v as Device; paint(); });
  paint();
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
