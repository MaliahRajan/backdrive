import { html, onSeg, seg } from '../dom';
import { reach, ROBOT, traces, train, type Spread } from '../logic/s2r';
import { arm } from '../control-arm';
import { scene } from '../scene';
import { met, tasks, type State } from '../goals/s2r-randomise';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    ${seg('s2rr-mass', 'Mass in training', [['none', '0.5 kg only'], ['narrow', '0.4 to 0.7 kg'], ['wide', '0.2 to 1 kg']], 'none')}
    ${seg('s2rr-delay', 'Delay in training', [['none', 'no delay'], ['narrow', '0 to 40 ms'], ['wide', '0 to 80 ms']], 'none')}
    <p><button type="button" class="btn small dark" id="s2rr-go">Search on these worlds</button>
    <button type="button" class="btn small" id="s2rr-try" disabled>Try on the stand-in robot</button></p>
    <div class="draw" id="s2rr-view"></div><p class="status" role="status" id="s2rr-status">Choose the training worlds, then search.</p>`);
  const state: State = { mass: 'none', delay: 'none', searched: false, tried: false };
  const button = $<HTMLButtonElement>('#s2rr-try');
  const pass = missions(el, 's2r-randomise', tasks);
  const picture = scene(el, $('#s2rr-view'));
  // The joint hangs at angle 0; the dashed arm is the target, 1 radian.
  const hang = (angle: number, note: string) => arm(angle - Math.PI / 2, 1 - Math.PI / 2, note);
  const rest = () => picture(0.001, () => hang(0, 'not searched yet'));
  rest();
  const reset = () => {
    rest();
    state.searched = state.tried = false;
    button.disabled = true;
    $('#s2rr-view').innerHTML = '';
    $('#s2rr-status').textContent = 'The worlds changed. Search again.';
    $('#s2rr-status').className = 'status';
  };
  onSeg($('#s2rr-mass'), (v) => { state.mass = v as Spread; reset(); });
  onSeg($('#s2rr-delay'), (v) => { state.delay = v as Spread; reset(); });
  const show = () => {
    const { kp, kd } = train(state.mass, state.delay);
    const own = reach(kp, kd, { mass: 0.5, delay: 0 }), robot = reach(kp, kd, ROBOT);
    const seen = state.tried ? robot.angles : own.angles;
    picture(1.5, (t) => hang(seen[Math.min(seen.length - 1, Math.round(t / 0.005))]!, state.tried ? 'stand-in robot' : 'perfect world'));
    $('#s2rr-view').innerHTML = traces(own.angles, state.tried ? robot.angles : null, ['perfect world', 'stand-in robot'], [0, 1.6], 1.5,
      `Joint angle against time; the target is 1 radian`);
    const status = $('#s2rr-status');
    status.textContent = `Found kp ${kp}, kd ${kd}. Perfect world: mean error ${own.error.toFixed(1)}°.${state.tried ? ` Stand-in robot (0.62 kg, 35 ms late): ${robot.error.toFixed(1)}°.` : ''}`;
    status.className = `status ${state.tried ? (robot.error <= 8.5 ? 'good' : 'bad') : ''}`;
    met(state).forEach(pass);
  };
  $('#s2rr-go').addEventListener('click', () => { state.searched = true; button.disabled = false; show(); });
  button.addEventListener('click', () => { state.tried = true; show(); });
}
