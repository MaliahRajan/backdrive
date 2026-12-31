import { html, onSeg, seg, slider } from '../dom';
import { HORIZON, load, NAMES, schedule } from '../logic/realtime';
import { met, tasks, type State } from '../goals/fw-schedule';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  const state: State = { mode: 'finish', motor: 2, sensor: 3, log: 5, guess: 'none', ran: false };
  const $ = html(el, `${slider('fws-motor', 'Motor job: ms of work, every 10 ms', 1, 8, 1, 2)}${slider('fws-sensor', 'Sensor job: ms of work, every 20 ms', 1, 12, 1, 3)}${slider('fws-log', 'Log job: ms of work, every 100 ms', 1, 60, 1, 5)}
    ${seg('fws-mode', 'How jobs share the processor', [['finish', 'Each job runs to the end'], ['priority', 'Urgent jobs interrupt']], 'finish')}
    <p class="label">My guess: which job will miss?</p>
    ${seg('fws-guess', 'My guess', [['none', 'None'], ['motor', 'Motor'], ['sensor', 'Sensor'], ['log', 'Log']], 'none')}
    <div class="seg"><button type="button" id="fws-run">Run 200 ms</button></div>
    <div class="draw" id="fws-view"></div><p class="status" role="status" id="fws-status"></p>`);
  const pass = missions(el, 'fw-schedule', tasks);
  const show = scene(el, $('#fws-view'));
  // 200 ms of the model played over 4 s. The wheel steps each time a motor job is finished.
  // Before Run it shows only the jobs falling due, so it gives no answer away.
  const drawing = (turns: number, note: string, late = false) => {
    const a = turns * Math.PI * 2;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="The motor's wheel. ${note}">
      <circle class="box" cx="160" cy="80" r="62"/><line class="accent" x1="160" y1="80" x2="${(160 + 56 * Math.cos(a)).toFixed(1)}" y2="${(80 + 56 * Math.sin(a)).toFixed(1)}"/><circle class="soft" cx="160" cy="80" r="10"/>
      <text x="160" y="170" text-anchor="middle">${note}</text>${late ? '<text class="t-accent" x="232" y="24">LATE</text>' : ''}</svg>`;
  };
  const picture = () => {
    const line = state.ran ? schedule(state).line : null;
    show(4, (t) => {
      const ms = Math.min(HORIZON, Math.round(t * 50)), due = Math.floor(ms / 10);
      if (!line) return drawing(due / 24, `${ms} ms: ${due} motor jobs due`);
      const done = Math.floor(line.slice(0, ms).filter((task) => task === 0).length / state.motor);
      return drawing(done / 24, `${ms} ms: ${done} of ${due} motor jobs done`, done < due);
    });
  };
  const reset = () => {
    state.ran = false;
    $('#fws-view').innerHTML = '';
    const out = $('#fws-status');
    out.textContent = `The jobs ask for ${load(state)}% of the processor. Press Run.`;
    out.className = 'status';
    picture();
  };
  for (const key of ['motor', 'sensor', 'log'] as const) $<HTMLInputElement>(`#fws-${key}`).addEventListener('input', (e) => {
    state[key] = Number((e.target as HTMLInputElement).value);
    $(`#fws-${key}-out`).textContent = String(state[key]);
    reset();
  });
  onSeg($('#fws-mode'), (v) => { state.mode = v as State['mode']; reset(); });
  onSeg($('#fws-guess'), (v) => { state.guess = v as State['guess']; reset(); });
  $('#fws-run').addEventListener('click', () => {
    state.ran = true;
    const { line, missed } = schedule(state);
    const X = (t: number) => 70 + t * 2.3;
    const rows = NAMES.map((name, row) => `<text x="8" y="${30 + row * 34}">${name}</text><line class="axis" x1="70" x2="${X(HORIZON)}" y1="${36 + row * 34}" y2="${36 + row * 34}"/>
      ${line.map((task, t) => (task === row ? `<rect class="fill-accent" x="${X(t).toFixed(1)}" y="${18 + row * 34}" width="2.4" height="18"/>` : '')).join('')}`).join('');
    $('#fws-view').innerHTML = `<svg viewBox="0 0 540 140" role="img" aria-label="Time line of which job ran during 200 milliseconds">${rows}
      ${[0, 50, 100, 150, 200].map((t) => `<line class="axis" x1="${X(t)}" x2="${X(t)}" y1="112" y2="118"/><text class="dim" x="${X(t)}" y="134" text-anchor="${t === 200 ? 'end' : 'middle'}">${t} ms</text>`).join('')}</svg>`;
    const late = NAMES.map((n, i) => `${n} ${missed[i]}`).join(', ');
    const bad = missed.some((m) => m > 0);
    const out = $('#fws-status');
    out.textContent = `Asked for ${load(state)}% of the processor. Missed deadlines: ${late}.`;
    out.className = `status ${bad ? 'bad' : 'good'}`;
    picture();
    met(state).forEach(pass);
  });
  reset();
}
