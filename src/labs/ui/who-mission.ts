import { html, onSeg, seg, slider } from '../dom';
import { run, type Mission } from '../logic/who-mission';
import { met, tasks } from '../goals/who-mission';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('who-m-t', 'Detector threshold', 0.3, 0.9, 0.1, 0.5)}${slider('who-m-r', 'Retries after a bad grasp', 0, 3, 1, 0)}
    ${seg('who-m-c', 'Grasp check', [['none', 'No check'], ['any', 'Anything in jaws'], ['width', 'Jaw width matches']], 'any')}
    ${seg('who-m-m', 'Finding home', [['0', 'Count wheel turns'], ['1', 'Look for a marker']], '0')}
    <p class="row"><button class="btn dark small" type="button" id="who-m-run">Run 20 jobs</button></p>
    <div class="draw" id="who-m-view"></div>
    <p class="status" role="status" id="who-m-status">Choose the settings, then press the button.</p>`);
  let check: Mission['check'] = 'any', marker = false;
  const read = (): Mission => ({ threshold: Number($<HTMLInputElement>('#who-m-t').value), retries: Number($<HTMLInputElement>('#who-m-r').value), check, marker });
  const changed = () => {
    $('#who-m-view').innerHTML = '';
    $('#who-m-status').className = 'status';
    $('#who-m-status').textContent = 'Settings changed. Press the button to run them.';
  };
  for (const id of ['who-m-t', 'who-m-r']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; changed(); });
  onSeg($('#who-m-c'), (v) => { check = v as Mission['check']; changed(); });
  onSeg($('#who-m-m'), (v) => { marker = v === '1'; changed(); });
  const pass = missions(el, 'who-mission', tasks);
  $('#who-m-run').addEventListener('click', () => {
    const s = read(), r = run(s), out = $('#who-m-status');
    const cls = { done: 'soft', 'gave up': 'box', wrong: 'fill-ink' };
    $('#who-m-view').innerHTML = `<svg viewBox="0 0 540 60" role="img" aria-label="${r.count.done} done, ${r.count['gave up']} gave up, ${r.count.wrong} wrong">
      ${r.outcomes.map((o, i) => `<circle class="${cls[o]}" cx="${24 + i * 26}" cy="18" r="9"/>`).join('')}
      <circle class="soft" cx="70" cy="46" r="7"/><text class="dim" x="84" y="50">done</text><circle class="box" cx="190" cy="46" r="7"/><text class="dim" x="204" y="50">gave up</text><circle class="fill-ink" cx="330" cy="46" r="7"/><text class="dim" x="344" y="50">wrong</text></svg>`;
    out.textContent = `Done ${r.count.done}, gave up and said so ${r.count['gave up']}, wrong but reported done ${r.count.wrong}. Average ${r.seconds.toFixed(1)} s.`;
    out.className = `status ${r.count.wrong ? 'bad' : 'good'}`;
    met({ ...s, ran: true }).forEach(pass);
  });
}
