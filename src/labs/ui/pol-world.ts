import { html, onSeg, seg } from '../dom';
import { drive } from '../logic/pol-world';
import { met, tasks, type Try } from '../goals/pol-world';
import { missions } from '../missions';
import { scene } from '../scene';

const gains = (list: number[]) => list.map((v): [string, string] => [String(v), String(v)]);

export default function mount(el: HTMLElement) {
  const $ = html(el, `<p class="label">Model fitted to</p>${seg('pw-data', 'The model was fitted to', [['gentle', 'gentle pushes'], ['hard', 'hard pushes too']], 'gentle')}
    <p class="label">Push gain (kp)</p>${seg('pw-kp', 'Push gain (kp)', gains([2, 4, 8, 16, 32, 64]), '2')}
    <p class="label">Braking gain (kd)</p>${seg('pw-kd', 'Braking gain (kd)', gains([2, 4, 6, 8, 12, 16]), '6')}
    <p><button type="button" class="btn small" id="pw-dream">Try in the model</button> <button type="button" class="btn small dark" id="pw-go">Try on the cart</button></p>
    <div class="draw" id="pw-view"></div><p class="status" role="status" id="pw-status">Choose gains, then try them.</p>`);
  const s: Try = { data: 'gentle', kp: 2, kd: 6, real: false };
  const X = (i: number) => 50 + (i / 60) * 490, Y = (x: number) => 200 - Math.min(Math.max(x, 0), 1.5) * 120;
  const path = (xs: number[], cls: string) => `<path class="${cls}" d="${xs.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x).toFixed(1)}`).join('')}"/>`;
  const show = scene(el, $('#pw-view'));
  const rails = (i: number, dream: number[] | null, real: number[] | null) => {
    const X = (x: number) => 40 + Math.min(Math.max(x, -0.1), 1.5) * 170;
    const row = (xs: number[] | null, y: number, name: string, cls: string) => {
      const x = X(xs?.[i] ?? 0);
      return `<line class="axis" x1="10" x2="310" y1="${y}" y2="${y}"/><line class="line dash" x1="${X(1)}" x2="${X(1)}" y1="${y - 46}" y2="${y}"/>
        <rect class="${cls}" x="${(x - 22).toFixed(1)}" y="${y - 28}" width="44" height="18" rx="4"/>
        <circle class="box" cx="${(x - 12).toFixed(1)}" cy="${y - 7}" r="7"/><circle class="box" cx="${(x + 12).toFixed(1)}" cy="${y - 7}" r="7"/>
        <text class="dim" x="10" y="${y - 40}">${name}</text>`;
    };
    return `<svg viewBox="0 0 320 180" role="img" aria-label="The imagined cart above and the real cart below. The dashed line is the mark at 1 metre.">
      ${row(dream, 78, dream ? 'in the model' : 'in the model (not tried)', 'box')}${row(real, 164, real ? 'on the cart' : 'on the cart (not tried)', 'soft')}
      <text class="dim" x="${X(1) + 5}" y="14">mark</text></svg>`;
  };
  const paint = (dream: boolean, real: boolean) => {
    const imagined = dream ? drive(s.data, s.kp, s.kd).xs : null, actual = real ? drive('real', s.kp, s.kd).xs : null;
    show(dream || real ? 3 : 0.001, (t) => rails(Math.min(60, Math.round(t / 0.05)), imagined, actual));
    $('#pw-view').innerHTML = `<svg viewBox="0 0 560 230" role="img" aria-label="Position of the cart over three seconds. The mark is at 1 metre.">
      <line class="axis" x1="50" x2="540" y1="${Y(0)}" y2="${Y(0)}"/><line class="line dash" x1="50" x2="540" y1="${Y(1)}" y2="${Y(1)}"/>
      <text class="dim" x="44" y="${Y(1) + 4}" text-anchor="end">1 m</text><text class="dim" x="44" y="${Y(0) + 4}" text-anchor="end">0</text>
      ${dream ? path(drive(s.data, s.kp, s.kd).xs, 'second') : ''}${real ? path(drive('real', s.kp, s.kd).xs, 'accent') : ''}
      <text class="dim" x="50" y="222">0 s</text><text class="dim" x="540" y="222" text-anchor="end">3 s</text>
      <text class="t-second" x="540" y="150" text-anchor="end">${dream ? 'model' : ''}</text><text class="t-accent" x="540" y="170" text-anchor="end">${real ? 'cart' : ''}</text></svg>`;
  };
  const changed = () => { s.real = false; paint(false, false); $('#pw-status').textContent = 'Settings changed. Try them.'; $('#pw-status').className = 'status'; };
  onSeg($('#pw-data'), (v) => { s.data = v as Try['data']; changed(); });
  onSeg($('#pw-kp'), (v) => { s.kp = Number(v); changed(); });
  onSeg($('#pw-kd'), (v) => { s.kd = Number(v); changed(); });
  paint(false, false);
  const pass = missions(el, 'pol-world', tasks);
  const say = (d: ReturnType<typeof drive>) => `average miss ${(100 * d.miss).toFixed(1)} cm, farthest ${d.far.toFixed(2)} m`;
  $('#pw-dream').addEventListener('click', () => {
    paint(true, false);
    $('#pw-status').textContent = `In the model: ${say(drive(s.data, s.kp, s.kd))}.`;
    $('#pw-status').className = 'status';
  });
  $('#pw-go').addEventListener('click', () => {
    s.real = true;
    paint(true, true);
    const dream = drive(s.data, s.kp, s.kd), cart = drive('real', s.kp, s.kd);
    $('#pw-status').textContent = `In the model: ${say(dream)}. On the cart: ${say(cart)}.`;
    $('#pw-status').className = `status ${Math.abs(dream.miss - cart.miss) < 0.01 ? 'good' : 'bad'}`;
    met(s).forEach(pass);
  });
}
