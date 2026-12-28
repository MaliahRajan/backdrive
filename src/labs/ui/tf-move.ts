import { html, onSeg, seg, slider } from '../dom';
import { apart, CORNER, ends, met, tasks, TIP, type Move } from '../goals/tf-move';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('tfm-angle', 'Turn (°)', -180, 180, 15, 0)}${slider('tfm-x', 'Shift across, x (cm)', -10, 10, 1, 3)}${slider('tfm-y', 'Shift up, y (cm)', -10, 10, 1, 2)}
    ${seg('tfm-order', 'Order', [['turn', 'Turn, then shift'], ['shift', 'Shift, then turn']], 'turn')}
    <button class="btn small dark" type="button" id="tfm-go">Move the part</button>
    <div class="draw" id="tfm-view"></div><p class="status" role="status" id="tfm-status"></p>`);
  let shiftFirst = false;
  const read = (): Move => ({ angle: Number($<HTMLInputElement>('#tfm-angle').value), x: Number($<HTMLInputElement>('#tfm-x').value), y: Number($<HTMLInputElement>('#tfm-y').value), shiftFirst });
  const X = (x: number) => 270 + x * 6;
  const Y = (y: number) => 180 - y * 6;
  const paint = (m: Move) => {
    const { corner, tip } = ends(m);
    $('#tfm-view').innerHTML = `<svg viewBox="0 0 540 360" role="img" aria-label="The corner lands at ${corner.x.toFixed(1)}, ${corner.y.toFixed(1)} and the tip at ${tip.x.toFixed(1)}, ${tip.y.toFixed(1)} cm">
      <line class="axis" x1="110" x2="430" y1="180" y2="180"/><line class="axis" x1="270" x2="270" y1="6" y2="354"/>
      <text class="dim" x="436" y="184">x</text><text class="dim" x="278" y="16">y</text>
      <rect class="box" x="${X(CORNER.x) - 6}" y="${Y(CORNER.y) - 6}" width="12" height="12"/><circle class="box" cx="${X(TIP.x)}" cy="${Y(TIP.y)}" r="7"/>
      <line class="line dash" x1="${X(0)}" y1="${Y(0)}" x2="${X(10)}" y2="${Y(0)}"/>
      <line class="accent" x1="${X(corner.x)}" y1="${Y(corner.y)}" x2="${X(tip.x)}" y2="${Y(tip.y)}"/>
      <circle class="fill-accent" cx="${X(corner.x)}" cy="${Y(corner.y)}" r="5"/>
      <text class="dim" x="6" y="20">dashed: the part before</text><text class="dim" x="6" y="38">solid: after</text><text class="dim" x="6" y="56">square: (8, 6)</text><text class="dim" x="6" y="74">ring: (8, 16)</text></svg>`;
    $('#tfm-status').textContent = `Corner at (${corner.x.toFixed(1)}, ${corner.y.toFixed(1)}), tip at (${tip.x.toFixed(1)}, ${tip.y.toFixed(1)}). The two orders would put the corner ${apart(m).toFixed(1)} cm apart.`;
  };
  for (const id of ['tfm-angle', 'tfm-x', 'tfm-y']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; });
  onSeg($('#tfm-order'), (v) => { shiftFirst = v === 'shift'; });
  paint(read());
  const pass = missions(el, 'tf-move', tasks);
  $('#tfm-go').addEventListener('click', () => { paint(read()); met(read()).forEach(pass); });
}
