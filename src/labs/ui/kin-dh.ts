import { html, onSeg, seg, slider } from '../dom';
import { dhFrame, frameMiss, type Frame } from '../logic/kin-arm';
import { met, targets, tasks, type Guess, type Target } from '../goals/kin-dh';
import { missions } from '../missions';
import { scene } from '../scene';

export default function mount(el: HTMLElement) {
  let target: Target = 'A';
  const $ = html(el, `${seg('kd-target', 'Frame to match', [['A', 'Frame A'], ['B', 'Frame B'], ['C', 'Frame C'], ['D', 'Frame D']], 'A')}
    ${slider('kd-alpha', 'α, turn about x (°)', -90, 90, 30, 0)}${slider('kd-a', 'a, slide along x (cm)', 0, 30, 5, 10)}
    ${slider('kd-d', 'd, slide along z (cm)', -20, 20, 5, 0)}${slider('kd-theta', 'θ, turn about z (°)', -180, 180, 15, 0)}
    <button class="btn small dark" type="button" id="kd-go">Check</button>
    <div class="draw" id="kd-view"></div><p class="status" role="status" id="kd-status"></p>`);
  const num = (id: string) => Number($<HTMLInputElement>(id).value);
  const read = (checked: boolean): Guess => ({ alpha: num('#kd-alpha'), a: num('#kd-a'), d: num('#kd-d'), theta: num('#kd-theta'), target, checked });
  // Seen from in front, above and to the right: y runs away from you.
  const P = ([x, y, z]: number[]) => [170 + x! * 7 + y! * 3.5, 230 - z! * 7 - y! * 3.5];
  const axes = (f: Frame, cls: string, name: string, reach = 9) => (['x', 'y', 'z'] as const).map((k) => {
    const [ax, ay] = P(f.p), [bx, by] = P(f.p.map((v, i) => v + f[k][i]! * 7));
    const [tx, ty] = P(f.p.map((v, i) => v + f[k][i]! * reach));
    return `<line class="${cls}" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/><text class="dim" x="${tx}" y="${ty! + 4}" text-anchor="middle">${k}${name}</text>`;
  }).join('');
  // The same four numbers as a robot link, built one move a second: turn α, slide a, slide d, turn θ.
  const play = scene(el, $('#kd-view'));
  const link = (s: Guess, t: number) => {
    const part = (i: number) => Math.min(1, Math.max(0, t - i));
    const at = { alpha: s.alpha * part(0), a: s.a * part(1), d: s.d * part(2), theta: s.theta * part(3) };
    const f = dhFrame(at);
    const Q = ([x, y, z]: number[]) => `${(105 + x! * 3.3 + y! * 1.65).toFixed(1)} ${(92 - z! * 3.3 - y! * 1.65).toFixed(1)}`;
    const along = (p: number[], v: number[], k: number) => p.map((c, i) => c + v[i]! * k);
    const joint = (p: number[], v: number[]) => `<path d="M${Q(along(p, v, -4))}L${Q(along(p, v, 4))}" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" opacity=".35"/>`;
    const step = ['turn α about x', 'slide a along x', 'slide d along z', 'turn θ about z'][Math.min(3, Math.floor(t))]!;
    return `<svg viewBox="0 0 320 180" role="img" aria-label="A link from one joint to the next, built from α ${s.alpha}°, a ${s.a} cm, d ${s.d} cm and θ ${s.theta}°">
      ${joint([0, 0, 0], [0, 0, 1])}${joint(f.p, f.z)}
      <path class="accent" style="stroke-width:7" d="M${Q([0, 0, 0])}L${Q([at.a, 0, 0])}L${Q(f.p)}"/>
      <path class="second" d="M${Q(f.p)}L${Q(along(f.p, f.x, 9))}"/><path class="line" d="M${Q(f.p)}L${Q(along(f.p, f.z, 9))}"/>
      <text class="dim" x="${Q(along(f.p, f.x, 11)).split(' ')[0]}" y="${Q(along(f.p, f.x, 11)).split(' ')[1]}">x</text>
      <text class="dim" x="${Q(along(f.p, f.z, 11)).split(' ')[0]}" y="${Q(along(f.p, f.z, 11)).split(' ')[1]}">z</text>
      <text class="dim" x="312" y="20" text-anchor="end">${step}</text><text class="dim" x="8" y="172">grey: the two joints</text></svg>`;
  };
  const paint = (s: Guess) => {
    play(4, (t) => link(s, t));
    const mine = dhFrame(s), want = targets[target];
    const before: Frame = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], p: [0, 0, 0] };
    $('#kd-view').innerHTML = `<svg viewBox="0 0 540 420" role="img" aria-label="The old frame, the target frame ${target} and your frame">
      ${axes(before, 'axis', '')}${axes(want, 'second', target)}${s.checked ? axes(mine, 'accent', '′', 12) : ''}
      <circle class="fill-ink" cx="170" cy="230" r="4"/>
      <text class="dim" x="8" y="18">grey: the old frame</text><text class="t-second" x="8" y="36">orange: frame ${target}</text><text class="t-accent" x="8" y="54">blue: yours, after Check</text></svg>`;
    const out = $('#kd-status');
    if (!s.checked) { out.textContent = 'Set the four numbers, then press Check.'; out.className = 'status'; return; }
    const { gap, angle } = frameMiss(mine, want);
    const ok = gap < 0.1 && angle < 1;
    out.textContent = ok ? `Match. Your frame is frame ${target}.` : `Origins ${gap.toFixed(1)} cm apart. Worst axis is ${angle.toFixed(0)}° out.`;
    out.className = `status ${ok ? 'good' : 'bad'}`;
  };
  for (const id of ['kd-alpha', 'kd-a', 'kd-d', 'kd-theta']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(read(false)); });
  onSeg($('#kd-target'), (v) => { target = v as Target; paint(read(false)); });
  paint(read(false));
  const pass = missions(el, 'kin-dh', tasks);
  $('#kd-go').addEventListener('click', () => { paint(read(true)); met(read(true)).forEach(pass); });
}
