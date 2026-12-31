import { html, onSeg, seg, slider } from '../dom';
import { trace, type Loop, type Op } from '../logic/python-loop';
import { met, tasks } from '../goals/py-loop';
import { missions, onAct } from '../missions';
import { picture, wallBot } from '../toolkit-robot';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('pyl-start', 'Starting gap (cm)', 20, 100, 5, 100)}${slider('pyl-move', 'Distance moved each trip (cm)', 5, 25, 1, 15)}
    ${seg('pyl-op', 'Comparison in the while line', [['>', 'gap_cm &gt; 30'], ['>=', 'gap_cm &gt;= 30'], ['!=', 'gap_cm != 30']], '>')}
    <div class="draw" id="pyl-view"></div>
    <div class="seg" role="group" aria-label="Run the program"><button type="button" id="pyl-step">Step</button><button type="button" id="pyl-run">Run to end</button><button type="button" id="pyl-reset">Start again</button></div>
    <p class="status" role="status" id="pyl-status"></p>`);
  let op: Op = '>', at = 0;
  const show = picture($('#pyl-view'));
  const read = (): Loop => ({ start: Number($<HTMLInputElement>('#pyl-start').value), move: Number($<HTMLInputElement>('#pyl-move').value), op });
  const paint = () => {
    const s = read();
    const { steps, trips, runaway } = trace(s);
    const now = steps[at]!;
    show(wallBot(now.gap, now.gap <= 0 ? 'it has hit the wall' : now.line === 4 ? 'motors off' : 'still in the program'));
    const lines = [`gap_cm = ${s.start}`, `move_cm = ${s.move}`, `while gap_cm ${s.op} 30:`, '    gap_cm = gap_cm - move_cm', 'print("motors off")'];
    $('#pyl-view').innerHTML = `<svg viewBox="0 0 540 170" role="img" aria-label="Line ${now.line + 1} has just run. gap_cm is ${now.gap}.">
      <rect class="soft" x="8" y="${8 + now.line * 30}" width="330" height="26" rx="5"/>
      ${lines.map((t, i) => `<text class="dim" x="16" y="${26 + i * 30}">${i + 1}</text><text x="36" y="${26 + i * 30}" xml:space="preserve">${t.replace(/>/g, '&gt;')}</text>`).join('')}
      <rect class="box" x="370" y="40" width="160" height="80" rx="8"/><text class="dim" x="450" y="66" text-anchor="middle">gap_cm is now</text><text x="450" y="98" text-anchor="middle">${now.gap}</text></svg>`;
    const done = at === steps.length - 1;
    const out = $('#pyl-status');
    const count = `${trips} ${trips === 1 ? 'trip' : 'trips'}`;
    out.textContent = at === 0 ? 'Line 1 has run. Press Step.' : !done ? `Line ${now.line + 1} has just run. Press Step for the next one.`
      : runaway ? `Still looping after ${count}, so the lab gave up. The gap is ${now.gap} cm.` : `The program has ended after ${count}, with the gap at ${now.gap} cm. The screen shows: motors off.`;
    out.className = `status ${done ? (runaway || now.gap < 30 ? 'bad' : 'good') : ''}`;
  };
  const restart = () => { at = 0; paint(); };
  for (const id of ['pyl-start', 'pyl-move']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; restart(); });
  onSeg($('#pyl-op'), (v) => { op = v as Op; restart(); });
  $('#pyl-step').addEventListener('click', () => { at = Math.min(at + 1, trace(read()).steps.length - 1); paint(); });
  $('#pyl-run').addEventListener('click', () => { at = trace(read()).steps.length - 1; paint(); });
  $('#pyl-reset').addEventListener('click', restart);
  paint();
  const pass = missions(el, 'py-loop', tasks);
  onAct(el, () => met({ ...read(), finished: at === trace(read()).steps.length - 1 }).forEach(pass));
}
