import { slider } from '../dom';
import { met, tasks } from '../goals/uno-servo';
import { ServoRig } from '../logic/uno-servo';
import { text } from '../logic/uno';
import { chip, part, unoLab } from '../uno-view';
import hex_0 from '../../../lesson-code/steppers-servos/uno_angle.hex?raw';
import code_0 from '../../../lesson-code/steppers-servos/uno_angle.cpp?raw';
import hex_1 from '../../../lesson-code/steppers-servos/uno_half.hex?raw';
import code_1 from '../../../lesson-code/steppers-servos/uno_half.cpp?raw';
import hex_2 from '../../../lesson-code/steppers-servos/uno_wide.hex?raw';
import code_2 from '../../../lesson-code/steppers-servos/uno_wide.cpp?raw';

export default function mount(el: HTMLElement) {
  let knob = 50;
  unoLab<ServoRig>(el, {
    lab: 'uno-servo',
    programs: [
      { id: 'angle', label: 'knob to angle', hex: hex_0, code: code_0 },
      { id: 'half', label: 'something is off', hex: hex_1, code: code_1 },
      { id: 'wide', label: 'wider pulses', hex: hex_2, code: code_2 },
    ],
    controls: slider('uv-knob', 'Knob on A0 (%)', 0, 100, 1, 50),
    make: (p) => new ServoRig(p.hex, knob),
    wire($, rig, start) {
      $<HTMLInputElement>('#uv-knob').addEventListener('input', (e) => {
        knob = Number((e.target as HTMLInputElement).value);
        $('#uv-knob-out').textContent = String(knob);
        rig().knob(knob);
        start();
      });
    },
    draw: (r) => {
      const a = ((r.angle - 90) * Math.PI) / 180;
      return {
        height: 150,
        label: `The servo is at ${r.angle} degrees${r.stalled ? ', pushing against its stop' : ''}`,
        svg: `${chip(150, [[75, 'pin 9']])}${part(200, 80, 100, 'servo', true)}<path class="accent" d="M250 80 L${(250 + 62 * Math.sin(a)).toFixed(1)} ${(80 - 62 * Math.cos(a)).toFixed(1)}"/>
          <text x="330" y="70">pulse ${r.pulse} µs</text><text x="330" y="100">angle ${r.angle}°</text>${r.stalled ? '<text class="t-accent" x="330" y="130">against the stop</text>' : ''}`,
      };
    },
    trace: { pins: [[9, 'pin 9']], ms: 60 },
    serial: (r) => text(r.uno, Math.max(0, r.uno.ms - 700)).split('\n').slice(1, -1).join('\n'),
    says: (r) => (r.stalled ? 'The servo is being told to go past its end. A real one would buzz, heat up and may break.' : `Pulse ${r.pulse} µs, angle ${r.angle}°.`),
    met: (r, program) => met({ program, knobAt: r.knobAt, angle: r.angle, stalled: r.stalled, settled: r.settled }),
    tasks,
  });
}
