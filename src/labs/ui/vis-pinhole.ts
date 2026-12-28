import { html, slider } from '../dom';
import { CX, CY, H, picture, reference, W, type Scene } from '../logic/vis-pinhole';
import { met, tasks } from '../goals/vis-pinhole';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `<div class="draw" id="vp-view"></div>
    ${slider('vp-size', 'Ball diameter (cm)', 2, 20, 1, 7)}${slider('vp-z', 'Z: distance forward (m), negative is behind', -2, 3, 0.25, 1.5)}
    ${slider('vp-x', 'X: distance to the right (m)', -1, 1, 0.1, 0)}${slider('vp-f', 'Focal length f (pixels)', 250, 1000, 50, 500)}
    <p><button class="btn small dark" type="button" id="vp-take">Take the picture</button></p>
    <p class="status" role="status" id="vp-status"></p>`);
  const v = (id: string) => Number($<HTMLInputElement>(`#vp-${id}`).value);
  const read = (): Scene => ({ size: v('size'), z: v('z'), x: v('x'), f: v('f') });
  const ref = picture(reference)!;
  const paint = (taken: boolean) => {
    const s = read(), p = taken ? picture(s) : null;
    const ball = p && p.inside ? `<circle cx="${p.u}" cy="${CY}" r="${p.width / 2}" style="fill:#E6821E"/>` : '';
    $('#vp-view').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The camera picture, 640 by 480 pixels">
      <rect class="box" x="1" y="1" width="${W - 2}" height="${H - 2}"/>
      <line class="axis" x1="${CX}" x2="${CX}" y1="0" y2="${H}"/><line class="axis" x1="0" x2="${W}" y1="${CY}" y2="${CY}"/>
      ${ball}<circle class="line dash" cx="${ref.u}" cy="${CY}" r="${ref.width / 2}"/>
      <text class="dim" x="12" y="24">dashed: a 7 cm ball at Z = 1 m, X = 0.2 m, f = 500</text></svg>`;
    const out = $('#vp-status');
    out.className = 'status';
    if (!taken) out.textContent = 'Set the ball and the lens, then press Take the picture.';
    else if (!p) out.textContent = 'Z = 0: the formula divides by zero. There is no pixel.';
    else {
      out.textContent = `The formula gives u = ${p.u.toFixed(0)} and a width of ${p.width.toFixed(1)} pixels.`
        + (!p.inside ? ' That is outside the picture.' : s.z < 0 ? ' But the ball is behind the camera: no real camera shows it.' : '');
      out.className = `status ${p.inside && s.z > 0 ? 'good' : 'bad'}`;
    }
  };
  for (const id of ['size', 'z', 'x', 'f']) $<HTMLInputElement>(`#vp-${id}`).addEventListener('input', () => { $(`#vp-${id}-out`).textContent = String(v(id)); paint(false); });
  const pass = missions(el, 'vis-pinhole', tasks);
  $('#vp-take').addEventListener('click', () => { paint(true); met({ ...read(), taken: true }).forEach(pass); });
  paint(false);
}
