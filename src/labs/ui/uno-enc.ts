import { slider } from '../dom';
import { met, tasks } from '../goals/uno-enc';
import { EncoderRig } from '../logic/uno-enc';
import { chip, unoLab } from '../uno-view';
import hex_0 from '../../../lesson-code/encoders/uno_poll.hex?raw';
import code_0 from '../../../lesson-code/encoders/uno_poll.cpp?raw';
import hex_1 from '../../../lesson-code/encoders/uno_irq.hex?raw';
import code_1 from '../../../lesson-code/encoders/uno_irq.cpp?raw';

export default function mount(el: HTMLElement) {
  let speed = 200;
  unoLab<EncoderRig>(el, {
    lab: 'uno-enc',
    programs: [
      { id: 'poll', label: 'look every 2 ms', hex: hex_0, code: code_0 },
      { id: 'irq', label: 'interrupts', hex: hex_1, code: code_1 },
    ],
    controls: `${slider('ue-speed', 'Turning speed (counts a second)', -1500, 1500, 100, 200)}<div class="seg"><button type="button" id="ue-turn">Turn for 1 second</button></div>`,
    make: (p) => new EncoderRig(p.hex),
    wire($, rig, start) {
      $<HTMLInputElement>('#ue-speed').addEventListener('input', (e) => {
        speed = Number((e.target as HTMLInputElement).value);
        $('#ue-speed-out').textContent = String(speed);
      });
      $('#ue-turn').addEventListener('click', () => { rig().turn(speed); start(); });
    },
    draw: (r) => {
      const a = (r.true / 80) * 2 * Math.PI;
      return {
        height: 140,
        label: `The shaft is at ${r.true} counts; the program says ${r.position}`,
        svg: `${chip(140, [[40, 'pin 2'], [95, 'pin 3']])}<circle class="soft" cx="250" cy="68" r="48"/><path class="accent" d="M250 68 L${(250 + 42 * Math.sin(a)).toFixed(1)} ${(68 - 42 * Math.cos(a)).toFixed(1)}"/>
          <text x="330" y="55">really at ${r.true}</text><text x="330" y="85">program says ${r.position}</text>`,
      };
    },
    trace: { pins: [[2, 'A'], [3, 'B']], ms: 100 },
    says: (r) => (r.turning ? 'Turning.' : `Off by ${Math.abs(r.true - r.position)} counts.`),
    met: (r, program) => met({ program, speed: r.speed, turning: r.turning, true: r.true, position: r.position }),
    tasks,
  });
}
