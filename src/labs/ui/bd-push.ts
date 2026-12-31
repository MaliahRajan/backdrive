import { html, onSeg, seg, slider } from '../dom';
import { SMALL, WIDE, push, type Actuator } from '../logic/backdrivability';
import { scene } from '../scene';
import { met, tasks } from '../goals/bd-push';
import { missions, onAct } from '../missions';

/** The arm turned through `angle` radians from level, with a mark for how far the rotor has had to turn. */
function pushed(angle: number, ratio: number, locked: boolean) {
  const x = 210 + 70 * Math.cos(angle), y = 90 - 70 * Math.sin(angle);
  const turns = (angle * ratio) / (2 * Math.PI);
  return `<svg viewBox="0 0 320 180" role="img" aria-label="Joint turned ${angle.toFixed(2)} radians, motor rotor ${turns.toFixed(1)} turns">
    <rect class="soft" x="54" y="66" width="62" height="48" rx="8"/><circle class="box" cx="85" cy="90" r="19"/>
    <line class="line" x1="85" y1="90" x2="${(85 + 17 * Math.cos(angle * ratio)).toFixed(1)}" y2="${(90 - 17 * Math.sin(angle * ratio)).toFixed(1)}"/>
    <line class="line dash" x1="116" y1="90" x2="210" y2="90"/><text class="dim" x="163" y="106" text-anchor="middle">gears</text>
    <line class="accent" x1="210" y1="90" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke-width:8"/><circle class="box" cx="210" cy="90" r="9"/><circle class="fill-accent" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/>
    <text class="dim" x="85" y="134" text-anchor="middle">rotor: ${turns.toFixed(1)} turns</text>
    <text class="dim" x="312" y="174" text-anchor="end">${locked ? 'locked: it will not move' : angle ? 'your push turns it' : 'standing still'}</text></svg>`;
}

export default function mount(el: HTMLElement) {
  const $ = html(el, `${seg('bd-motor', 'Motor', [['wide', 'Wide motor'], ['small', 'Small motor']], 'small')}
    ${seg('bd-term', 'Motor wires', [['open', 'Open'], ['short', 'Shorted']], 'open')}
    ${slider('bd-n', 'Gear ratio N', 1, 300, 1, 200)}${slider('bd-eta', 'Forward gear efficiency (%)', 50, 98, 1, 70)}
    ${slider('bd-w', 'Speed (rad/s)', 0, 3, 0.1, 1)}${slider('bd-a', 'Acceleration (rad/s²)', 0, 20, 1, 0)}
    <div class="draw" id="bd-bars"></div><p class="status" role="status" id="bd-status"></p>`);
  const show = scene(el, $('#bd-bars'));
  let motor: Actuator = SMALL, shorted = false;
  const value = (id: string) => Number($<HTMLInputElement>(`#${id}`).value);
  const paint = () => {
    const a = { ...motor, N: value('bd-n'), eta: value('bd-eta') / 100 };
    const p = push(a, value('bd-w'), value('bd-a'), shorted);
    const locked = !Number.isFinite(p.total);
    const w = value('bd-w'), accel = value('bd-a'), ratio = a.N;
    // One second of pushing: it starts at the chosen speed and gains the chosen acceleration.
    show(1, (t) => pushed(locked ? 0 : w * t + (accel * t * t) / 2, ratio, locked));
    const parts: [string, number][] = [['friction', p.friction], ['damping', p.damping], ['inertia', p.inertia]];
    const scale = 340 / Math.max(1, ...parts.map(([, v]) => (locked ? 0 : v)));
    $('#bd-bars').innerHTML = `<svg viewBox="0 0 560 104" role="img" aria-label="Torque from friction, damping and inertia">${locked ? '<text x="280" y="56" text-anchor="middle">No push turns it: the gears are locked.</text>'
      : parts.map(([name, v], i) => `<text class="dim" x="84" y="${24 + i * 32}" text-anchor="end">${name}</text><rect class="soft" x="94" y="${10 + i * 32}" width="${(v * scale).toFixed(1)}" height="20" rx="3"/><text class="dim" x="${(102 + v * scale).toFixed(1)}" y="${24 + i * 32}">${v.toFixed(2)} N·m</text>`).join('')}</svg>`;
    const out = $('#bd-status');
    out.textContent = locked ? 'At 50% efficiency or less, this model says the output cannot drive the motor.'
      : `Push torque ${p.total.toFixed(2)} N·m, which is ${(p.total / 0.2).toFixed(1)} N at 0.2 m from the joint.`;
    out.className = `status ${locked ? 'bad' : p.total < 0.3 ? 'good' : ''}`;
  };
  for (const id of ['bd-n', 'bd-eta', 'bd-w', 'bd-a']) $<HTMLInputElement>(`#${id}`).addEventListener('input', (e) => { $(`#${id}-out`).textContent = (e.target as HTMLInputElement).value; paint(); });
  onSeg($('#bd-motor'), (v) => {
    motor = v === 'wide' ? WIDE : SMALL;
    for (const [id, n] of [['bd-n', motor.N], ['bd-eta', Math.round(motor.eta * 100)]] as const) {
      $<HTMLInputElement>(`#${id}`).value = String(n);
      $(`#${id}-out`).textContent = String(n);
    }
    paint();
  });
  onSeg($('#bd-term'), (v) => { shorted = v === 'short'; paint(); });
  paint();
  const pass = missions(el, 'bd-push', tasks);
  onAct(el, () => met({ motor: motor === WIDE ? 'wide' : 'small', shorted, n: value('bd-n'), eta: value('bd-eta'), speed: value('bd-w'), accel: value('bd-a') }).forEach(pass));
}
