import { html, onSeg, seg, slider } from '../dom';
import { motorAfterHang, resetsHealthy, RUN, TIMEOUT, watch } from '../logic/firmware';
import { met, tasks, type State } from '../goals/fw-blink';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const state: State = { method: 'delay', half: 500, press: 400, length: 300, stuck: false, watchdog: false, ran: false };
  const $ = html(el, `${seg('fwb-method', 'How the program waits', [['delay', 'delay()'], ['clock', 'Check the clock']], 'delay')}
    ${slider('fwb-half', 'Light on for, and off for (ms)', 100, 1000, 50, 500)}${slider('fwb-press', 'Button is pressed at (ms)', 100, 1500, 50, 400)}${slider('fwb-length', 'and held for (ms)', 20, 800, 20, 300)}
    ${seg('fwb-stuck', 'A fault', [['no', 'Program runs well'], ['yes', 'Program hangs at 2000 ms']], 'no')}
    ${seg('fwb-dog', 'Watchdog', [['off', 'Watchdog off'], ['on', 'Watchdog on (500 ms)']], 'off')}
    <div class="seg"><button type="button" id="fwb-run">Run 3 seconds</button></div>
    <div class="draw" id="fwb-view"></div><p class="status" role="status" id="fwb-status"></p>`);
  const pass = missions(el, 'fw-blink', tasks);
  const reset = () => {
    state.ran = false;
    $('#fwb-view').innerHTML = '';
    const out = $('#fwb-status');
    out.textContent = 'Set up the board, then press Run.';
    out.className = 'status';
  };
  for (const key of ['half', 'press', 'length'] as const) $<HTMLInputElement>(`#fwb-${key}`).addEventListener('input', (e) => {
    state[key] = Number((e.target as HTMLInputElement).value);
    $(`#fwb-${key}-out`).textContent = String(state[key]);
    reset();
  });
  onSeg($('#fwb-method'), (v) => { state.method = v as State['method']; reset(); });
  onSeg($('#fwb-stuck'), (v) => { state.stuck = v === 'yes'; reset(); });
  onSeg($('#fwb-dog'), (v) => { state.watchdog = v === 'on'; reset(); });
  $('#fwb-run').addEventListener('click', () => {
    state.ran = true;
    if (resetsHealthy(state)) {
      $('#fwb-view').innerHTML = '';
      const out = $('#fwb-status');
      out.textContent = `The watchdog resets the board during a healthy delay, again and again: its ${TIMEOUT} ms limit is shorter than one trip of ${2 * state.half} ms.`;
      out.className = 'status bad';
      return;
    }
    const { seen, step } = watch(state);
    const stuckAt = state.stuck ? 2000 : null;
    const X = (t: number) => 80 + (t / RUN) * 440;
    const alive = stuckAt ?? RUN;
    const looks = step > 1 ? Array.from({ length: Math.ceil(alive / step) }, (_, i) => i * step) : [];
    const after = motorAfterHang({ watchdog: state.watchdog, stuckAt });
    const motorEnd = stuckAt === null ? RUN : stuckAt + after;
    $('#fwb-view').innerHTML = `<svg viewBox="0 0 540 130" role="img" aria-label="Time line of the button press, the moments the program looked and the motor">
      <text x="8" y="30">button</text><rect class="soft" x="${X(state.press)}" y="16" width="${X(state.press + state.length) - X(state.press)}" height="20"/>
      <text x="8" y="64">looks</text>${step === 1 ? `<rect class="fill-accent" x="80" y="56" width="${X(alive) - 80}" height="6"/>` : looks.map((t) => `<circle class="fill-accent" cx="${X(t)}" cy="59" r="4"/>`).join('')}
      <text x="8" y="98">motor</text><rect class="soft" x="80" y="84" width="${X(motorEnd) - 80}" height="20"/>
      ${stuckAt === null ? '' : `<line class="line dash" x1="${X(stuckAt)}" x2="${X(stuckAt)}" y1="12" y2="108"/>`}
      ${[0, 1000, 2000, 3000].map((t) => `<text class="dim" x="${X(t)}" y="124" text-anchor="middle">${t / 1000} s</text>`).join('')}</svg>`;
    const button = state.stuck && (seen === null || seen >= 2000) ? 'The press was not seen.' : seen === null ? 'The press was never seen.' : `The press was seen at ${seen} ms.`;
    const motor = !state.stuck ? '' : state.watchdog ? ` The watchdog reset the board ${after} ms after the hang, and the motor stopped.` : ' The motor is still running: nothing told it to stop.';
    const out = $('#fwb-status');
    out.textContent = button + motor;
    out.className = `status ${seen === null || (state.stuck && !state.watchdog) ? 'bad' : 'good'}`;
    met(state).forEach(pass);
  });
  reset();
}
