import { html, onSeg, seg, slider } from '../dom';
import { grey, H, look, MOVES, R, STEP, W } from '../logic/vis-corners';
import { met, tasks } from '../goals/vis-corners';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="vc-view"></div>
    ${slider('vc-x', 'Window column (x)', R, W - R - 1, 1, 15)}${slider('vc-y', 'Window row (y)', R, H - R - 1, 1, 15)}
    ${seg('vc-guess', 'Your guess about this window', [['flat', 'I expect flat'], ['edge', 'I expect an edge'], ['corner', 'I expect a corner']], '')}
    <p><button class="btn small dark" type="button" id="vc-test">Test this window</button></p>
    <p class="status" role="status" id="vc-status"></p>`);
  const S = 10;
  const read = () => ({ x: Number($<HTMLInputElement>('#vc-x').value), y: Number($<HTMLInputElement>('#vc-y').value) });
  let pixels = '';
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) { const v = grey(x, y); pixels += `<rect x="${x * S}" y="${y * S}" width="${S}" height="${S}" style="fill:rgb(${v},${v},${v})"/>`; }
  const paint = (tested: boolean) => {
    const { x, y } = read();
    const found = tested ? look(x, y) : null;
    const frame = (u: number, v: number, colour: string) => `<rect x="${(u - R) * S}" y="${(v - R) * S}" width="${(2 * R + 1) * S}" height="${(2 * R + 1) * S}" style="fill:none;stroke:${colour};stroke-width:3"/>`;
    $('#vc-view').innerHTML = `<svg viewBox="0 0 ${W * S} ${H * S}" shape-rendering="crispEdges" role="img" aria-label="Grey picture with a square window at column ${x}, row ${y}">${pixels}${found?.twin ? frame(found.twin[0], found.twin[1], '#D98200') : ''}${frame(x, y, '#3D3BF3')}</svg>`;
    const out = $('#vc-status');
    if (!found) { out.textContent = 'Move the window, guess its kind, then press Test this window.'; out.className = 'status'; return; }
    const still = MOVES.filter((_, i) => found.changes[i] === 0).map((m) => m[0]);
    out.textContent = `${found.kind === 'flat' ? 'Flat' : found.kind === 'edge' ? 'Edge' : 'Corner'}. Moving it ${STEP} pixels changes it by at least ${found.least} and at most ${found.most}.`
      + (found.kind === 'flat' && found.most > 0 ? ' It is one plain grey: a move only brings something else into view.' : '')
      + (found.kind === 'edge' ? ` No change when moved ${still.join(' or ')}.` : '')
      + (found.twin && found.kind !== 'flat' ? ` The same pixels also appear at column ${found.twin[0]}, row ${found.twin[1]} (orange).` : '');
    out.className = `status ${found.kind === 'corner' && !found.twin ? 'good' : 'bad'}`;
  };
  for (const id of ['vc-x', 'vc-y']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(false); });
  let guess = 'none';
  onSeg($('#vc-guess'), (v) => { guess = v; paint(false); });
  const pass = missions(el, 'vis-corners', tasks);
  $('#vc-test').addEventListener('click', () => { paint(true); met({ ...read(), guess, tested: true }).forEach(pass); });
  paint(false);
}
