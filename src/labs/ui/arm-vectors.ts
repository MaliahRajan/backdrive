import { html, slider } from '../dom';
import { CUP, HAND, forward, inverse, length, stepHand, sub, type Step } from '../logic/arm';
import { met, tasks } from '../goals/arm-vectors';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('av-dx', 'Step arrow, x part (cm)', -20, 20, 1, 0)}${slider('av-dy', 'Step arrow, y part (cm)', -20, 20, 1, 0)}${slider('av-k', 'Scale the arrow by', -1, 2, 0.25, 1)}
    <button class="btn small dark" type="button" id="av-go">Move the hand</button>
    <div class="draw" id="av-view"></div><p class="status" role="status" id="av-status"></p>`);
  const read = (): Step => ({ dx: Number($<HTMLInputElement>('#av-dx').value), dy: Number($<HTMLInputElement>('#av-dy').value), k: Number($<HTMLInputElement>('#av-k').value) });
  // One scale for x and y, so lengths and angles on screen are true.
  const X = (x: number) => 270 + x * 4;
  const Y = (y: number) => 300 - y * 4;
  // The arm itself is drawn in the pose that puts its hand at the starting point.
  const pose = inverse(HAND, 1)!;
  const { elbow } = forward(pose.t1, pose.t2);
  const paint = (s: Step) => {
    const to = stepHand(s), gap = length(sub(CUP, to)), moved = length(sub(to, HAND));
    // A long step can leave the picture; its end is then held at the edge.
    const dot = { x: Math.max(-65, Math.min(65, to.x)), y: Math.max(-20, Math.min(72, to.y)) };
    $('#av-view').innerHTML = `<svg viewBox="0 0 540 390" role="img" aria-label="The step takes the hand to x ${to.x} cm, y ${to.y} cm, ${gap.toFixed(1)} cm from the cup">
      <line class="axis" x1="10" x2="530" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${X(0)}" x2="${X(0)}" y1="10" y2="380"/>
      <path class="line" d="M${X(0)} ${Y(0)} L${X(elbow.x)} ${Y(elbow.y)} L${X(HAND.x)} ${Y(HAND.y)}"/>
      <circle class="box" cx="${X(CUP.x)}" cy="${Y(CUP.y)}" r="7"/>
      <line class="accent" x1="${X(HAND.x)}" y1="${Y(HAND.y)}" x2="${X(dot.x)}" y2="${Y(dot.y)}"/>
      <circle class="fill-ink" cx="${X(HAND.x)}" cy="${Y(HAND.y)}" r="4"/><circle class="fill-accent" cx="${X(dot.x)}" cy="${Y(dot.y)}" r="5"/>
      <text class="dim" x="8" y="332">ring: cup (${CUP.x}, ${CUP.y})</text><text class="dim" x="8" y="350">black dot: hand (${HAND.x}, ${HAND.y})</text><text class="dim" x="8" y="368">blue dot: after the step</text></svg>`;
    const out = $('#av-status');
    out.textContent = `Step taken (${s.k * s.dx}, ${s.k * s.dy}) cm, length ${moved.toFixed(1)} cm. Hand now (${to.x}, ${to.y}), ${gap.toFixed(1)} cm from the cup.`;
    out.className = `status ${gap === 0 ? 'good' : ''}`;
  };
  for (const id of ['av-dx', 'av-dy', 'av-k']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  paint({ dx: 0, dy: 0, k: 1 });
  $('#av-status').textContent = 'Set a step, then press the button.';
  $('#av-status').className = 'status';
  const pass = missions(el, 'arm-vectors', tasks);
  $('#av-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
