import { html, onSeg, seg } from '../dom';
import { reach, CAMERA_AHEAD, TRUE, type Joins } from '../logic/who-joins';
import { met, tasks } from '../goals/who-joins';
import { missions } from '../missions';
import { scene } from '../scene';

const REACH = 0.35; // m, how far this arm can stretch

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('who-j-units', 'Units', [['0', 'Number used as it is'], ['1', 'mm turned into m']], '0')}
    ${seg('who-j-frame', 'Frame', [['0', 'Measured from camera'], ['1', 'Camera offset added']], '0')}
    ${seg('who-j-fresh', 'Age of reading', [['0', 'Use any reading'], ['1', 'Wait for a fresh one']], '0')}
    ${seg('who-j-still', 'Base', [['0', 'Base creeping'], ['1', 'Base still']], '0')}
    <div class="draw" id="who-j-view"></div>
    <p class="row"><button class="btn dark small" type="button" id="who-j-go">Run the job</button></p>
    <p class="status" role="status" id="who-j-status">Camera test: pass. Arm test: pass. Now press Run the job.</p>`);
  const s: Joins = { units: false, frame: false, fresh: false, still: false };
  const show = scene(el, $('#who-j-view'));
  /** Seen from the side: 500 px to the metre, the arm's base at x = 50. `part` runs from parked (0) to arrived (1). */
  const picture = (target: number, part: number) => {
    const X = (m: number) => 50 + m * 500;
    const far = target > REACH, gx = X(0.06) + (X(Math.min(target, REACH)) - X(0.06)) * part, gy = 60 + 62 * part;
    const note = part === 0 ? 'arm parked' : far ? `asked for ${target.toFixed(2)} m: out of reach` : `sent to ${target.toFixed(2)} m`;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="An arm, a camera 0.10 m ahead of it and a cup at ${TRUE} m. ${note}">
      <line class="axis" x1="6" x2="314" y1="140" y2="140"/><rect class="soft" x="28" y="112" width="44" height="28" rx="5"/>
      <rect class="box" x="${X(CAMERA_AHEAD) - 9}" y="122" width="18" height="18" rx="3"/><circle class="fill-ink" cx="${X(CAMERA_AHEAD) + 4}" cy="131" r="3"/>
      <rect class="box" x="${X(TRUE) - 11}" y="112" width="22" height="28" rx="3"/>
      <path class="accent" d="M50 112 L${((50 + gx) / 2).toFixed(1)} ${(gy / 2 + 6).toFixed(1)} L${gx.toFixed(1)} ${gy.toFixed(1)}" style="stroke-width:7"/>
      <circle class="fill-accent" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="8"/>
      <text class="dim" x="50" y="158" text-anchor="middle">arm, 0 m</text><text class="dim" x="${X(CAMERA_AHEAD)}" y="174" text-anchor="middle">camera, 0.10 m</text><text class="dim" x="${X(TRUE)}" y="158" text-anchor="middle">cup, ${TRUE.toFixed(2)} m</text>
      <text x="312" y="18" text-anchor="end">${note}</text></svg>`;
  };
  const park = () => show(0.001, () => picture(TRUE, 0));
  park();
  for (const key of ['units', 'frame', 'fresh', 'still'] as const) {
    onSeg($(`#who-j-${key}`), (v) => {
      s[key] = v === '1';
      park();
      $('#who-j-status').className = 'status';
      $('#who-j-status').textContent = 'Settings changed. Press Run the job.';
    });
  }
  const pass = missions(el, 'who-joins', tasks);
  $('#who-j-go').addEventListener('click', () => {
    const r = reach(s), out = $('#who-j-status');
    out.textContent = `The arm was sent to ${r.target.toFixed(2)} m. The cup is at ${TRUE} m. ${r.ok ? 'It picked up the cup.' : r.target > 1 ? 'That is far out of reach.' : 'It closed on air or knocked the cup.'}`;
    out.className = `status ${r.ok ? 'good' : 'bad'}`;
    show(1.5, (t) => picture(r.target, t / 1.5));
    met({ ...s, ran: true }).forEach(pass);
  });
}
