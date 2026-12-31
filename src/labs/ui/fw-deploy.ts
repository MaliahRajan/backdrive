import { html, onSeg, seg } from '../dom';
import { CHANGES, deploy, rollback, start, works, type Change } from '../logic/deploy';
import { met, tasks, type State } from '../goals/fw-deploy';
import { missions } from '../missions';
import { cart, scene } from '../scene';

export default function mount(el: HTMLElement) {
  let state: State = { ...start, change: 'message', keep: false, last: '', rescued: false };
  const $ = html(el, `<p class="label">Your change</p>
    ${seg('fwd-change', 'Your change', [['message', 'New log message'], ['rule', 'New stop rule'], ['setting', 'Read a settings file']], 'message')}
    ${seg('fwd-keep', 'How to install it', [['no', 'Overwrite the old program'], ['yes', 'Keep the old one beside it']], 'no')}
    <div class="seg"><button type="button" id="fwd-test">Run tests on the laptop</button><button type="button" id="fwd-ship">Deploy to the robot</button><button type="button" id="fwd-back">Roll back</button><button type="button" id="fwd-reset">Start again</button></div>
    <div class="draw" id="fwd-view"></div><p class="status" role="status" id="fwd-status"></p>`);
  const pass = missions(el, 'fw-deploy', tasks);
  const show = scene(el, $('#fwd-view'));
  const picture = () => {
    const c = state.running === 'old' ? { tests: true, starts: true } : CHANGES[state.running];
    // The flag is the mark to stop at. A robot whose program will not start only blinks.
    show(3, (t) => {
      const x = !c.starts ? 0 : Math.min(c.tests ? 2 : 2.8, t);
      const note = !c.starts ? `program will not start ${Math.floor(t * 3) % 2 ? '(!)' : ''}` : c.tests ? 'drives to the mark and stops' : 'drives past the mark';
      return cart(x, 0, 3, 2, note);
    });
  };
  const paint = (message: string, failed = false) => {
    picture();
    const good = works(state);
    const box = (x: number, title: string, sub: string, lit: boolean) => `<rect class="${lit ? 'soft' : 'box'}" x="${x}" y="10" width="240" height="56" rx="8"/><text x="${x + 120}" y="34" text-anchor="middle">${title}</text><text class="dim" x="${x + 120}" y="54" text-anchor="middle">${sub}</text>`;
    $('#fwd-view').innerHTML = `<svg viewBox="0 0 540 80" role="img" aria-label="The robot runs the ${state.running === 'old' ? 'old' : 'new'} program">
      ${box(10, `Running: ${state.running === 'old' ? 'old program' : 'new program'}`, good ? 'the robot works' : 'the robot is broken', true)}
      ${box(290, 'Kept aside', state.previous ? 'old program' : 'nothing', false)}</svg>`;
    const out = $('#fwd-status');
    out.textContent = message;
    out.className = `status ${good && !failed ? 'good' : 'bad'}`;
  };
  onSeg($('#fwd-change'), (v) => { state = { ...state, change: v as Change, last: '' }; paint('Chosen. It is not tested or installed yet.'); });
  onSeg($('#fwd-keep'), (v) => { state = { ...state, keep: v === 'yes', last: '' }; paint('This applies the next time you deploy.'); });
  $('#fwd-test').addEventListener('click', () => {
    state = { ...state, tested: state.change, last: 'test' };
    paint(CHANGES[state.change].tests ? 'All tests pass on the laptop.' : 'A test fails: the robot would not stop at 30 cm.', !CHANGES[state.change].tests);
    met(state).forEach(pass);
  });
  $('#fwd-ship').addEventListener('click', () => {
    if (state.running !== 'old') { paint('A new program is already on the robot. Roll back or start again first.'); return; }
    state = { ...state, ...deploy(state, state.change, state.keep), last: 'deploy' };
    const c = CHANGES[state.change];
    paint(!c.starts ? 'Deployed. The program stops at once: the settings file is not on the robot.' : !c.tests ? 'Deployed. It starts, but it drives past the mark.' : 'Deployed, and the robot works.');
    met(state).forEach(pass);
  });
  $('#fwd-back').addEventListener('click', () => {
    if (!state.previous) { paint(state.running === 'old' ? 'The old program is already running.' : 'There is nothing to roll back to. The old program was overwritten.'); return; }
    state = { ...state, ...rollback(state), last: 'rollback', rescued: !works(state) };
    paint('Rolled back. The old program is running again.');
    met(state).forEach(pass);
  });
  $('#fwd-reset').addEventListener('click', () => { state = { ...state, ...start, last: '' }; paint('The robot is back to the old program, as at the start.'); });
  paint('The robot runs the old program. Choose a change.');
}
