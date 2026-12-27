import { html, slider } from '../dom';
import { mjcf, solve, type Leg } from '../logic/leg';
import { met, tasks } from '../goals/robot-model';
import { missions, onAct } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <div class="lab-cols">
      <div>
        ${slider('lg-thigh', 'Thigh (m)', 0.03, 0.12, 0.005, 0.07)}
        ${slider('lg-shin', 'Shin (m)', 0.03, 0.12, 0.005, 0.07)}
        ${slider('lg-hip', 'Hip angle (°)', -90, 90, 1, -25)}
        ${slider('lg-knee', 'Knee command (°)', -90, 150, 1, 50)}
        ${slider('lg-kmin', 'Knee min (°)', -90, 0, 5, -90)}
        ${slider('lg-kmax', 'Knee max (°)', 5, 150, 5, 90)}
      </div>
      <svg class="stage" viewBox="-160 -40 320 300" role="img" aria-label="Side view of a two joint leg">
        <rect x="-50" y="-30" width="100" height="30" rx="8" class="ink" stroke-width="2"/>
        <line id="lg-a" stroke="#3D3BF3" stroke-width="12" stroke-linecap="round"/>
        <line id="lg-b" class="ink" stroke-width="9" stroke-linecap="round"/>
        <circle r="7" cx="0" cy="0" class="ink" stroke-width="3"/><circle id="lg-k" r="7" class="ink" stroke-width="3"/>
        <circle id="lg-f" r="6" fill="#3D3BF3"/>
        <text x="0" y="250" text-anchor="middle" id="lg-foot"></text>
      </svg>
    </div>
    <p class="status" role="status" id="lg-status"></p>
    <pre class="astro-code" tabindex="0" aria-label="MJCF for this leg"><code id="lg-xml"></code></pre>`);
  const v = (id: string) => Number($<HTMLInputElement>(`#lg-${id}`).value);
  function paint() {
    const leg: Leg = { thigh: v('thigh'), shin: v('shin'), hip: v('hip'), knee: v('knee'), kneeMin: v('kmin'), kneeMax: v('kmax') };
    const s = solve(leg);
    const px = (p: { x: number; z: number }) => [p.x * 1000, -p.z * 1000] as const;
    const [kx, ky] = px(s.knee), [fx, fy] = px(s.foot);
    const set = (id: string, a: Record<string, number>) => Object.entries(a).forEach(([k, n]) => $(id).setAttribute(k, String(n)));
    set('#lg-a', { x1: 0, y1: 0, x2: kx, y2: ky });
    set('#lg-b', { x1: kx, y1: ky, x2: fx, y2: fy });
    set('#lg-k', { cx: kx, cy: ky });
    set('#lg-f', { cx: fx, cy: fy });
    $('#lg-foot').textContent = `foot x ${s.foot.x.toFixed(3)} m, z ${s.foot.z.toFixed(3)} m`;
    const clamped = s.kneeAngle !== leg.knee;
    const status = $('#lg-status');
    status.className = `status ${clamped ? 'bad' : 'good'}`;
    status.textContent = clamped ? `You asked for ${leg.knee}°, but the joint range stops the knee at ${s.kneeAngle}°.` : 'The command is inside the joint range.';
    $('#lg-xml').textContent = mjcf(leg);
    for (const id of ['thigh', 'shin', 'hip', 'knee', 'kmin', 'kmax']) $(`#lg-${id}-out`).textContent = String(v(id));
  }
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', paint));
  paint();
  const pass = missions(el, 'robot-model', tasks);
  onAct(el, () => met({ thigh: v('thigh'), shin: v('shin'), hip: v('hip'), knee: v('knee'), kneeMin: v('kmin'), kneeMax: v('kmax') }).forEach(pass));
}
