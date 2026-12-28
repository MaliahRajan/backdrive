import { html, onSeg, seg, slider } from '../dom';
import { margins, pinFit, type Positions } from '../logic/fit';
import { met, tasks, type State } from '../goals/des-fit';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label"><strong>The plate</strong></p>
    ${slider('dft-width', 'Plate length (mm)', 40, 100, 2, 60)}${seg('dft-pos', 'How the holes are placed', [['typed', 'Typed numbers'], ['linked', 'Linked to the length']], 'typed')}
    <button type="button" id="dft-build">Rebuild the plate</button>
    <div class="draw" id="dft-view"></div><p class="status" role="status" id="dft-status"></p>
    <p class="label"><strong>The pin</strong></p>${slider('dft-drawn', 'Hole size you draw for an 8 mm pin (mm)', 7.8, 9, 0.1, 8)}
    <button type="button" id="dft-print">Print it and try the pin</button><p class="status" role="status" id="dft-pin"></p>`);
  let positions: Positions = 'typed', built = false, printed = false, refused = false;
  let shown: { width: number; positions: Positions } = { width: 60, positions };
  const num = (id: string) => Number($<HTMLInputElement>(`#dft-${id}`).value);
  const read = (): State => ({ width: num('width'), positions, built, drawn: num('drawn'), printed, refused });
  const paint = () => {
    const [left, right] = margins(shown.width, shown.positions);
    const S = 5, X = (mm: number) => 20 + mm * S;
    const holes = [left + 2, shown.width - right - 2];
    $('#dft-view').innerHTML = `<svg viewBox="0 0 540 120" role="img" aria-label="A plate ${shown.width} mm long with two holes">
      <rect class="soft" x="${X(0)}" y="20" width="${shown.width * S}" height="80" rx="3"/>
      ${holes.map((x) => `<circle class="box" cx="${X(x)}" cy="60" r="${2 * S}"/>`).join('')}</svg>`;
    const out = $('#dft-status');
    const stale = shown.width !== num('width') || shown.positions !== positions;
    const broken = Math.min(left, right) < 0;
    out.textContent = stale ? 'You have changed something. Rebuild to see it.' : `Length ${shown.width} mm. Plastic beyond the holes: ${left.toFixed(0)} mm on the left, ${right.toFixed(0)} mm on the right.${broken ? ' A hole has broken out of the plate.' : ''}`;
    out.className = `status ${!stale && broken ? 'bad' : ''}`;
  };
  $('#dft-pin').textContent = 'Nothing printed yet. This imaginary printer does not make holes the size you draw.';
  for (const id of ['width', 'drawn']) $<HTMLInputElement>(`#dft-${id}`).addEventListener('input', (e) => {
    $(`#dft-${id}-out`).textContent = (e.target as HTMLInputElement).value;
    if (id === 'width') built = false; else printed = false;
    paint();
  });
  onSeg($('#dft-pos'), (v) => { positions = v as Positions; built = false; paint(); });
  $('#dft-build').addEventListener('click', () => { built = true; shown = { width: num('width'), positions }; paint(); });
  $('#dft-print').addEventListener('click', () => {
    printed = true;
    const drawn = num('drawn'), fit = pinFit(drawn);
    if (fit === 'stuck') refused = true;
    const out = $('#dft-pin');
    out.textContent = `Drawn ${drawn.toFixed(1)} mm: ${fit === 'stuck' ? 'the pin will not go in.' : fit === 'slides' ? 'the pin slides in.' : 'the pin goes in and rattles.'}`;
    out.className = `status ${fit === 'slides' ? 'good' : 'bad'}`;
  });
  paint();
  const pass = missions(el, 'des-fit', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
