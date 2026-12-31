import { html, onSeg, reducedMotion, seg, slider } from '../dom';
import { drawRobot } from '../logic/flat-draw';
import { END, LEG, LEG_X, LEG_Y, ROBOT, reallyHits, reportsHit, samples, type Motion } from '../logic/collide';
import { met, tasks } from '../goals/pln-collide';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('plc-y', 'Line the robot drives along: y (cm)', 0, 120, 5, 20)}${slider('plc-step', 'Distance between tested poses (cm)', 5, 80, 5, 10)}
    ${seg('plc-pad', 'Padding', [['none', 'No padding'], ['half', 'Pad by half a step']], 'none')}
    <p><button type="button" class="btn" id="plc-go">Check the drive</button></p>
    <div class="draw" id="plc-view"></div><p class="status" role="status" id="plc-status"></p>`);
  let pad = false, checked = false;
  const read = (): Motion & { checked: boolean } => ({ y: Number($<HTMLInputElement>('#plc-y').value), step: Number($<HTMLInputElement>('#plc-step').value), pad, checked });
  const paint = () => {
    const s = read(), k = 1.3;
    const X = (x: number) => 75 + x * k, Y = (y: number) => (y + 58) * k;
    const poses = checked ? samples(s.step).map((x) => `<circle class="line" cx="${X(x)}" cy="${Y(s.y)}" r="${ROBOT * k}" fill="none"/>${pad ? `<circle class="line dash" cx="${X(x)}" cy="${Y(s.y)}" r="${(ROBOT + s.step / 2) * k}" fill="none"/>` : ''}`).join('') : '';
    $('#plc-view').innerHTML = `<svg viewBox="0 0 540 310" role="img" aria-label="Seen from above: a chair leg and a straight drive at y ${s.y} cm">
      <line class="accent" x1="${X(0)}" x2="${X(END)}" y1="${Y(s.y)}" y2="${Y(s.y)}"/>${poses}
      <circle class="fill-ink" cx="${X(LEG_X)}" cy="${Y(LEG_Y)}" r="${LEG * k}"/><text class="dim" x="${X(LEG_X) + 8}" y="${Y(LEG_Y) + 4}">leg</text>
      ${drawRobot(checked ? [[X(0), Y(s.y)], [X(END), Y(s.y)]] : [[X(0), Y(s.y)]], ROBOT * k, checked && reducedMotion())}</svg>`;
    const out = $('#plc-status');
    if (!checked) {
      out.textContent = 'Set up a drive, then press the button.';
      out.className = 'status';
      return;
    }
    const says = reportsHit(s), real = reallyHits(s);
    out.textContent = `Checker: ${says ? 'hit' : 'clear'}, after testing ${samples(s.step).length} poses. In truth the drive ${real ? 'hits the leg' : 'misses the leg'}.`;
    out.className = `status ${says === real ? 'good' : 'bad'}`;
  };
  for (const id of ['plc-y', 'plc-step']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; checked = false; paint(); });
  onSeg($('#plc-pad'), (v) => { pad = v === 'half'; checked = false; paint(); });
  $('#plc-go').addEventListener('click', () => { checked = true; paint(); });
  paint();
  const pass = missions(el, 'pln-collide', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
