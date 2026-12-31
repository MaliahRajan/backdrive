import { html, onSeg, seg, slider } from '../dom';
import { expression, picked, READINGS, result, type How, type Pick, type Reduce } from '../logic/numpy-pick';
import { met, tasks } from '../goals/py-mask';
import { missions, onAct } from '../missions';
import { picture, wallBot } from '../toolkit-robot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('pym-how', 'Which readings', [['all', 'all'], ['slice', 'slice'], ['gt0', 'r &gt; 0'], ['lt30', 'r &lt; 30'], ['gt30', 'r &gt; 30']], 'all')}
    ${slider('pym-from', 'Slice from index', 0, 8, 1, 0)}${slider('pym-to', 'Slice up to, not including', 0, 8, 1, 8)}
    ${seg('pym-red', 'What to ask', [['min', 'min'], ['max', 'max'], ['mean', 'mean']], 'mean')}
    <div class="draw" id="pym-view"></div>
    <div class="seg"><button type="button" id="pym-run">Run</button></div>
    <p class="status" role="status" id="pym-status"></p>`);
  let how: How = 'all', reduce: Reduce = 'mean', ran = false;
  const show = picture($('#pym-view'));
  const read = (): Pick => ({ how, reduce, from: Number($<HTMLInputElement>('#pym-from').value), to: Number($<HTMLInputElement>('#pym-to').value) });
  const paint = () => {
    const s = read();
    const keep = picked(s);
    $('#pym-view').innerHTML = `<svg viewBox="0 0 540 90" role="img" aria-label="Selected readings: ${READINGS.filter((_, i) => keep[i]).join(', ') || 'none'}">
      ${READINGS.map((v, i) => `<rect class="${ran && keep[i] ? 'soft' : 'box'}" x="${8 + i * 66}" y="10" width="58" height="36" rx="6"/><text x="${37 + i * 66}" y="33" text-anchor="middle">${v}</text><text class="dim" x="${37 + i * 66}" y="62" text-anchor="middle">${i}</text>`).join('')}
      <text x="270" y="84" text-anchor="middle">${expression(s).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text></svg>`;
    const r = result(s);
    const out = $('#pym-status');
    // The robot is where its latest reading puts it; the dashed line is what your expression claims.
    show(wallBot(READINGS.at(-1)!, ran && r !== null ? 'dashed line: your result' : 'where the robot is now', ran && r !== null ? { gap: r, text: 'your result' } : undefined));
    out.textContent = !ran ? 'Press Run to apply the line under the readings.' : r === null ? 'Nothing is selected. NumPy would give an error or nan here.' : `The result is ${Number.isInteger(r) ? r : r.toFixed(2)}.`;
    const truest = s.reduce === 'min' && keep.every((k, i) => k === READINGS[i]! > 0);
    out.className = `status ${!ran ? '' : r === null || (s.reduce === 'min' && r === 0) ? 'bad' : truest ? 'good' : ''}`;
  };
  const stale = () => { ran = false; paint(); };
  for (const id of ['pym-from', 'pym-to']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; stale(); });
  onSeg($('#pym-how'), (v) => { how = v as How; stale(); });
  onSeg($('#pym-red'), (v) => { reduce = v as Reduce; stale(); });
  $('#pym-run').addEventListener('click', () => { ran = true; paint(); });
  paint();
  const pass = missions(el, 'py-mask', tasks);
  onAct(el, () => met({ ...read(), ran }).forEach(pass));
}
