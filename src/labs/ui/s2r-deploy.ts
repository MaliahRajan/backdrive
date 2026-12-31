import { html, onSeg, seg } from '../dom';
import { deploy, lateMs, traces } from '../logic/s2r';
import { arm } from '../control-arm';
import { scene } from '../scene';
import { met, tasks, type State } from '../goals/s2r-deploy';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    ${seg('s2rd-order', 'Input order', [['swapped', 'speed, error, sine'], ['right', 'error, speed, sine']], 'swapped')}
    ${seg('s2rd-scale', 'Input scaling', [['off', 'forgotten'], ['on', 'as in training']], 'off')}
    ${seg('s2rd-bits', 'Weights', [['32', '32-bit'], ['8', '8-bit'], ['4', '4-bit'], ['2', '2-bit']], '32')}
    ${seg('s2rd-net', 'Network run time', [['2', '2 ms'], ['18', '18 ms'], ['40', '40 ms']], '18')}
    <p><button type="button" class="btn small dark" id="s2rd-go">Run on the stand-in joint</button></p>
    <div class="draw" id="s2rd-view"></div><p class="status" role="status" id="s2rd-status">The model was trained with inputs in the order: error, speed, sine.</p>`);
  const state: State = { swapped: true, scaled: false, bits: 32, network: 18, ran: false };
  const pass = missions(el, 's2r-deploy', tasks);
  const picture = scene(el, $('#s2rd-view'));
  // The joint hangs at angle 0; the dashed arm is the target, 1 radian.
  const hang = (angle: number) => arm(angle - Math.PI / 2, 1 - Math.PI / 2, 'target 1 rad');
  const rest = () => picture(0.001, () => hang(0));
  rest();
  const change = (part: Partial<State>) => {
    rest();
    Object.assign(state, part, { ran: false });
    $('#s2rd-view').innerHTML = '';
    $('#s2rd-status').textContent = 'Changed. Run it again.';
    $('#s2rd-status').className = 'status';
  };
  onSeg($('#s2rd-order'), (v) => change({ swapped: v === 'swapped' }));
  onSeg($('#s2rd-scale'), (v) => change({ scaled: v === 'on' }));
  onSeg($('#s2rd-bits'), (v) => change({ bits: Number(v) }));
  onSeg($('#s2rd-net'), (v) => change({ network: Number(v) }));
  $('#s2rd-go').addEventListener('click', () => {
    state.ran = true;
    const { error, angles } = deploy(state);
    picture(1.5, (t) => hang(angles[Math.min(angles.length - 1, Math.round(t / 0.005))]!));
    $('#s2rd-view').innerHTML = traces(angles, null, ['joint angle (rad), target 1', ''], [-1, 3], 1.5, 'Joint angle against time; the target is 1 radian');
    const status = $('#s2rd-status');
    const late = `Tick ${5.5 + state.network} ms; one action every ${20 + lateMs(state.network)} ms, ${lateMs(state.network)} ms late.`;
    status.textContent = error < 90 ? `Mean error ${error.toFixed(1)}°. ${late}` : `Out of control: the joint spins. ${late}`;
    status.className = `status ${error < 8 ? 'good' : 'bad'}`;
    met(state).forEach(pass);
  });
}
