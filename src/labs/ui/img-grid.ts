import { html, onSeg, seg, slider } from '../dom';
import { grey, H, inspect, shoot, W, type Bgr, type Shot } from '../logic/img';
import { met, tasks } from '../goals/img-grid';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="ig-view"></div>
    ${seg('ig-show', 'Show', [['colour', 'Colour'], ['grey', 'Grey'], ['0', 'Blue numbers'], ['1', 'Green numbers'], ['2', 'Red numbers']], 'colour')}
    ${slider('ig-row', 'Row', 0, H - 1, 1, 0)}${slider('ig-col', 'Column', 0, W - 1, 1, 0)}
    ${slider('ig-exposure', 'Exposure (times)', 0.25, 3, 0.25, 1)}${slider('ig-offset', 'Brightness added afterwards', -100, 100, 10, 0)}${slider('ig-noise', 'Noise (±)', 0, 40, 2, 0)}
    <p class="status" role="status" id="ig-status"></p>`);
  let show = 'colour';
  let pass: (id: string) => void = () => {};
  const v = (id: string) => Number($<HTMLInputElement>(`#ig-${id}`).value);
  const read = (): Shot => ({ exposure: v('exposure'), offset: v('offset'), noise: v('noise') });
  const paint = () => {
    const { image } = shoot(read());
    const row = v('row'), col = v('col');
    const S = 30;
    const cell = (p: Bgr, x: number, y: number) => {
      const g = grey(p);
      const fill = show === 'colour' ? `rgb(${p[2]},${p[1]},${p[0]})` : show === 'grey' ? `rgb(${g},${g},${g})` : (() => { const n = p[Number(show)]!; return `rgb(${n},${n},${n})`; })();
      const text = show === 'colour' || show === 'grey' ? '' : `<text x="${x * S + 15}" y="${y * S + 19}" text-anchor="middle" style="font-size:11px;fill:${p[Number(show)]! > 128 ? '#000' : '#fff'}">${p[Number(show)]}</text>`;
      return `<rect x="${x * S}" y="${y * S}" width="${S}" height="${S}" style="fill:${fill}"/>${text}`;
    };
    $('#ig-view').innerHTML = `<svg viewBox="0 0 ${W * S} ${H * S}" role="img" aria-label="A ${W} by ${H} pixel image of a ball, with row ${row}, column ${col} outlined">
      ${image.map((line, y) => line.map((p, x) => cell(p, x, y)).join('')).join('')}
      <rect x="${col * S + 1.5}" y="${row * S + 1.5}" width="${S - 3}" height="${S - 3}" style="fill:none;stroke:#3D3BF3;stroke-width:3"/></svg>`;
    for (const id of ['row', 'col', 'exposure', 'offset', 'noise']) $(`#ig-${id}-out`).textContent = String(v(id));
    const p = image[row]![col]!;
    const { clipped } = inspect(read(), row, col);
    $('#ig-status').textContent = `Row ${row}, column ${col}: blue ${p[0]}, green ${p[1]}, red ${p[2]}, grey ${grey(p)}. Pixels the camera clipped: ${clipped} of ${W * H}.`;
  };
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', paint));
  onSeg($('#ig-show'), (x) => { show = x; paint(); });
  // A click, not a press: a finger that swipes the picture sideways picks nothing.
  $('#ig-view').addEventListener('click', (e) => {
    const r = $('#ig-view svg').getBoundingClientRect();
    const at = (f: number, n: number) => String(Math.max(0, Math.min(n - 1, Math.floor(f * n))));
    $<HTMLInputElement>('#ig-col').value = at(((e as MouseEvent).clientX - r.left) / r.width, W);
    $<HTMLInputElement>('#ig-row').value = at(((e as MouseEvent).clientY - r.top) / r.height, H);
    paint();
    met(inspect(read(), v('row'), v('col'))).forEach(pass);
  });
  paint();
  pass = missions(el, 'img-grid', tasks);
  onAct(el, () => met(inspect(read(), v('row'), v('col'))).forEach(pass));
}
