import { html, onSeg, seg, slider } from '../dom';
import { left, MAX_D, N, right, search, surface } from '../logic/vis-stereo';
import { met, tasks } from '../goals/vis-stereo';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="vs-view"></div>
    ${slider('vs-col', 'Window centre (column of the left row)', 20, 74, 1, 42)}${slider('vs-half', 'Pixels each side of the centre', 1, 5, 1, 3)}
    ${seg('vs-guess', 'What do you expect the search to find?', [['one', 'One clear shift'], ['several', 'Several shifts alike']], '')}
    <p><button class="btn small dark" type="button" id="vs-go">Search</button></p>
    ${slider('vs-answer', 'Your depth for this window (m)', 0.5, 3, 0.05, 2.5)}
    <p><button class="btn small" type="button" id="vs-check">Check my depth</button></p>
    <p class="status" role="status" id="vs-status"></p>`);
  const v = (id: string) => Number($<HTMLInputElement>(`#vs-${id}`).value);
  let guess = 'none';
  const read = () => ({ col: v('col'), half: v('half'), answer: v('answer'), guess });
  let searched = false;
  const S = 7;
  const strip = (row: number[], y: number) => row.map((g, x) => `<rect x="${40 + x * S}" y="${y}" width="${S}" height="30" style="fill:rgb(${g},${g},${g})"/>`).join('');
  const paint = (note = '') => {
    const { col, half } = read();
    const r = searched ? search(col, half) : null;
    const frame = (x: number, y: number, colour: string) => `<rect x="${40 + (x - half) * S}" y="${y}" width="${(2 * half + 1) * S}" height="30" style="fill:none;stroke:${colour};stroke-width:3"/>`;
    const top = r ? Math.max(...r.costs, 1) : 1;
    const bars = r ? r.costs.map((c, d) => `<rect class="${d === r.best ? 'fill-accent' : 'fill-ink'}" x="${100 + d * 28}" y="${220 - (c / top) * 90 - 2}" width="18" height="${(c / top) * 90 + 2}"/>`
      + (d % 2 ? '' : `<text class="dim" x="${109 + d * 28}" y="236" text-anchor="middle">${d}</text>`)).join('') : '';
    $('#vs-view').innerHTML = `<svg viewBox="0 0 ${80 + N * S} 260" role="img" aria-label="One row of the left and right pictures${r ? ', and the difference for each shift' : ''}">
      <text class="dim" x="34" y="34" text-anchor="end">left</text><text class="dim" x="34" y="84" text-anchor="end">right</text>
      ${strip(left, 14)}${strip(right, 64)}${frame(col, 14, '#3D3BF3')}${r ? frame(col - r.best, 64, '#D98200') : ''}
      ${bars}${r ? `<text class="dim" x="320" y="254" text-anchor="middle">difference for each shift of 0 to ${MAX_D - 1} pixels (short is a good match)</text>` : ''}</svg>`;
    const kinds = [...new Set(Array.from({ length: 2 * half + 1 }, (_, i) => surface(col - half + i)))];
    const where = kinds.length === 1 ? `on the ${kinds[0]}` : `across the ${kinds.join(' and the ')}`;
    const out = $('#vs-status');
    out.textContent = !r ? `The window is ${where}. Press Search.`
      : `Window ${where}. Best shift: ${r.best} pixels. ${r.near.length > 1 ? `Shifts ${r.near.join(', ')} score almost the same.` : 'No other shift comes close.'} ${note}`;
    out.className = 'status';
  };
  for (const id of ['col', 'half', 'answer']) $<HTMLInputElement>(`#vs-${id}`).addEventListener('input', () => {
    $(`#vs-${id}-out`).textContent = String(v(id));
    if (id !== 'answer') searched = false;
    paint();
  });
  onSeg($('#vs-guess'), (x) => { guess = x; searched = false; paint(); });
  const pass = missions(el, 'vis-stereo', tasks);
  $('#vs-go').addEventListener('click', () => { searched = true; paint(); met({ ...read(), searched }).forEach(pass); });
  $('#vs-check').addEventListener('click', () => {
    if (!searched) { paint('Press Search first.'); return; }
    const s = read();
    const right = met({ ...s, searched }).includes('box');
    paint(right ? 'Your depth matches the box.' : 'Not a box measurement yet: check that the whole window is on the near box, then your sum.');
    met({ ...s, searched }).forEach(pass);
  });
  paint();
}
