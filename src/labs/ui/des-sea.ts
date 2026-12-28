import { html, onSeg, seg, slider } from '../dom';
import { bounce, peakForce, torqueStep } from '../logic/elastic';
import { met, tasks, type State } from '../goals/des-sea';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('dse-drive', 'Joint', [['rigid', 'Rigid: gearbox bolted to the arm'], ['spring', 'Spring between them']], 'rigid')}
    ${slider('dse-spring', 'Spring stiffness (N·m/rad)', 5, 500, 5, 100)}${slider('dse-speed', 'Speed at the wall (m/s)', 0.1, 1, 0.1, 0.2)}
    <button type="button" id="dse-go">Swing into the wall</button>
    <div class="draw" id="dse-view"></div><p class="status" role="status" id="dse-status"></p>`);
  let drive: State['drive'] = 'rigid', ran = false;
  const num = (id: string) => Number($<HTMLInputElement>(`#dse-${id}`).value);
  const read = (): State => ({ drive, spring: num('spring'), speed: num('speed'), ran });
  const paint = () => {
    const s = read(), k = s.drive === 'rigid' ? null : s.spring;
    const force = ran ? peakForce(k, s.speed) : 0;
    const zig = Array.from({ length: 9 }, (_, i) => `${i ? 'L' : 'M'}${170 + i * 20} ${60 + (i === 0 || i === 8 ? 0 : i % 2 ? 14 : -14)}`).join('');
    $('#dse-view').innerHTML = `<svg viewBox="0 0 540 170" role="img" aria-label="A motor joined ${k === null ? 'rigidly' : 'through a spring'} to an arm near a wall">
      <rect class="box" x="90" y="32" width="80" height="56" rx="6"/><text x="130" y="65" text-anchor="middle">motor</text>
      ${k === null ? '<line class="line" x1="170" x2="330" y1="60" y2="60"/>' : `<path class="second" d="${zig}"/>`}
      <rect class="soft" x="330" y="38" width="50" height="44" rx="4"/><text class="dim" x="355" y="104" text-anchor="middle">arm</text>
      <line class="line" x1="420" x2="420" y1="20" y2="100"/>
      <rect class="soft" x="90" y="130" width="${Math.min(force * 2, 400)}" height="16"/><text class="dim" x="90" y="164">force on the wall${ran ? `: ${force.toFixed(0)} N` : ''}</text></svg>`;
    const out = $('#dse-status');
    const facts = k === null ? 'Rigid joint: no spring to measure torque from.' : `Bounce ${bounce(k).toFixed(1)} Hz, torque step ${torqueStep(k).toFixed(3)} N·m, sag under the level course joint ${((0.981 / k) * 180 / Math.PI).toFixed(1)}°.`;
    out.textContent = ran ? `Peak force ${force.toFixed(0)} N. ${facts}` : facts;
    out.className = `status ${!ran ? '' : force > 100 ? 'bad' : 'good'}`;
  };
  for (const id of ['spring', 'speed']) $<HTMLInputElement>(`#dse-${id}`).addEventListener('input', (e) => {
    $(`#dse-${id}-out`).textContent = (e.target as HTMLInputElement).value;
    ran = false;
    paint();
  });
  onSeg($('#dse-drive'), (v) => { drive = v as State['drive']; ran = false; paint(); });
  $('#dse-go').addEventListener('click', () => { ran = true; paint(); });
  paint();
  const pass = missions(el, 'des-sea', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
