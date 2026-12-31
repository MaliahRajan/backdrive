import { html, onSeg, seg, slider } from '../dom';
import { scene } from '../scene';
import { PERIOD, runLoop, TRIPS, type Loop } from '../logic/cpp-timing';
import { met, tasks } from '../goals/cpp-timing';
import { missions, onAct } from '../missions';
import { robot } from '../toolkit-robot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('cpl-method', 'How the loop waits', [['for', 'sleep for 20 ms'], ['until', 'sleep until the next deadline']], 'for')}
    ${slider('cpl-work', 'Work in each trip (ms)', 0, 30, 1, 0)}
    ${seg('cpl-slow', 'One slow trip', [['no', 'every trip the same'], ['yes', 'trip 11 takes 65 ms']], 'no')}
    <div class="draw" id="cpl-view"></div>
    <div class="seg" role="group" aria-label="Run the loop"><button type="button" id="cpl-go">Run 100 trips</button></div>
    <p class="status" role="status" id="cpl-status"></p>`);
  let method: Loop['method'] = 'for', slow = false, ran = false;
  const update = scene(el, $('#cpl-view'));
  /** Two robots that take one step for each trip: one on the wanted beat, one on the loop's real starts. */
  const race = (starts: number[] | null, total: number) => update(total / 1000, (t) => {
    const ms = t * 1000;
    const steps = (done: number) => 62 + done * 2.4;
    const wanted = Math.min(TRIPS, Math.ceil(ms / PERIOD));
    const real = starts ? starts.filter((s) => s < ms).length : 0;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="Wanted: ${wanted} trips. This loop: ${real} trips.">
      <line class="axis" x1="10" x2="310" y1="74" y2="74"/><line class="axis" x1="10" x2="310" y1="152" y2="152"/>
      ${robot(steps(wanted), 74)}${robot(steps(real), 152)}
      <text class="dim" x="10" y="20">wanted: ${wanted} of ${TRIPS} trips</text><text class="dim" x="10" y="98">your loop: ${starts ? `${real} of ${TRIPS} trips` : 'press Run'}</text></svg>`;
  });
  const read = (): Loop => ({ method, slow, work: Number($<HTMLInputElement>('#cpl-work').value) });
  const paint = () => {
    const s = read();
    const out = $('#cpl-status');
    if (!ran) {
      $('#cpl-view').innerHTML = `<svg viewBox="0 0 540 60" role="img" aria-label="No run yet"><text class="dim" x="270" y="34" text-anchor="middle">press Run to see when each trip starts</text></svg>`;
      out.textContent = 'Not run yet.';
      out.className = 'status';
      // Before a run, only the wanted beat moves.
      race(null, TRIPS * PERIOD);
      return;
    }
    const r = runLoop(s);
    race(r.starts, r.total);
    const X = (ms: number) => 20 + ms;
    // The first 25 trips' worth of time, at one unit per millisecond.
    const marks = (times: number[], y: number, cls: string) => times.filter((t) => t <= 500).map((t) => `<line class="${cls}" x1="${X(t)}" x2="${X(t)}" y1="${y}" y2="${y + 24}"/>`).join('');
    $('#cpl-view').innerHTML = `<svg viewBox="0 0 540 130" role="img" aria-label="Trip starts in the first half second. ${s.method === 'for' ? 'Sleeping for a period' : 'Sleeping until a deadline'}.">
      <text class="dim" x="20" y="14">wanted: one start every 20 ms</text>${marks(Array.from({ length: 26 }, (_, i) => i * PERIOD), 20, 'line')}
      <text class="dim" x="20" y="72">what happened</text>${marks(r.starts, 78, 'accent')}
      <text class="dim" x="20" y="122">0 ms</text><text class="dim" x="520" y="122" text-anchor="end">500 ms</text></svg>`;
    out.textContent = `100 trips took ${(r.total / 1000).toFixed(3)} s (wanted 2.000 s). Gaps between starts ran from ${r.shortest} to ${r.longest} ms.`;
    out.className = `status ${r.total === 2000 && r.shortest === PERIOD ? 'good' : 'bad'}`;
  };
  const edit = () => { ran = false; paint(); };
  $<HTMLInputElement>('#cpl-work').addEventListener('input', (e) => { $('#cpl-work-out').textContent = (e.target as HTMLInputElement).value; edit(); });
  onSeg($('#cpl-method'), (v) => { method = v as Loop['method']; edit(); });
  onSeg($('#cpl-slow'), (v) => { slow = v === 'yes'; edit(); });
  $('#cpl-go').addEventListener('click', () => { ran = true; paint(); });
  paint();
  const pass = missions(el, 'cpp-timing', tasks);
  onAct(el, () => met({ ...read(), ran }).forEach(pass));
}
