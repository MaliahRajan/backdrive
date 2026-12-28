import { html, onSeg, seg, slider } from '../dom';
import { compare, pose, snippet, REAL, type Check, type File } from '../logic/mdl-urdf';
import { met, tasks } from '../goals/mdl-urdf';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const file: File = { elbowX: 0.1, axis: -1, shapeX: 0, limit: 6.28 };
  const history: Check[] = [];
  const $ = html(el, `
    ${seg('mdlu-elbow', 'Elbow joint origin x', [['0.1', 'Elbow at x 0.10'], ['0.15', 'x 0.15'], ['0.2', 'x 0.20']], '0.1')}
    ${seg('mdlu-axis', 'Elbow axis', [['1', 'Axis 0 0 1'], ['-1', 'Axis 0 0 -1']], '-1')}
    ${seg('mdlu-shape', 'Upper arm shape origin x', [['0', 'Shape at x 0.00'], ['0.1', 'x 0.10'], ['0.2', 'x 0.20']], '0')}
    ${seg('mdlu-limit', 'Elbow limit in radians', [['2.1', 'Limit 2.1'], ['6.28', 'Limit 6.28']], '6.28')}
    ${slider('mdlu-q1', 'Shoulder angle (°)', -90, 90, 5, 30)}
    ${slider('mdlu-q2', 'Elbow angle (°)', -150, 150, 5, 40)}
    <p><button type="button" class="btn small dark" id="mdlu-go">Compare</button></p>
    <div class="draw" id="mdlu-view"></div>
    <p class="status" role="status" id="mdlu-status">Solid is what the file says. Dashed is the real arm. Press Compare to measure.</p>
    <pre class="astro-code" tabindex="0" aria-label="Part of the description file"><code id="mdlu-xml"></code></pre>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#mdlu-${id}`).value);
  const paint = () => {
    const q1 = num('q1'), q2 = num('q2');
    const f = pose(file, q1, q2), r = pose(REAL, q1, q2);
    const X = (x: number) => (270 + x * 600).toFixed(1), Y = (y: number) => (240 - y * 600).toFixed(1);
    const link = (p: typeof f, cls: string) => `<path class="${cls}" d="M${X(0)} ${Y(0)}L${X(p.elbow.x)} ${Y(p.elbow.y)}L${X(p.hand.x)} ${Y(p.hand.y)}"/>`;
    $('#mdlu-view').innerHTML = `<svg viewBox="0 0 540 480" role="img" aria-label="Top view. The file puts the hand at x ${f.hand.x.toFixed(2)}, y ${f.hand.y.toFixed(2)} metres and the real arm at x ${r.hand.x.toFixed(2)}, y ${r.hand.y.toFixed(2)}.">
      <g transform="rotate(${-q1} ${X(0)} ${Y(0)})"><rect class="soft" x="${Number(X(file.shapeX - 0.1))}" y="${Number(Y(0)) - 9}" width="120" height="18" rx="4"/></g>
      ${link(r, 'line dash')}${link(f, 'accent')}
      <circle class="box" cx="${X(0)}" cy="${Y(0)}" r="7"/><circle class="box" cx="${X(f.elbow.x)}" cy="${Y(f.elbow.y)}" r="6"/>
      <circle class="fill-accent" cx="${X(f.hand.x)}" cy="${Y(f.hand.y)}" r="6"/><circle class="line" cx="${X(r.hand.x)}" cy="${Y(r.hand.y)}" r="10"/></svg>`;
    $('#mdlu-xml').textContent = snippet(file);
    for (const id of ['q1', 'q2']) $(`#mdlu-${id}-out`).textContent = String(num(id));
  };
  const idle = () => {
    const out = $('#mdlu-status');
    out.textContent = 'Changed. Press Compare to measure.';
    out.className = 'status';
    paint();
  };
  for (const [id, key] of [['elbow', 'elbowX'], ['axis', 'axis'], ['shape', 'shapeX'], ['limit', 'limit']] as const) onSeg($(`#mdlu-${id}`), (v) => { file[key] = Number(v); idle(); });
  for (const id of ['q1', 'q2']) $<HTMLInputElement>(`#mdlu-${id}`).addEventListener('input', idle);
  $('#mdlu-go').addEventListener('click', () => {
    const c: Check = { ...file, q1: num('q1'), q2: num('q2') };
    history.push(c);
    const { mm, agree } = compare(c);
    const out = $('#mdlu-status');
    out.textContent = agree ? 'The hands agree at this pose. That tests this pose only.' : `The file puts the hand ${mm.toFixed(0)} mm from the real one.`;
    out.className = `status ${agree ? 'good' : 'bad'}`;
  });
  paint();
  const pass = missions(el, 'mdl-urdf', tasks);
  onAct(el, () => met({ history }).forEach(pass));
}
