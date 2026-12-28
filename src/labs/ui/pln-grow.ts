import { html, slider } from '../dom';
import { CELL, free, grow, joined, MAP, tooClose } from '../logic/flat';
import { drawGrid } from '../logic/flat-draw';
import { met, tasks, type Grow } from '../goals/pln-grow';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('plg-radius', 'Real robot radius (cm)', 5, 40, 5, 15)}${slider('plg-growth', 'Grow obstacles by (cm)', 0, 40, 5, 0)}
    ${slider('plg-col', 'Robot square: column', 1, 22, 1, 3)}${slider('plg-row', 'Robot square: row (0 is the top)', 1, 14, 1, 9)}
    <p><button type="button" class="btn" id="plg-go">Put the robot there</button></p>
    <div class="draw" id="plg-view"></div><p class="status" role="status" id="plg-status"></p>`);
  let tested = false;
  const num = (id: string) => Number($<HTMLInputElement>(`#plg-${id}`).value);
  const read = (): Grow => ({ radius: num('radius'), growth: num('growth'), col: num('col'), row: num('row'), tested });
  const paint = () => {
    const s = read(), grown = grow(s.growth), k = 11;
    const x = (s.col + 0.5) * k, y = 20 + (s.row + 0.5) * k;
    $('#plg-view').innerHTML = `<svg viewBox="0 0 540 200" role="img" aria-label="On the left the flat with the round robot, on the right the grown map with the robot as a point, at column ${s.col}, row ${s.row}">
      <text x="0" y="13">The flat, robot as a disc</text><text x="276" y="13">Grown map, robot as a point</text>
      ${drawGrid(MAP, k, 0, 20)}${drawGrid(grown, k, 276, 20, [], true)}
      <circle class="accent" cx="${x}" cy="${y}" r="${(s.radius / CELL) * k}"/><circle class="fill-accent" cx="${x}" cy="${y}" r="2.5"/>
      <circle class="fill-accent" cx="${x + 276}" cy="${y}" r="3.5"/></svg>`;
    const out = $('#plg-status');
    if (!tested) {
      out.textContent = 'Choose the sizes and a square, then press the button.';
      out.className = 'status';
      return;
    }
    const plan = free(grown, [s.col, s.row]);
    const hits = tooClose(s.col, s.row, s.radius);
    const solid = MAP[s.row]![s.col] === '#';
    out.textContent = `Grown map: ${solid ? 'solid' : plan ? 'free' : 'blocked'}. Real robot: ${solid ? 'its centre is inside something solid' : hits ? 'its body hits something' : 'clear'}. `
      + `The rooms are ${joined(grown) ? 'joined' : 'cut off from each other'} on the grown map.`;
    out.className = `status ${plan === !hits ? 'good' : 'bad'}`;
  };
  for (const id of ['radius', 'growth', 'col', 'row']) {
    $<HTMLInputElement>(`#plg-${id}`).addEventListener('input', (e) => { $(`#plg-${id}-out`).textContent = (e.target as HTMLInputElement).value; tested = false; paint(); });
  }
  $('#plg-go').addEventListener('click', () => { tested = true; paint(); });
  paint();
  const pass = missions(el, 'pln-grow', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
