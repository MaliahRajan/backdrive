import { html, onSeg, seg, slider } from '../dom';
import { bend, MATERIALS, type Material } from '../logic/beam';
import { met, tasks, type State } from '../goals/des-beam';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('dbm-mat', 'Material', Object.entries(MATERIALS).map(([k, m]) => [k, m.name]), 'plaAlong')}
    ${slider('dbm-width', 'Width (mm)', 5, 40, 1, 20)}${slider('dbm-depth', 'Depth, in the direction of the load (mm)', 2, 30, 1, 10)}
    ${slider('dbm-length', 'Length (mm)', 50, 300, 10, 200)}${slider('dbm-mass', 'Weight on the tip (kg)', 0.1, 5, 0.1, 0.5)}
    <button type="button" id="dbm-hang">Hang the load</button>
    <div class="draw" id="dbm-view"></div><p class="status" role="status" id="dbm-status"></p>`);
  let material: Material = 'plaAlong', hung = false;
  const num = (id: string) => Number($<HTMLInputElement>(`#dbm-${id}`).value);
  const read = (): State => ({ material, width: num('width'), depth: num('depth'), length: num('length'), mass: num('mass'), hung });
  const paint = () => {
    const s = read(), r = bend(s);
    const end = 60 + s.length * 1.4, thick = Math.max(2, s.depth * 1.4);
    const drop = hung && r.safety >= 1 ? Math.min(r.sag * 2, 120) : 0;
    const broken = hung && r.safety < 1;
    $('#dbm-view').innerHTML = `<svg viewBox="0 0 540 230" role="img" aria-label="A beam ${s.length} mm long held at its left end">
      <line class="line" x1="60" x2="60" y1="20" y2="140"/>
      <path class="${broken ? 'second' : 'accent'}" style="stroke-width:${thick}" d="${broken ? `M60 70 L66 72 M72 90 L${end} 190` : `M60 70 Q${(60 + end) / 2} 70 ${end} ${70 + drop}`}"/>
      <line class="line dash" x1="60" x2="${end}" y1="70" y2="70"/>
      ${hung && !broken ? `<rect class="box" x="${end - 12}" y="${74 + drop + thick / 2}" width="24" height="18"/>` : ''}</svg>`;
    const out = $('#dbm-status');
    const material_ = `${r.volume.toFixed(1)} cm³ of material`;
    if (!hung) { out.textContent = `No load yet. ${material_}.`; out.className = 'status'; return; }
    out.textContent = broken ? `It breaks. The formula gives ${r.stress.toFixed(0)} MPa at the wall, more than the material can take.`
      : `Sag ${r.sag.toFixed(2)} mm. Largest stress ${r.stress.toFixed(1)} MPa, safety factor ${r.safety.toFixed(1)}. ${material_}.${r.sag > s.length / 10 ? ' The sag is so large that the formula is only rough here.' : ''}`;
    out.className = `status ${broken ? 'bad' : 'good'}`;
  };
  for (const id of ['width', 'depth', 'length', 'mass']) $<HTMLInputElement>(`#dbm-${id}`).addEventListener('input', (e) => {
    $(`#dbm-${id}-out`).textContent = (e.target as HTMLInputElement).value;
    hung = false;
    paint();
  });
  onSeg($('#dbm-mat'), (v) => { material = v as Material; hung = false; paint(); });
  $('#dbm-hang').addEventListener('click', () => { hung = true; paint(); });
  paint();
  const pass = missions(el, 'des-beam', tasks);
  onAct(el, () => met(read()).forEach(pass));
}
