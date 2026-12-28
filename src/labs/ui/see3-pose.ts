import { html, onSeg, seg, slider } from '../dom';
import { scene, score, type Method, type Thing } from '../logic/see3-pose';
import { met, tasks, type Guess } from '../goals/see3-pose';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="s3p-view"></div>
    ${seg('s3p-thing', 'Object', [['ell', 'L part'], ['bar', 'Oblong block'], ['square', 'Square block']], 'ell')}
    ${slider('s3p-angle', 'True turn (degrees)', -180, 180, 15, 30)}${slider('s3p-hidden', 'Part hidden from the right (%)', 0, 50, 10, 0)}
    ${seg('s3p-method', 'Method', [['axis', 'Middle and main direction'], ['fit', 'Fit the stored shape from 8 starts']], 'axis')}
    ${seg('s3p-guess', 'How wrong will the turn be?', [['small', 'Hardly'], ['half', 'About half a turn, or a quarter'], ['large', 'Badly, some other amount']], '')}
    <p><button class="btn small dark" type="button" id="s3p-go">Estimate the pose</button></p>
    <p class="status" role="status" id="s3p-status"></p>`);
  const v = (id: string) => Number($<HTMLInputElement>(`#s3p-${id}`).value);
  let thing: Thing = 'ell', method: Method = 'axis', guess: Guess = 'none';
  const X = (x: number) => 200 + x * 30, Y = (y: number) => 250 - y * 30;
  const paint = (ran: boolean) => {
    const angle = v('angle'), hidden = v('hidden');
    const r = ran ? score(thing, angle, hidden, method) : null;
    const seen = r ? r.seen : scene(thing, angle, hidden).seen;
    const found = r ? `<path class="accent" d="${r.guess.filter((_, i) => i % 2 === 0).map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('')}Z"/>` : '';
    $('#s3p-view').innerHTML = `<svg viewBox="0 0 560 400" role="img" aria-label="The points seen on the object from above${r ? ', and the outline drawn at the estimated pose' : ''}">
      ${found}${seen.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="3" style="fill:#D98200"/>`).join('')}
      <text class="dim" x="10" y="390">orange dots: points seen. blue line: the shape at the estimated pose.</text></svg>`;
    $('#s3p-status').textContent = r
      ? `Estimated turn ${r.found.angle.toFixed(0)} degrees, truth ${angle}: ${r.turn.toFixed(0)} degrees wrong. ADD ${r.add.toFixed(2)} cm, ADD-S ${r.adds.toFixed(2)} cm, gap ${r.found.gap.toFixed(2)} cm.`
      : 'Predict, then press the button.';
  };
  for (const id of ['angle', 'hidden']) $<HTMLInputElement>(`#s3p-${id}`).addEventListener('input', () => { $(`#s3p-${id}-out`).textContent = String(v(id)); paint(false); });
  onSeg($('#s3p-thing'), (x) => { thing = x as Thing; paint(false); });
  onSeg($('#s3p-method'), (x) => { method = x as Method; paint(false); });
  onSeg($('#s3p-guess'), (x) => { guess = x as Guess; paint(false); });
  const pass = missions(el, 'see3-pose', tasks);
  $('#s3p-go').addEventListener('click', () => { paint(true); met({ thing, angle: v('angle'), hidden: v('hidden'), method, guess, ran: true }).forEach(pass); });
  paint(false);
}
