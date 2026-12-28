import { html, onSeg, seg } from '../dom';
import { chainHand, fitted, handFreedoms, sweep, type Kind } from '../logic/kin-arm';
import { met, tasks, type Build } from '../goals/kin-joints';
import { missions } from '../missions';

const KINDS: [string, string][] = [['none', 'Empty'], ['turn', 'Hinge'], ['slide', 'Slide along'], ['across', 'Slide across']];

export default function mount(el: HTMLElement) {
  const slots: Kind[] = ['turn', 'none', 'none'];
  const $ = html(el, `${[1, 2, 3].map((n) => `<p class="label">Joint ${n}</p>${seg(`kj-${n}`, `Joint ${n}`, KINDS, slots[n - 1]!)}`).join('')}
    <button class="btn small dark" type="button" id="kj-go">Count the freedoms</button>
    <div class="draw" id="kj-view"></div><p class="status" role="status" id="kj-status"></p>`);
  const X = (x: number) => 270 + x * 4.2;
  const Y = (y: number) => 190 - y * 4.2;
  const read = (counted: boolean): Build => ({ slots: [...slots], counted });
  const paint = (counted: boolean) => {
    const joints = fitted(slots);
    const q = joints.map((k) => (k === 'turn' ? 0.6 : 3));
    const { spots } = chainHand(joints, q);
    const cloud = counted && joints.length ? sweep(slots) : [];
    // One dot for each half centimetre square is enough.
    const dots = [...new Map(cloud.map((p) => [`${Math.round(p.x * 2)},${Math.round(p.y * 2)}`, p])).values()];
    $('#kj-view').innerHTML = `<svg viewBox="0 0 540 380" role="img" aria-label="An arm with ${joints.length} joints${counted ? ' and the places its hand can reach' : ''}">
      ${dots.map((p) => `<circle class="fill-accent" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="1.2"/>`).join('')}
      <path class="line" d="${spots.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('')}"/>
      ${spots.map((p, i) => `<circle class="${i === spots.length - 1 ? 'fill-ink' : 'box'}" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="5"/>`).join('')}
      <text class="dim" x="8" y="18">dots: where the hand can go</text></svg>`;
    const out = $('#kj-status');
    if (!counted) out.textContent = 'Choose the joints, then press the button.';
    else {
      const f = handFreedoms(slots);
      out.textContent = `Joint freedoms: ${f.motors}. Independent ways to move the hand: ${f.position} in position${f.pose > f.position ? ', and its direction can be set as well' : ', with its direction not free'}.`;
    }
  };
  for (const n of [1, 2, 3]) onSeg($(`#kj-${n}`), (v) => { slots[n - 1] = v as Kind; paint(false); });
  paint(false);
  const pass = missions(el, 'kin-joints', tasks);
  $('#kj-go').addEventListener('click', () => { paint(true); met(read(true)).forEach(pass); });
}
