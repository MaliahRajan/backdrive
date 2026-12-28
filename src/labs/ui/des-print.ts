import { html, onSeg, seg, slider } from '../dom';
import { printPart, section, type Orientation } from '../logic/print';
import { key, met, tasks, type State } from '../goals/des-print';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('dpr-way', 'Which way up it is printed', [['flat', 'Lying flat'], ['upright', 'Standing on end']], 'flat')}
    ${slider('dpr-walls', 'Walls (lines of 0.4 mm)', 1, 6, 1, 2)}${slider('dpr-skin', 'Top and bottom layers (mm each)', 0.8, 2.4, 0.4, 0.8)}
    ${slider('dpr-infill', 'Infill (per cent)', 0, 100, 5, 20)}
    ${slider('dpr-mass', 'Weight on the end (kg)', 0.5, 8, 0.5, 1)}<button type="button" id="dpr-go">Print and load it</button>
    <div class="draw" id="dpr-view"></div><p class="status" role="status" id="dpr-status"></p>`);
  let orientation: Orientation = 'flat', printed = false, held = '';
  const num = (id: string) => Number($<HTMLInputElement>(`#dpr-${id}`).value);
  const read = (): State => ({ orientation, walls: num('walls'), skin: num('skin'), infill: num('infill'), mass: num('mass'), printed, held });
  const paint = () => {
    const s = read(), r = printPart(s), broken = printed && r.safety < 1;
    const { side, face } = section(s), tw = side * 9, th = face * 9;
    const lines = Array.from({ length: orientation === 'flat' ? 4 : 23 }, (_, i) => orientation === 'flat'
      ? `<line class="axis" x1="30" x2="270" y1="${40 + (i + 1) * 10}" y2="${40 + (i + 1) * 10}"/>`
      : `<line class="axis" x1="${30 + (i + 1) * 10}" x2="${30 + (i + 1) * 10}" y1="40" y2="90"/>`).join('');
    $('#dpr-view').innerHTML = `<svg viewBox="0 0 540 170" role="img" aria-label="The bracket ${orientation === 'flat' ? 'with layers along it' : 'with layers across it'}, and its cross-section">
      <line class="line" x1="30" x2="30" y1="20" y2="110"/>
      <g transform="${broken ? 'rotate(14 36 65)' : ''}"><rect class="soft" x="30" y="40" width="240" height="50"/>${lines}</g>
      <text class="dim" x="150" y="150" text-anchor="middle">side view</text>
      <rect class="soft" x="330" y="20" width="180" height="90"/><rect class="box" x="${330 + tw}" y="${20 + th}" width="${180 - 2 * tw}" height="${90 - 2 * th}"/>
      <text x="420" y="70" text-anchor="middle">${s.infill}%</text><text class="dim" x="420" y="150" text-anchor="middle">cross-section</text></svg>`;
    const out = $('#dpr-status');
    out.textContent = !printed ? `Not printed yet. It would use ${r.volume.toFixed(1)} cm³ of plastic.`
      : `${broken ? 'It breaks' : 'It holds'}. Stress ${r.stress.toFixed(1)} MPa, safety factor ${r.safety.toFixed(2)}, plastic ${r.volume.toFixed(1)} cm³.${orientation === 'upright' ? ' Standing on end, all four faces are walls, so the top and bottom setting only affects the ends.' : ''}`;
    out.className = `status ${!printed ? '' : broken ? 'bad' : 'good'}`;
  };
  for (const id of ['walls', 'skin', 'infill', 'mass']) $<HTMLInputElement>(`#dpr-${id}`).addEventListener('input', (e) => {
    $(`#dpr-${id}-out`).textContent = (e.target as HTMLInputElement).value;
    printed = false;
    paint();
  });
  onSeg($('#dpr-way'), (v) => { orientation = v as Orientation; printed = false; paint(); });
  $('#dpr-go').addEventListener('click', () => {
    printed = true;
    const s = read();
    if (s.orientation === 'flat' && printPart(s).safety >= 3) held = key(s);
    paint();
  });
  paint();
  const pass = missions(el, 'des-print', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
