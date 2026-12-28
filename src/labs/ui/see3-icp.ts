import { html, onSeg, seg, slider } from '../dom';
import { begin, nearest, step, wrong, type Shape, type State } from '../logic/see3-icp';
import { met, tasks, type Guess } from '../goals/see3-icp';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="s3i-view"></div>
    ${seg('s3i-shape', 'Which scene', [['ell', 'An L shaped part'], ['wall', 'A straight wall']], 'ell')}
    ${slider('s3i-start', 'Starting turn of the new scan (degrees)', -180, 180, 10, 0)}
    ${seg('s3i-guess', 'Predict where it will end', [['right', 'In the right place'], ['gap', 'Wrong, with a visible gap'], ['hidden', 'Wrong, though the points fit']], '')}
    <p><button class="btn small dark" type="button" id="s3i-one">One step</button>
    <button class="btn small" type="button" id="s3i-run">Run until it stops</button>
    <button class="btn small" type="button" id="s3i-again">Start again</button></p>
    <p class="status" role="status" id="s3i-status"></p>`);
  let shape: Shape = 'ell', guess: Guess = 'none', singles = 0, ran = false;
  const start = () => Number($<HTMLInputElement>('#s3i-start').value);
  let s: State = begin(shape, start());
  const X = (x: number) => 130 + x * 32, Y = (y: number) => 250 - y * 32;
  const paint = () => {
    const links = s.points.map((p) => { const q = s.old[nearest(p, s.old).index]!; return `<line class="axis" x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}"/>`; }).join('');
    $('#s3i-view').innerHTML = `<svg viewBox="0 0 560 380" role="img" aria-label="The stored outline as a line of dots, the new scan as rings, and each ring joined to its nearest dot">
      ${s.old.map((p) => `<circle class="fill-ink" cx="${X(p[0])}" cy="${Y(p[1])}" r="1.8"/>`).join('')}${links}
      ${s.points.map((p) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" style="fill:none;stroke:#D98200;stroke-width:2"/>`).join('')}
      <text class="dim" x="10" y="366">dots: stored shape. Orange rings: the new scan.</text></svg>`;
    const w = wrong(s);
    $('#s3i-status').textContent = `Steps: ${s.steps}. Gap: ${s.gap.toFixed(2)} cm. ${s.settled
      ? `It has stopped. Against the truth, which the method cannot see: turned ${Math.abs(w.angle).toFixed(0)} degrees wrong, ${w.position.toFixed(2)} cm from the right place.`
      : s.steps >= 60 ? 'Stopped after 60 steps without settling. Try another start.' : 'Still moving.'}`;
  };
  const reset = () => { s = begin(shape, start()); singles = 0; ran = false; paint(); };
  $<HTMLInputElement>('#s3i-start').addEventListener('input', () => { $('#s3i-start-out').textContent = String(start()); reset(); });
  onSeg($('#s3i-shape'), (v) => { shape = v as Shape; reset(); });
  onSeg($('#s3i-guess'), (v) => { guess = v as Guess; reset(); });
  const pass = missions(el, 'see3-icp', tasks);
  const advance = (single: boolean) => {
    if (single) { s = step(s); singles++; } else while (!s.settled && s.steps < 60) s = step(s);
    ran = s.settled;
    paint();
    met({ shape, start: start(), guess, singles, ran }).forEach(pass);
  };
  $('#s3i-one').addEventListener('click', () => advance(true));
  $('#s3i-run').addEventListener('click', () => advance(false));
  $('#s3i-again').addEventListener('click', reset);
  paint();
}
