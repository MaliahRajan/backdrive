import { html, onSeg, seg, slider } from '../dom';
import { shift, type Policy } from '../logic/arm-recover';
import { met, tasks, type RecoverState } from '../goals/arm-recover';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('armr-check', 'Checks', [['none', 'No checks'], ['width', 'Width after closing'], ['both', 'Width and after lifting']], 'both')}
    ${seg('armr-recovery', 'When a check fails', [['stop', 'Stop and ask'], ['same', 'Retry the same way'], ['look', 'Look again, then retry']], 'stop')}
    ${slider('armr-limit', 'Retry limit', 0, 5, 1, 0)}
    <button class="btn dark" type="button" id="armr-go">Run 200 jobs</button>
    <div class="draw" id="armr-view"></div><p class="status" role="status" id="armr-status"></p>`);
  const state: RecoverState = { check: 'both', recovery: 'stop', limit: 0, run: false };
  const say = (text: string, cls = '') => { $('#armr-status').textContent = text; $('#armr-status').className = `status ${cls}`; };
  const show = scene(el, $('#armr-view'));
  type End = 'placed' | 'help' | 'falseDone';
  const LOOK: Record<End, string> = { placed: 'fill-accent', help: 'box', falseDone: 'fill-ink' };
  const SAY: Record<End, string> = { placed: 'box placed', help: 'stopped: needs a person', falseDone: 'says done, tray is empty' };
  const dot = (end: End, x: number, y: number) => `<rect class="${LOOK[end]}" x="${x}" y="${y}" width="5" height="5"/>`;
  /** An arm doing the jobs in `ends`: job number `job` is `part` of the way done. One square for each finished job. */
  const picture = (ends: End[], job: number, part: number, done: number) => {
    const end = ends[job];
    // The hand goes from the supply (x = 40) to the tray (x = 130), or stays at the supply to ask for help.
    const move = end && end !== 'help' ? Math.min(1, part * 1.4) : 0;
    const x = 40 + 90 * move, y = 134 - 50 * Math.sin(Math.PI * move);
    const bx = 62, by = 128, d = Math.min(88, Math.hypot(x - bx, y - by)), reach = Math.atan2(y - by, x - bx) + (x < bx ? 1 : -1) * Math.acos(d / 88); // elbow up
    const ex = bx + 44 * Math.cos(reach), ey = by + 44 * Math.sin(reach);
    const box = end === 'placed' ? [x, y + 16] : [40, 150];
    const grid = ends.slice(0, done).map((e, i) => dot(e, 172 + (i % 20) * 7, 36 + Math.floor(i / 20) * 7)).join('');
    return `<svg viewBox="0 0 320 180" role="img" aria-label="An arm moving boxes from a supply to a tray, and one square for each of ${done} finished jobs">
      <line class="axis" x1="8" x2="164" y1="164" y2="164"/><path class="line" d="M112 150v14h36v-14"/><rect class="soft" x="${bx - 10}" y="${by}" width="20" height="36"/>
      ${end === 'falseDone' ? '' : `<rect class="soft" x="${box[0]! - 9}" y="${box[1]!}" width="18" height="14"/>`}
      <path class="accent" d="M${bx} ${by}L${ex.toFixed(1)} ${ey.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}" style="stroke-width:6"/>
      <path class="line" d="M${(x - 11).toFixed(1)} ${(y + 24).toFixed(1)}V${(y + 8).toFixed(1)}H${(x + 11).toFixed(1)}V${(y + 24).toFixed(1)}M${x.toFixed(1)} ${(y + 8).toFixed(1)}V${y.toFixed(1)}"/>
      <text x="8" y="16">${end ? `job ${job + 1}: ${SAY[end]}` : 'waiting'}</text>
      ${grid}${(['placed', 'help', 'falseDone'] as const).map((e, i) => `${dot(e, 172, 116 + i * 16)}<text class="dim" x="182" y="${122 + i * 16}">${['placed', 'needs a person', 'false “done”'][i]}</text>`).join('')}</svg>`;
  };
  const changed = () => { state.run = false; $('#armr-view').innerHTML = ''; show(0.001, () => picture([], 0, 0, 0)); say('Press Run 200 jobs.'); };
  onSeg($('#armr-check'), (v) => { state.check = v as Policy['check']; changed(); });
  onSeg($('#armr-recovery'), (v) => { state.recovery = v as Policy['recovery']; changed(); });
  $<HTMLInputElement>('#armr-limit').addEventListener('input', (e) => {
    state.limit = Number((e.target as HTMLInputElement).value);
    $('#armr-limit-out').textContent = String(state.limit);
    changed();
  });
  changed();
  const pass = missions(el, 'arm-recover', tasks);
  $('#armr-go').addEventListener('click', () => {
    state.run = true;
    const c = shift(state);
    // Each job's ending, from the same model as the chart: how the counts change from n − 1 jobs to n.
    let before = shift(state, 0);
    const ends = Array.from({ length: 200 }, (_, i): End => {
      const after = shift(state, i + 1);
      const end = after.falseDone > before.falseDone ? 'falseDone' : after.help > before.help ? 'help' : 'placed';
      before = after;
      return end;
    });
    // The first five jobs take a second each, the other 195 rush past in five seconds.
    show(10, (t) => {
      if (t >= 10) return picture(ends, 199, 1, 200);
      if (t < 5) return picture(ends, Math.floor(t), t % 1, Math.floor(t));
      const job = 5 + Math.floor((t - 5) * 39);
      return picture(ends, job, 1, job + 1);
    });
    const bars: [string, number][] = [['placed', c.placed], ['needs a person', c.help], ['false “done”', c.falseDone]];
    $('#armr-view').innerHTML = `<svg viewBox="0 0 540 110" role="img" aria-label="${c.placed} placed, ${c.help} need a person, ${c.falseDone} falsely reported done">
      ${bars.map(([name, n], i) => `<text x="120" y="${28 + i * 32}" text-anchor="end">${name}</text><rect class="${i === 2 ? 'soft' : 'box'}" x="130" y="${14 + i * 32}" width="${n * 1.8}" height="20" rx="3"/><text class="dim" x="${138 + n * 1.8}" y="${29 + i * 32}">${n}</text>`).join('')}</svg>`;
    say(`200 jobs, ${c.attempts} grasps. Placed ${c.placed}, needing a person ${c.help}, falsely reported done ${c.falseDone}.`, c.falseDone ? 'bad' : 'good');
    met(state).forEach(pass);
  });
}
