import { html, slider } from '../dom';
import { arm, LIMIT, SHOULDER, STALL, type Pose } from '../logic/asm-arm';
import { met, tasks } from '../goals/asm-arm-load';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `${slider('aal-q1', 'Shoulder angle from level (degrees)', -90, 180, 5, 90)}${slider('aal-q2', 'Elbow angle from the upper link (degrees)', -90, 90, 5, 0)}
    ${slider('aal-g', 'Payload at the tip (grams)', 0, 200, 10, 50)}
    <div class="draw" id="aal-view"></div>
    <p><button class="btn dark small" type="button" id="aal-go">Command this pose</button></p>
    <p class="status" role="status" id="aal-status">Choose a pose, then command it.</p>`);
  const pass = missions(el, 'asm-arm-load', tasks);
  const value = (name: string) => Number($<HTMLInputElement>(`#aal-${name}`).value);
  const read = (): Pose => ({ q1: value('q1'), q2: value('q2'), grams: value('g') });
  const paint = () => {
    const s = arm(read());
    const X = (x: number) => 200 + x * 1000, Y = (y: number) => 200 - y * 1000, table = Y(-SHOULDER);
    $('#aal-view').innerHTML = `<svg viewBox="0 0 540 390" role="img" aria-label="The arm with its tip ${(s.tip.x * 100).toFixed(0)} cm out and ${((s.tip.y + SHOULDER) * 100).toFixed(0)} cm above the table">
      <line class="line" x1="20" x2="520" y1="${table}" y2="${table}"/><rect class="box" x="180" y="${Y(0)}" width="40" height="${table - Y(0)}"/>
      <path class="${s.hits ? 'second' : 'accent'}" d="M${X(0)} ${Y(0)}L${X(s.elbow.x).toFixed(1)} ${Y(s.elbow.y).toFixed(1)}L${X(s.tip.x).toFixed(1)} ${Y(s.tip.y).toFixed(1)}"/>
      <circle class="box" cx="${X(0)}" cy="${Y(0)}" r="7"/><circle class="box" cx="${X(s.elbow.x).toFixed(1)}" cy="${Y(s.elbow.y).toFixed(1)}" r="6"/>
      <circle class="fill-ink" cx="${X(s.tip.x).toFixed(1)}" cy="${Y(s.tip.y).toFixed(1)}" r="5"/>
      <text class="dim" x="420" y="${table + 18}">table</text></svg>`;
  };
  for (const name of ['q1', 'q2', 'g']) $<HTMLInputElement>(`#aal-${name}`).addEventListener('input', () => {
    $(`#aal-${name}-out`).textContent = String(value(name));
    const out = $('#aal-status'); out.className = 'status'; out.textContent = 'Changed. Command the pose to check it.';
    paint();
  });
  $('#aal-go').addEventListener('click', () => {
    const p = read(), s = arm(p), out = $('#aal-status');
    const percent = (t: number) => `${t.toFixed(3)} N·m (${Math.round((Math.abs(t) / STALL) * 100)}% of stall)`;
    out.className = `status ${s.hits || s.over ? 'bad' : 'good'}`;
    out.textContent = `Shoulder ${percent(s.shoulderTorque)}, elbow ${percent(s.elbowTorque)}. Limit ${LIMIT.toFixed(3)} N·m.${s.hits ? ' The arm would hit the table.' : ''}${s.over ? ' Over the holding limit.' : ''}${!s.hits && !s.over ? ' Within the limit and clear.' : ''}`;
    met(p).forEach(pass);
  });
  paint();
}
