import { html, onSeg, seg, slider } from '../dom';
import { REAL, replay, SIM, traces, type Motion } from '../logic/s2r';
import { arm } from '../control-arm';
import { scene } from '../scene';
import { met, score, tasks, type State } from '../goals/s2r-replay';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    ${slider('s2rp-delay', 'Simulator: delay (ms)', 0, 100, 5, 0)}
    ${slider('s2rp-scale', 'Simulator: torque scale', 0.6, 1.2, 0.05, 1)}
    ${slider('s2rp-friction', 'Simulator: dry friction (N·m)', 0, 0.12, 0.02, 0)}
    ${seg('s2rp-motion', 'Motion', [['quick', 'quick'], ['slow', 'slow'], ['new', 'new (jumps)']], 'quick')}
    ${seg('s2rp-loop', 'Commands', [['open', 'torques, no feedback'], ['closed', 'angles, with feedback']], 'open')}
    <p><button type="button" class="btn small dark" id="s2rp-go">Replay and compare</button></p>
    <div class="draw" id="s2rp-view"></div><p class="status" role="status" id="s2rp-status">Press the button to send the same commands to both.</p>`);
  const state: State = { delay: 0, scale: 1, friction: 0, runs: [] };
  let motion: Motion = 'quick', closed = false;
  const pass = missions(el, 's2r-replay', tasks);
  const picture = scene(el, $('#s2rp-view'));
  // Both joints in one picture, hanging at angle 0: the solid blue arm is the "robot", the dashed one the simulator, as in the chart.
  const both = (real: number, sim: number) => arm(real - Math.PI / 2, sim - Math.PI / 2, 'blue: robot, dashed: sim');
  const rest = () => picture(0.001, () => both(0, 0));
  rest();
  const stale = () => { rest(); $('#s2rp-view').innerHTML = ''; $('#s2rp-status').textContent = 'Changed. Replay to compare.'; };
  for (const key of ['delay', 'scale', 'friction'] as const) {
    $<HTMLInputElement>(`#s2rp-${key}`).addEventListener('input', (e) => {
      state[key] = Number((e.target as HTMLInputElement).value);
      $(`#s2rp-${key}-out`).textContent = String(state[key]);
      state.runs = [];
      stale();
    });
  }
  onSeg($('#s2rp-motion'), (v) => { motion = v as Motion; stale(); });
  onSeg($('#s2rp-loop'), (v) => { closed = v === 'closed'; stale(); });
  $('#s2rp-go').addEventListener('click', () => {
    state.runs.push(`${motion}:${closed ? 'closed' : 'open'}`);
    const real = replay(REAL, motion, closed), sim = replay({ ...SIM, ...state }, motion, closed);
    const index = (t: number) => Math.min(real.length - 1, Math.round(t / 0.005));
    picture(4, (t) => both(real[index(t)]!, sim[index(t)]!));
    $('#s2rp-view').innerHTML = traces(real, sim, ['"robot"', 'simulator'], [-1.2, 1.2], 4,
      'Joint angle against time for the stand-in robot and the simulator');
    $('#s2rp-status').textContent = `Miss on the ${motion} motion ${closed ? 'with' : 'without'} feedback: ${score(state, motion, closed).toFixed(2)}° (root mean square).`;
    met(state).forEach(pass);
  });
}
