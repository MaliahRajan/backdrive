import { html, onSeg, seg, slider } from '../dom';
import { callText, run, type Body, type Call, type Style } from '../logic/python-call';
import { met, tasks } from '../goals/py-call';
import { missions, onAct } from '../missions';
import { picture, wallBot } from '../toolkit-robot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p>The question: is a gap of <b id="pyc-g">40</b> cm within a limit of <b id="pyc-l">30</b> cm?</p>
    ${slider('pyc-gap', 'gap (cm)', 10, 80, 5, 40)}${slider('pyc-limit', 'limit (cm)', 10, 60, 5, 30)}
    ${seg('pyc-style', 'How to call it', [['order', '(gap, limit)'], ['swapped', '(limit, gap)'], ['default', '(gap)'], ['named', 'by name']], 'order')}
    ${seg('pyc-body', 'Last line of the function', [['return', 'return'], ['print', 'print']], 'return')}
    <div class="draw" id="pyc-view"></div>
    <div class="seg"><button type="button" id="pyc-call">Call</button></div>
    <p class="status" role="status" id="pyc-status"></p>`);
  let style: Style = 'order', body: Body = 'return', called = false;
  const show = picture($('#pyc-view'));
  const read = (): Call => ({ gap: Number($<HTMLInputElement>('#pyc-gap').value), limit: Number($<HTMLInputElement>('#pyc-limit').value), style, body });
  const paint = () => {
    const s = read();
    const r = run(s);
    const last = s.body === 'return' ? 'return gap_cm &lt;= limit_cm' : 'print(gap_cm &lt;= limit_cm)';
    show(wallBot(s.gap, !called ? 'not called yet' : r.received === null ? 'the program gets None' : `the program is told ${r.received ? 'True: stop' : 'False: drive on'}`, { gap: s.limit, text: `limit ${s.limit}` }));
    $('#pyc-g').textContent = String(s.gap);
    $('#pyc-l').textContent = String(s.limit);
    $('#pyc-view').innerHTML = `<svg viewBox="0 0 540 150" role="img" aria-label="The function and the call ${callText(s.style, s.gap, s.limit)}">
      <text x="20" y="24" xml:space="preserve">def must_stop(gap_cm, limit_cm=30):</text><text x="52" y="46">${last}</text>
      <text x="20" y="84">result = ${callText(s.style, s.gap, s.limit)}</text>
      ${called ? `<rect class="soft" x="20" y="98" width="500" height="44" rx="8"/><text x="32" y="125">gap_cm = ${r.gapIn}, limit_cm = ${r.limitIn}, result = ${r.received === null ? 'None' : r.received ? 'True' : 'False'}</text>` : ''}</svg>`;
    const out = $('#pyc-status');
    out.textContent = !called ? 'Press Call to run the line.' : r.received === null ? `The screen shows ${r.answer ? 'True' : 'False'}, but the caller receives None.`
      : `The call returns ${r.received ? 'True' : 'False'}.`;
    out.className = `status ${!called ? '' : r.received === null || r.received !== (s.gap <= s.limit) ? 'bad' : 'good'}`;
  };
  const stale = () => { called = false; paint(); };
  for (const id of ['pyc-gap', 'pyc-limit']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; stale(); });
  onSeg($('#pyc-style'), (v) => { style = v as Style; stale(); });
  onSeg($('#pyc-body'), (v) => { body = v as Body; stale(); });
  $('#pyc-call').addEventListener('click', () => { called = true; paint(); });
  paint();
  const pass = missions(el, 'py-call', tasks);
  onAct(el, () => met({ ...read(), called }).forEach(pass));
}
