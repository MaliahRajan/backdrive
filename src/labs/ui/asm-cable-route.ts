import { html, slider } from '../dom';
import { LOOP_LIMIT, span, sweep, type Route } from '../logic/asm-route';
import { met, tasks } from '../goals/asm-cable-route';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('asr-h', 'Cable height above the joint axis (mm, negative is below)', -25, 25, 5, 20)}
    ${slider('asr-a', 'Fixed tie, distance from the joint (mm)', 20, 60, 5, 40)}${slider('asr-b', 'Moving tie, distance from the joint (mm)', 20, 60, 5, 40)}
    ${slider('asr-length', 'Cable length between the ties (mm)', 40, 160, 2, 100)}${slider('asr-angle', 'Look at joint angle (degrees)', -90, 90, 5, 0)}
    <div class="draw" id="asr-view"></div>
    <p><button class="btn dark small" type="button" id="asr-go">Sweep the joint</button></p>
    <p class="status" role="status" id="asr-status">Choose a route, then sweep from −90° to 90°.</p>`);
  const pass = missions(el, 'asm-cable-route', tasks);
  const value = (name: string) => Number($<HTMLInputElement>(`#asr-${name}`).value);
  const read = (): Route => ({ h: value('h'), a: value('a'), b: value('b'), length: value('length') });
  const paint = () => {
    const r = read(), angle = value('angle'), t = (angle * Math.PI) / 180;
    const X = (x: number) => 270 + x * 2, Y = (y: number) => 140 - y * 2;
    const A = [X(-r.a), Y(r.h)], B = [X(r.b * Math.cos(t) - r.h * Math.sin(t)), Y(r.b * Math.sin(t) + r.h * Math.cos(t))];
    const gap = span(r, angle), tight = gap > r.length;
    // The loop is drawn as a curve below the straight line between the ties.
    const sag = tight ? 0 : Math.sqrt(Math.max(0, r.length ** 2 - gap ** 2)) * 0.75;
    const dx = B[0]! - A[0]!, dy = B[1]! - A[1]!, n = Math.hypot(dx, dy) || 1;
    const C = [(A[0]! + B[0]!) / 2 - (dy / n) * sag, (A[1]! + B[1]!) / 2 + (dx / n) * sag];
    $('#asr-view').innerHTML = `<svg viewBox="0 0 540 300" role="img" aria-label="Joint at ${angle} degrees. The ties are ${gap.toFixed(0)} mm apart and the cable is ${r.length} mm long.">
      <line class="line" x1="${X(-75)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(0)}"/>
      <line class="line" x1="${X(0)}" y1="${Y(0)}" x2="${X(62 * Math.cos(t))}" y2="${Y(62 * Math.sin(t))}"/>
      <circle class="box" cx="${X(0)}" cy="${Y(0)}" r="7"/>
      <path class="${tight ? 'second' : 'accent'}" d="M${A[0]} ${A[1]}Q${C[0]!.toFixed(1)} ${C[1]!.toFixed(1)} ${B[0]!.toFixed(1)} ${B[1]!.toFixed(1)}"/>
      <circle class="fill-ink" cx="${A[0]}" cy="${A[1]}" r="5"/><circle class="fill-ink" cx="${B[0]!.toFixed(1)}" cy="${B[1]!.toFixed(1)}" r="5"/>
      <text class="dim" x="10" y="290">${tight ? 'Cable pulled tight' : `Ties ${gap.toFixed(0)} mm apart`}</text></svg>`;
  };
  for (const name of ['h', 'a', 'b', 'length', 'angle']) $<HTMLInputElement>(`#asr-${name}`).addEventListener('input', () => {
    $(`#asr-${name}-out`).textContent = String(value(name));
    if (name !== 'angle') { const s = $('#asr-status'); s.className = 'status'; s.textContent = 'Changed. Sweep again.'; }
    paint();
  });
  $('#asr-go').addEventListener('click', () => {
    const r = read(), s = sweep(r), out = $('#asr-status');
    const bad = s.tight || s.loop > LOOP_LIMIT;
    out.className = `status ${bad ? 'bad' : 'good'}`;
    out.textContent = `The ties move from ${s.narrowest.toFixed(0)} to ${s.widest.toFixed(0)} mm apart. ${s.tight ? 'The cable is shorter than the widest gap, so it is pulled tight.' : `Never tight. The largest loop bows out ${s.loop.toFixed(0)} mm${s.loop > LOOP_LIMIT ? ', more than 30 mm, so it can catch.' : '.'}`}`;
    met(r).forEach(pass);
  });
  paint();
}
