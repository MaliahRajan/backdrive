import { html, onSeg, seg, slider } from '../dom';
import { joints, L3, LIMITS, reach } from '../logic/workbench';
import { L1, L2 } from '../logic/arm';

const WORDS = {
  reached: 'Reached.',
  limits: 'Not reached: every pose that would do it needs a joint past its limit.',
  far: 'Out of reach.',
};
const K = 5, OX = 270, OY = 260;
/** name, target across, target up */
const PRESETS = { table: ['Pick from the table', 30, 0], shelf: ['High shelf', 8, 40], folded: ['Folded', 6, 12], far: ['Out of reach', 45, 30] } as const;

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="row" role="group" aria-label="Presets">${Object.entries(PRESETS).map(([k, v]) => `<button type="button" class="btn" data-preset="${k}">${v[0]}</button>`).join('')}</div>
    ${seg('wbr-bend', 'Elbow', [['1', 'Elbow one way'], ['-1', 'The other way']], '-1')}
    ${seg('wbr-hand', 'Hand direction', [['auto', 'Hand: any direction'], ['fixed', 'Hand: set direction']], 'auto')}
    <label><input type="checkbox" id="wbr-limits" checked> Joint limits</label>
    <div class="draw" id="wbr-view"><svg viewBox="0 0 540 330" role="img" style="touch-action:none;cursor:crosshair"></svg></div>
    ${slider('wbr-x', 'Target across (cm)', -50, 50, 1, 22)}${slider('wbr-y', 'Target up (cm)', -10, 50, 1, 22)}${slider('wbr-phi', 'Hand direction (°)', -180, 180, 5, 0)}
    <dl class="cards">${['Shoulder', 'Elbow', 'Wrist'].map((n, i) => `<div><dt>${n}</dt><dd id="wbr-t${i + 1}"></dd><dt>${Object.values(LIMITS)[i]!.join('° to ')}°</dt></div>`).join('')}</dl>
    <p class="status" role="status" id="wbr-status"></p>`);
  const svg = $<SVGSVGElement>('svg');
  let bend: 1 | -1 = -1, fixed = false;
  const input = (id: string) => $<HTMLInputElement>(`#wbr-${id}`);
  const paint = () => {
    const target = { x: Number(input('x').value), y: Number(input('y').value) };
    const limits = input('limits').checked;
    const pose = reach(target, bend, fixed ? Number(input('phi').value) : null, limits);
    const { elbow, wrist, tip } = joints(pose);
    const X = (v: number) => (OX + v * K).toFixed(1), Y = (v: number) => (OY - v * K).toFixed(1);
    const points = [{ x: 0, y: 0 }, elbow, wrist, tip];
    for (const id of ['x', 'y', 'phi']) $(`#wbr-${id}-out`).textContent = input(id).value;
    input('phi').disabled = !fixed;
    svg.setAttribute('aria-label', `Arm and target at ${target.x}, ${target.y} cm: ${pose.result === 'reached' ? 'reached' : 'not reached'}`);
    svg.innerHTML = `<line class="axis" x1="10" x2="530" y1="${OY}" y2="${OY}"/>
      <circle class="line dash" cx="${OX}" cy="${OY}" r="${(L1 + L2 + L3) * K}" fill="none"/>
      <path class="accent" d="M${points.map((p) => `${X(p.x)} ${Y(p.y)}`).join('L')}" fill="none" style="stroke-width:7;stroke-linecap:round;stroke-linejoin:round"/>
      ${points.slice(0, 3).map((p) => `<circle class="box" cx="${X(p.x)}" cy="${Y(p.y)}" r="7"/>`).join('')}
      <circle class="line" cx="${X(target.x)}" cy="${Y(target.y)}" r="11" fill="none"/><circle class="box" cx="${X(target.x)}" cy="${Y(target.y)}" r="3"/>`;
    [pose.t1, pose.t2, pose.t3].forEach((t, i) => { $(`#wbr-t${i + 1}`).textContent = `${t.toFixed(0)}°`; });
    $('#wbr-status').textContent = `${WORDS[pose.result]} Links ${L1}, ${L2} and ${L3} cm.`;
    $('#wbr-status').className = `status ${pose.result === 'reached' ? 'good' : 'bad'}`;
  };
  const drag = (e: PointerEvent) => {
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    input('x').value = String(Math.round((at.x - OX) / K));
    input('y').value = String(Math.round((OY - at.y) / K));
    paint();
  };
  el.querySelectorAll<HTMLElement>('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    const [, x, y] = PRESETS[b.dataset.preset as keyof typeof PRESETS];
    input('x').value = String(x);
    input('y').value = String(y);
    paint();
  }));
  svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); drag(e); });
  svg.addEventListener('pointermove', (e) => { if (svg.hasPointerCapture(e.pointerId)) drag(e); });
  onSeg($('#wbr-bend'), (v) => { bend = Number(v) as 1 | -1; paint(); });
  onSeg($('#wbr-hand'), (v) => { fixed = v === 'fixed'; paint(); });
  for (const id of ['x', 'y', 'phi', 'limits']) input(id).addEventListener('input', paint);
  paint();
}
