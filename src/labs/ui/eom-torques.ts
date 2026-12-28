import { html, onSeg, seg, slider } from '../dom';
import { L1, L2, move, type Move } from '../logic/eom-arm';
import { met, tasks } from '../goals/eom-torques';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('eot-q1', 'Shoulder angle from level (°)', -90, 90, 15, 0)}${slider('eot-q2', 'Elbow bend (°)', 0, 180, 15, 90)}
    ${slider('eot-w1', 'Shoulder speed (rad/s)', -6, 6, 1, 0)}${slider('eot-w2', 'Elbow speed (rad/s)', -6, 6, 1, 0)}
    ${slider('eot-a1', 'Wanted shoulder acceleration (rad/s²)', -10, 10, 1, 0)}${slider('eot-a2', 'Wanted elbow acceleration (rad/s²)', -10, 10, 1, 0)}
    ${seg('eot-g', 'Gravity', [['on', 'Arm upright: gravity on'], ['off', 'Arm flat on a table: gravity off']], 'on')}
    ${seg('eot-m', 'Model', [['full', 'Full equation'], ['shortcut', 'Shortcut: one inertia per joint']], 'full')}
    <button class="btn small dark" type="button" id="eot-go">Send the torques</button>
    <div class="draw" id="eot-view"></div><p class="status" role="status" id="eot-status"></p>`);
  const ids = ['q1', 'q2', 'w1', 'w2', 'a1', 'a2'] as const;
  let gravity = true, model: Move['model'] = 'full';
  const num = (id: string) => Number($<HTMLInputElement>(`#eot-${id}`).value);
  const read = (): Move => ({ q1: num('q1'), q2: num('q2'), w1: num('w1'), w2: num('w2'), a1: num('a1'), a2: num('a2'), gravity, model });
  const f = (x: number, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
  const paint = (sent: boolean) => {
    const s = read(), r = move(s);
    const a = (s.q1 * Math.PI) / 180, b = a + (s.q2 * Math.PI) / 180;
    const ex = 130 + 400 * L1 * Math.cos(a), ey = 150 - 400 * L1 * Math.sin(a);
    const hx = ex + 400 * L2 * Math.cos(b), hy = ey - 400 * L2 * Math.sin(b);
    const short = s.model === 'shortcut';
    const rows = [['mass matrix', short ? [r.tau[0] - r.gravity[0], r.tau[1] - r.gravity[1]] : r.mass], ['velocity', short ? [0, 0] : r.velocity], ['gravity', r.gravity], ['sent', r.tau]] as [string, number[]][];
    const table = sent
      ? `<text x="330" y="40">torque (N·m)</text><text class="dim" x="440" y="40">shoulder</text><text class="dim" x="520" y="40">elbow</text>${rows.map(([name, v], i) => `<text x="330" y="${66 + i * 24}">${name}</text><text x="440" y="${66 + i * 24}">${f(v[0]!)}</text><text x="520" y="${66 + i * 24}">${f(v[1]!)}</text>`).join('')}`
      : '';
    $('#eot-view').innerHTML = `<svg viewBox="0 0 580 290" role="img" aria-label="A two-link arm with the shoulder at ${s.q1} degrees and the elbow bent ${s.q2} degrees">
      <line class="line" x1="130" y1="150" x2="${ex}" y2="${ey}"/><line class="line" x1="${ex}" y1="${ey}" x2="${hx}" y2="${hy}"/>
      <circle class="box" cx="130" cy="150" r="8"/><circle class="box" cx="${ex}" cy="${ey}" r="6"/><circle class="fill-accent" cx="${hx}" cy="${hy}" r="5"/>
      ${short && sent ? '<text class="dim" x="330" y="180">shortcut: no coupling, no velocity</text>' : ''}${table}</svg>`;
  };
  const status = $('#eot-status');
  const stale = () => { paint(false); status.textContent = 'Press Send the torques.'; status.className = 'status'; };
  for (const id of ids) $<HTMLInputElement>(`#eot-${id}`).addEventListener('input', () => { $(`#eot-${id}-out`).textContent = String(num(id)); stale(); });
  onSeg($('#eot-g'), (v) => { gravity = v === 'on'; stale(); });
  onSeg($('#eot-m'), (v) => { model = v as Move['model']; stale(); });
  stale();
  const pass = missions(el, 'eom-torques', tasks);
  $('#eot-go').addEventListener('click', () => {
    const s = read(), r = move(s);
    paint(true);
    const wrong = Math.max(Math.abs(r.got[0] - s.a1), Math.abs(r.got[1] - s.a2));
    status.textContent = `Shoulder ${f(r.tau[0])} N·m, elbow ${f(r.tau[1])} N·m. The arm then speeds up at ${f(r.got[0], 1)} and ${f(r.got[1], 1)} rad/s²; you wanted ${s.a1} and ${s.a2}.`;
    status.className = `status ${wrong > 0.05 ? 'bad' : 'good'}`;
    met(s).forEach(pass);
  });
}
