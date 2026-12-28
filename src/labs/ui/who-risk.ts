import { html } from '../dom';
import { assess, hazards, LIMIT } from '../logic/who-risk';
import { met, tasks, type Choice } from '../goals/who-risk';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${hazards.map((h, i) => `<p class="row"><label for="who-r-${i}">${h.name} (${h.severity} × ${h.likelihood})</label>
      <select id="who-r-${i}">${Object.entries(h.measures).map(([k, x]) => `<option value="${k}">${x.label}</option>`).join('')}</select>
      <span class="readout" id="who-r-s${i}">score not assessed</span></p>`).join('')}
    <p class="row"><button class="btn dark small" type="button" id="who-r-go">Assess</button></p>
    <p class="status" role="status" id="who-r-status">Choose one measure for each hazard, then press Assess. The limit here is ${LIMIT}.</p>`);
  const pass = missions(el, 'who-risk', tasks);
  const chosen = () => hazards.map((_, i) => $<HTMLSelectElement>(`#who-r-${i}`).value);
  hazards.forEach((_, i) => $(`#who-r-${i}`).addEventListener('change', () => {
    $(`#who-r-s${i}`).textContent = 'changed, press Assess';
  }));
  $('#who-r-go').addEventListener('click', () => {
    const c = chosen(), r = assess(c), out = $('#who-r-status');
    r.scores.forEach((s, i) => { $(`#who-r-s${i}`).textContent = `score ${s}${s > LIMIT ? ', too high' : ''}`; });
    out.textContent = `${r.high} of ${hazards.length} hazards are above ${LIMIT}.${r.lost ? ' But at least one measure takes away something the job needs.' : ''}`;
    out.className = `status ${r.high || r.lost ? 'bad' : 'good'}`;
    const [h0, h1, h2, h3, h4, h5] = c as [string, string, string, string, string, string];
    met({ h0, h1, h2, h3, h4, h5, assessed: true } satisfies Choice).forEach(pass);
  });
}
