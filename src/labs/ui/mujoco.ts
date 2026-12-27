import { css, html, onSeg, reducedMotion, seg, slider } from '../dom';
import { defaults, energy, step, type Integrator, type State } from '../logic/pendulum';
import { met, tasks } from '../goals/mujoco';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <canvas width="640" height="320" role="img" aria-label="A swinging pendulum and a chart of its energy over time"></canvas>
    ${seg('pm-int', 'Integrator', [['euler', 'Explicit Euler'], ['semi-implicit', 'Semi-implicit Euler'], ['rk4', 'RK4']], 'euler')}
    ${slider('pm-dt', 'Timestep (s)', 0.001, 0.05, 0.001, 0.02)}
    ${slider('pm-damp', 'Damping', 0, 1, 0.05, 0)}
    <div class="row"><button class="btn small" type="button" id="pm-reset">Drop again</button><button class="btn small" type="button" id="pm-pause" aria-pressed="false">Pause</button></div>
    <p class="status" role="status" id="pm-status"></p>`);
  const canvas = $<HTMLCanvasElement>('canvas');
  const ctx = canvas.getContext('2d')!;
  const p = { ...defaults, dt: 0.02 };
  let kind: Integrator = 'euler';
  let s: State, e0 = 1, t = 0, trace: number[] = [], paused = reducedMotion(), seen = true;
  const pass = missions(el, 'mujoco', tasks);

  function reset() {
    s = { q: 1.9, v: 0 };
    e0 = energy(s, p);
    t = 0;
    trace = [1];
    draw();
  }
  function advance(seconds: number) {
    const n = Math.max(1, Math.round(seconds / p.dt));
    for (let i = 0; i < n; i++) s = step(s, p, kind);
    t += n * p.dt;
    trace.push(energy(s, p) / e0);
    if (trace.length > 300) trace.shift();
  }
  function draw() {
    const ink = css('--ink'), orange = css('--orange'), muted = css('--ink-3');
    ctx.clearRect(0, 0, 640, 320);
    const cx = 160, cy = 160, r = 120;
    const x = cx + r * Math.sin(s.q), y = cy + r * Math.cos(s.q);
    ctx.lineWidth = 2;
    ctx.strokeStyle = muted;
    ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = orange; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
    // energy chart: 1.0 is the energy at release
    const top = Math.max(2, ...trace);
    const Y = (v: number) => 290 - (v / top) * 250;
    ctx.strokeStyle = muted; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(340, 40); ctx.lineTo(340, 290); ctx.lineTo(620, 290); ctx.stroke();
    ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(340, Y(1)); ctx.lineTo(620, Y(1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = muted; ctx.font = '12px monospace';
    ctx.fillText('energy ÷ energy at release', 340, 28);
    ctx.fillText('1.0', 596, Y(1) - 6);
    ctx.fillText(`t = ${t.toFixed(1)} s`, 340, 308);
    ctx.strokeStyle = orange; ctx.lineWidth = 2.5; ctx.beginPath();
    trace.forEach((v, i) => (i ? ctx.lineTo(340 + i * (280 / 299), Y(v)) : ctx.moveTo(340, Y(v))));
    ctx.stroke();

    const ratio = energy(s, p) / e0;
    met({ kind, dt: p.dt, damping: p.damping, t, ratio }).forEach(pass);
    const status = $('#pm-status');
    const [cls, msg] = ratio > 1.25 ? ['bad', `Energy is ${ratio.toFixed(2)}× what you started with. Nothing is pushing the pendulum: the simulator invented it.`]
      : p.damping > 0 && ratio > 1 ? ['', `Damping removes energy, but the integrator is adding it faster: ${ratio.toFixed(2)}× the starting value.`]
      : p.damping > 0 ? ['good', `Damping is removing energy, as friction would. ${Math.round(ratio * 100)}% is left.`]
      : Math.abs(ratio - 1) < 0.08 ? ['good', `Energy is holding near its starting value (${ratio.toFixed(2)}×).`]
      : ['', `Energy is drifting: ${ratio.toFixed(2)}× the starting value.`];
    status.className = `status ${cls}`;
    if (status.textContent !== msg && Math.round(t * 30) % 10 === 0) status.textContent = msg;
  }

  let last = 0, acc = 0;
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!paused && seen) {
      acc += dt;
      if (acc >= p.dt) { advance(acc); acc = 0; draw(); }
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(([e]) => (seen = e!.isIntersecting)).observe(el);

  const bind = (id: string, fn: (v: number) => void) =>
    $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      $(`#${id}-out`).textContent = String(v);
      fn(v);
      reset();
    });
  bind('pm-dt', (v) => (p.dt = v));
  bind('pm-damp', (v) => (p.damping = v));
  onSeg($('#pm-int'), (v) => { kind = v as Integrator; reset(); });
  const pause = $<HTMLButtonElement>('#pm-pause');
  const setPause = (v: boolean) => { paused = v; pause.textContent = v ? 'Play' : 'Pause'; pause.setAttribute('aria-pressed', String(v)); };
  pause.addEventListener('click', () => setPause(!paused));
  $('#pm-reset').addEventListener('click', () => { reset(); setPause(false); });
  setPause(paused);
  reset();
  requestAnimationFrame(frame);
}
