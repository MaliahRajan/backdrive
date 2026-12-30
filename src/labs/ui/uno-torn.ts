import { slider } from '../dom';
import { met, tasks } from '../goals/uno-torn';
import { TornRig } from '../logic/uno-torn';
import { text } from '../logic/uno';
import { chip, part, unoLab } from '../uno-view';
import hex_0 from '../../../lesson-code/interrupts-timers/uno_unsafe.hex?raw';
import code_0 from '../../../lesson-code/interrupts-timers/uno_unsafe.cpp?raw';
import hex_1 from '../../../lesson-code/interrupts-timers/uno_safe.hex?raw';
import code_1 from '../../../lesson-code/interrupts-timers/uno_safe.cpp?raw';
import hex_2 from '../../../lesson-code/interrupts-timers/uno_slow.hex?raw';
import code_2 from '../../../lesson-code/interrupts-timers/uno_slow.cpp?raw';

export default function mount(el: HTMLElement) {
  let rate = 2000;
  unoLab<TornRig>(el, {
    lab: 'uno-torn',
    programs: [
      { id: 'unsafe', label: 'no protection', hex: hex_0, code: code_0 },
      { id: 'safe', label: 'protected copy', hex: hex_1, code: code_1 },
      { id: 'slow', label: 'slow handler', hex: hex_2, code: code_2 },
    ],
    controls: slider('ut-rate', 'Pulses each second on pin 2', 1000, 20000, 1000, 2000),
    make: (p) => new TornRig(p.hex, rate),
    wire($, _rig, _start, restart) {
      $<HTMLInputElement>('#ut-rate').addEventListener('input', (e) => {
        rate = Number((e.target as HTMLInputElement).value);
        $('#ut-rate-out').textContent = String(rate);
        restart();
      });
    },
    draw: (r) => ({
      height: 80,
      label: `${r.sent} pulses sent, ${r.handled} handled`,
      svg: `${chip(80, [[40, 'pin 2']])}${part(200, 23, 130, 'pulses in', true)}<text x="350" y="36">sent ${r.sent}</text><text x="350" y="56">handled ${r.handled}</text>`,
    }),
    serial: (r) => [...r.torn.slice(-4), ...text(r.uno, Math.max(0, r.uno.ms - 2000)).split('\n').filter((l) => l.startsWith('count')).slice(-4)].join('\n'),
    says: (r) => (r.torn.length ? `${r.torn.length} torn readings so far.` : `No torn reading so far. Pulses lost: ${r.lost}.`),
    met: (r, program) => met({ program, rate: r.rate, ms: r.uno.ms, torn: r.torn.length, lost: r.lost }),
    tasks,
  });
}
