import { html, slider } from '../dom';
import { creep, fit, letGo } from '../logic/eom-gravity';
import { met, readingsOf, tasks } from '../goals/eom-gravity';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('eog-deg', 'Angle to test (° from level)', -60, 60, 15, 0)}
    <button class="btn small dark" type="button" id="eog-up">Creep upwards</button>
    <button class="btn small dark" type="button" id="eog-down">Creep downwards</button>
    <button class="btn small" type="button" id="eog-clear">Clear readings</button>
    ${slider('eog-share', 'Compensation sent (% of the fitted value)', 50, 150, 5, 100)}
    ${slider('eog-grams', 'Payload added afterwards (g)', 0, 150, 10, 0)}
    <button class="btn small dark" type="button" id="eog-go">Let go at level</button>
    <div class="draw" id="eog-view"></div><p class="status" role="status" id="eog-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#eog-${id}`).value);
  let taken: string[] = [];
  const paint = (angle: number | null) => {
    const readings = readingsOf(taken), g = fit(readings);
    const X = (d: number) => 180 + d * 2, Y = (t: number) => 200 - t * 140;
    const curve = g === null ? '' : `<path class="accent" d="${Array.from({ length: 27 }, (_, i) => -65 + i * 5).map((d, i) => `${i ? 'L' : 'M'}${X(d)} ${Y(g * Math.cos((d * Math.PI) / 180)).toFixed(1)}`).join('')}"/>`;
    const a = ((angle ?? 0) * Math.PI) / 180;
    $('#eog-view').innerHTML = `<svg viewBox="0 0 580 240" role="img" aria-label="${readings.length} creep readings plotted against angle${angle === null ? '' : `; after letting go the arm is at ${angle.toFixed(0)} degrees`}">
      <line class="line" x1="45" y1="200" x2="315" y2="200"/><line class="line" x1="45" y1="30" x2="45" y2="200"/>
      ${[0.5, 1].map((t) => `<line class="axis" x1="45" x2="315" y1="${Y(t)}" y2="${Y(t)}"/><text class="dim" x="39" y="${Y(t) + 4}" text-anchor="end">${t}</text>`).join('')}
      <text class="dim" x="50" y="20">torque (N·m)</text><text class="dim" x="60" y="218">-60°</text><text class="dim" x="172" y="218">0°</text><text class="dim" x="288" y="218">60°</text>
      ${curve}${readings.map((r) => (r.direction > 0 ? `<circle class="fill-ink" cx="${X(r.deg)}" cy="${Y(r.torque)}" r="4"/>` : `<circle class="box" cx="${X(r.deg)}" cy="${Y(r.torque)}" r="4"/>`)).join('')}
      <line class="line" x1="430" y1="110" x2="${430 + 100 * Math.cos(a)}" y2="${110 - 100 * Math.sin(a)}"/><circle class="box" cx="430" cy="110" r="8"/><circle class="fill-accent" cx="${430 + 100 * Math.cos(a)}" cy="${110 - 100 * Math.sin(a)}" r="10"/>
      <text class="dim" x="330" y="232">dot: upwards, ring: downwards</text></svg>`;
  };
  const status = $('#eog-status');
  const say = (text: string) => { status.textContent = text; status.className = 'status'; };
  const summary = () => {
    const g = fit(readingsOf(taken));
    return g === null ? 'No readings yet.' : `${taken.length} readings. Fitted holding torque when level: ${g.toFixed(3)} N·m.`;
  };
  paint(null);
  say(summary());
  const pass = missions(el, 'eom-gravity', tasks);
  const take = (dir: 1 | -1) => {
    const deg = num('deg'), key = `${deg}:${dir}`;
    if (!taken.includes(key)) taken.push(key);
    paint(null);
    say(`At ${deg}° the arm started to creep at ${creep(deg, dir).torque.toFixed(3)} N·m. ${summary()}`);
  };
  $('#eog-up').addEventListener('click', () => take(1));
  $('#eog-down').addEventListener('click', () => take(-1));
  $('#eog-clear').addEventListener('click', () => { taken = []; paint(null); say(summary()); });
  for (const id of ['deg', 'share', 'grams']) $<HTMLInputElement>(`#eog-${id}`).addEventListener('input', () => { $(`#eog-${id}-out`).textContent = String(num(id)); });
  $('#eog-go').addEventListener('click', () => {
    const g = fit(readingsOf(taken));
    if (g === null) return say('Take at least one reading before letting go.');
    const s = { taken: [...taken], share: num('share'), grams: num('grams'), released: true };
    const angle = letGo((s.share / 100) * g, s.grams);
    paint(angle);
    say(`One second after letting go the arm is at ${(Math.abs(angle) < 0.05 ? 0 : angle).toFixed(1)}°. ${summary()}`);
    status.className = `status ${Math.abs(angle) <= 1 ? 'good' : 'bad'}`;
    met(s).forEach(pass);
  });
}
