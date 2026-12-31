import { blind } from '../el-scene';
import { scene } from '../scene';
import { html, seg, slider } from '../dom';
import { jitter, LOOPS, type Job } from '../logic/sig';
import { met, tasks } from '../goals/sig-jitter';
import { missions, onAct } from '../missions';
import { bind } from '../sig-controls';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('sgj-board', 'Computer', [['sbc', 'Small computer'], ['mcu', 'Microcontroller']], 'sbc')}
    ${seg('sgj-job', 'Job', [['motors', 'Read wheels, set motors'], ['vision', 'Find a ball in a picture']], 'motors')}
    ${seg('sgj-busy', 'Other work on the small computer', [['no', 'Quiet'], ['yes', 'Busy copying files']], 'no')}
    ${slider('sgj-period', 'Do the job every (ms)', 1, 100, 1, 10)}
    <div class="row"><button class="btn small" type="button" id="sgj-go">Run 1000 loops</button></div>
    <div class="draw" id="sgj-view"></div><p class="status" role="status" id="sgj-status"></p>`);
  const state: Job & { ran: boolean } = { board: 'sbc', job: 'motors', period: 10, busy: false, ran: false };
  const show = scene(el, $('#sgj-view'));
  const paint = () => {
    const out = $('#sgj-status');
    const { work, missed, worst, lates } = jitter(state);
    show(3, (t) => blind(worst, state.board, state.ran, t));
    const Y = (ms: number) => 110 - ms * 4.5;
    $('#sgj-view').innerHTML = state.ran ? `<svg viewBox="0 0 540 130" role="img" aria-label="How late each of 1000 loops started; the worst was ${worst.toFixed(2)} milliseconds">
      <text class="dim" x="34" y="14">how late each loop started (ms)</text>
      ${[0, 10, 20].map((v) => `<line class="axis" x1="34" x2="534" y1="${Y(v)}" y2="${Y(v)}"/><text class="dim" x="28" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      <path class="accent" d="${lates.map((l, i) => `M${34 + i / 2} ${Y(0)}V${(Y(l) - 1).toFixed(1)}`).join('')}"/></svg>` : '';
    out.textContent = !state.ran ? 'Choose, then press Run 1000 loops.' : `The work takes ${work} ms. Worst late start ${worst.toFixed(2)} ms. ${missed} of ${LOOPS} loops missed their deadline.`;
    out.className = `status ${state.ran ? (missed ? 'bad' : 'good') : ''}`;
  };
  bind(el, state, { 'sgj-period': 'period' }, { 'sgj-board': ['board', (v) => v], 'sgj-job': ['job', (v) => v], 'sgj-busy': ['busy', (v) => v === 'yes'] }, () => { state.ran = false; paint(); });
  $('#sgj-go').addEventListener('click', () => { state.ran = true; paint(); });
  const pass = missions(el, 'sig-jitter', tasks);
  paint();
  onAct(el, () => met(state).forEach(pass));
}
