import { html, onSeg, seg } from '../dom';
import { reach, TRUE, type Joins } from '../logic/who-joins';
import { met, tasks } from '../goals/who-joins';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('who-j-units', 'Units', [['0', 'Number used as it is'], ['1', 'mm turned into m']], '0')}
    ${seg('who-j-frame', 'Frame', [['0', 'Measured from camera'], ['1', 'Camera offset added']], '0')}
    ${seg('who-j-fresh', 'Age of reading', [['0', 'Use any reading'], ['1', 'Wait for a fresh one']], '0')}
    ${seg('who-j-still', 'Base', [['0', 'Base creeping'], ['1', 'Base still']], '0')}
    <p class="row"><button class="btn dark small" type="button" id="who-j-run">Run the job</button></p>
    <p class="status" role="status" id="who-j-status">Camera test: pass. Arm test: pass. Now press Run the job.</p>`);
  const s: Joins = { units: false, frame: false, fresh: false, still: false };
  for (const key of ['units', 'frame', 'fresh', 'still'] as const) {
    onSeg($(`#who-j-${key}`), (v) => {
      s[key] = v === '1';
      $('#who-j-status').className = 'status';
      $('#who-j-status').textContent = 'Settings changed. Press Run the job.';
    });
  }
  const pass = missions(el, 'who-joins', tasks);
  $('#who-j-run').addEventListener('click', () => {
    const r = reach(s), out = $('#who-j-status');
    out.textContent = `The arm was sent to ${r.target.toFixed(2)} m. The cup is at ${TRUE} m. ${r.ok ? 'It picked up the cup.' : r.target > 1 ? 'That is far out of reach.' : 'It closed on air or knocked the cup.'}`;
    out.className = `status ${r.ok ? 'good' : 'bad'}`;
    met({ ...s, ran: true }).forEach(pass);
  });
}
