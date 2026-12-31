import { arm } from '../control-arm';
import { at, scene } from '../scene';
import { html, onSeg, seg, slider } from '../dom';
import { run, score, type Gains } from '../logic/eom-lyapunov';
import { met, tasks } from '../goals/eom-lyapunov';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('eol-kp', 'Kp (N·m per rad)', 1, 8, 1, 2)}${slider('eol-kd', 'Kd (N·m per rad/s)', -0.1, 0.6, 0.05, 0)}
    ${slider('eol-share', 'Gravity torque added (%)', 0, 100, 10, 100)}
    ${seg('eol-period', 'Loop period', [['1', '1 ms'], ['10', '10 ms'], ['50', '50 ms'], ['100', '100 ms'], ['200', '200 ms']], '1')}
    <button class="btn small dark" type="button" id="eol-go">Release from hanging</button>
    <div class="draw" id="eol-view"></div><p class="status" role="status" id="eol-status"></p>`);
  let period = 1;
  const num = (id: string) => Number($<HTMLInputElement>(`#eol-${id}`).value);
  const read = (): Gains => ({ kp: num('kp'), kd: num('kd'), period, share: num('share') });
  const paint = (released: boolean) => {
    const rows = released ? run(read()) : [];
    if (released) swing(rows);
    const X = (t: number) => 50 + t * 125;
    const top = rows.length ? rows[0]!.V * 1.5 : 1;
    const V = (v: number) => 120 - Math.min(v / top, 1) * 100;
    const A = (phi: number) => 260 - Math.min(Math.max((phi * 180) / Math.PI, 0), 180) * 0.6;
    const line = (ys: number[]) => (rows.length ? `<path class="accent" d="${rows.map((r, i) => `${i ? 'L' : 'M'}${X(r.t).toFixed(1)} ${ys[i]!.toFixed(1)}`).join('')}"/>` : '');
    $('#eol-view').innerHTML = `<svg viewBox="0 0 580 290" role="img" aria-label="Two plots against time: V above and the arm angle below, with the target angle dashed">
      <line class="line" x1="50" x2="550" y1="120" y2="120"/><line class="line" x1="50" x2="550" y1="260" y2="260"/>
      <line class="line dash" x1="50" x2="550" y1="206" y2="206"/><text class="dim" x="44" y="210" text-anchor="end">90°</text><text class="dim" x="44" y="264" text-anchor="end">0°</text><text class="dim" x="44" y="156" text-anchor="end">180°</text>
      <text class="dim" x="56" y="14">V (the scale fits its starting value)</text><text class="dim" x="56" y="144">angle from hanging; dashed: target</text>
      <text class="dim" x="50" y="280">0 s</text><text class="dim" x="540" y="280">4 s</text>
      ${line(rows.map((r) => V(r.V)))}${line(rows.map((r) => A(r.phi)))}</svg>`;
  };
  const status = $('#eol-status');
  const show = scene(el, $('#eol-view'));
  // Angles are from hanging; the arm's are from level.
  const swing = (rows: ReturnType<typeof run>) => show(4, (t) => arm((rows.length ? at(rows, t).phi : 0) - Math.PI / 2, 0, 'dashed: level'));
  const stale = () => { paint(false); status.textContent = 'Press Release from hanging.'; status.className = 'status'; };
  for (const id of ['kp', 'kd', 'share']) $<HTMLInputElement>(`#eol-${id}`).addEventListener('input', () => { $(`#eol-${id}-out`).textContent = String(num(id)); stale(); swing([]); });
  onSeg($('#eol-period'), (v) => { period = Number(v); stale(); swing([]); });
  stale();
  // Play before the first release shows the run for the starting settings.
  swing(run(read()));
  const pass = missions(el, 'eom-lyapunov', tasks);
  $('#eol-go').addEventListener('click', () => {
    const g = read(), r = score(run(g));
    paint(true);
    const end = r.miss === null ? 'The arm ran away.' : `After 4 s it is ${(Math.abs(r.miss) < 0.05 ? 0 : r.miss).toFixed(1)}° from the target.`;
    status.textContent = `V rose in ${r.rises} of the 10 ms steps. ${end}`;
    status.className = `status ${r.rises === 0 && r.miss !== null && Math.abs(r.miss) < 1 ? 'good' : 'bad'}`;
    met({ ...g, released: true }).forEach(pass);
  });
}
