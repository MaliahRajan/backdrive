import { html, onSeg, seg, slider } from '../dom';
import { comX, FOOT, joints, report, START, type Method } from '../logic/bal-wbc';
import { met, tasks, type Reach } from '../goals/bal-wbc';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('bw-how', 'How to share the work', [['hand', 'Hand only'], ['weighted', 'Weighted sum'], ['priority', 'Balance first']], 'priority')}
    ${slider('bw-x', 'Target ahead of the ankle (cm)', 10, 50, 1, 20)}
    ${slider('bw-z', 'Target height (cm)', 20, 40, 1, 30)}
    ${slider('bw-w', 'Balance weight, used only by the weighted sum', 0.25, 5, 0.25, 1)}
    <button class="btn small dark" type="button" id="bw-go">Move</button>
    <div class="draw" id="bw-view"></div><p class="status" role="status" id="bw-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  let method: Method = 'priority';
  const S = 330, P = (x: number, z: number) => [200 + x * S, 215 - z * S] as const;
  const paint = (q: number[]) => {
    const pts = joints(q).map(([x, z]) => P(x, z));
    const [tx, ty] = P(num('bw-x') / 100, num('bw-z') / 100);
    const com = comX(q), [cx] = P(com, 0), end = pts[4]!;
    $('#bw-view').innerHTML = `<svg viewBox="0 0 540 250" role="img" aria-label="Side view of the robot; its centre of mass is ${(100 * com).toFixed(1)} centimetres ahead of the ankle">
      <line class="axis" x1="10" x2="530" y1="223" y2="223"/><rect class="soft" x="${P(-FOOT, 0)[0]}" y="215" width="${2 * FOOT * S}" height="8" rx="2"/>
      <path class="accent" d="M${pts.map((p) => p.join(' ')).join(' L')}"/>${pts.slice(0, 4).map(([x, y]) => `<circle class="box" cx="${x}" cy="${y}" r="4"/>`).join('')}
      <circle class="fill-ink" cx="${end[0]}" cy="${end[1]}" r="6"/><circle class="line" cx="${tx}" cy="${ty}" r="11"/>
      <line class="second dash" x1="${cx}" x2="${cx}" y1="80" y2="230"/>
      <text class="dim" x="8" y="244">ring: target. Orange dashed: under the centre of mass. Shaded: foot.</text></svg>`;
  };
  paint(START);
  const status = $('#bw-status');
  status.textContent = 'Choose a target, then press Move.';
  const changed = () => { paint(START); status.textContent = 'Settings changed. Press Move.'; status.className = 'status'; };
  const pass = missions(el, 'bal-wbc', tasks);
  for (const id of ['bw-x', 'bw-z', 'bw-w']) $<HTMLInputElement>(`#${id}`).addEventListener('input', () => { $(`#${id}-out`).textContent = String(num(id)); changed(); });
  onSeg($('#bw-how'), (v) => { method = v as Method; changed(); });
  $('#bw-go').addEventListener('click', () => {
    const r: Reach = { x: num('bw-x'), z: num('bw-z'), method, weight: num('bw-w'), ran: true };
    const { q, miss, com } = report([r.x / 100, r.z / 100], r.method, r.weight);
    paint(q);
    const tips = Math.abs(com) > 100 * FOOT;
    status.textContent = `Hand misses by ${miss.toFixed(1)} cm. Centre of mass ${(Math.round(com * 10) / 10 + 0).toFixed(1)} cm ahead of the ankle: ${tips ? 'the robot tips' : 'the robot stands'}.`;
    status.className = `status ${tips ? 'bad' : 'good'}`;
    met(r).forEach(pass);
  });
}
