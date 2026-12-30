import { met, tasks } from '../goals/uno-blink';
import { BlinkRig } from '../logic/uno-blink';
import { text } from '../logic/uno';
import { chip, led, part, unoLab } from '../uno-view';
import hex_0 from '../../../lesson-code/firmware/uno_delay.hex?raw';
import code_0 from '../../../lesson-code/firmware/uno_delay.cpp?raw';
import hex_1 from '../../../lesson-code/firmware/uno_millis.hex?raw';
import code_1 from '../../../lesson-code/firmware/uno_millis.cpp?raw';
import hex_2 from '../../../lesson-code/firmware/uno_stuck.hex?raw';
import code_2 from '../../../lesson-code/firmware/uno_stuck.cpp?raw';
import hex_3 from '../../../lesson-code/firmware/uno_watchdog.hex?raw';
import code_3 from '../../../lesson-code/firmware/uno_watchdog.cpp?raw';

export default function mount(el: HTMLElement) {
  unoLab<BlinkRig>(el, {
    lab: 'uno-blink',
    programs: [
      { id: 'delay', label: 'delay()', hex: hex_0, code: code_0 },
      { id: 'millis', label: 'the clock', hex: hex_1, code: code_1 },
      { id: 'stuck', label: 'sensor wait', hex: hex_2, code: code_2 },
      { id: 'watchdog', label: 'with watchdog', hex: hex_3, code: code_3 },
    ],
    controls: `<div class="seg"><button type="button" id="ub-press">Press the button for 0.3 s</button><button type="button" id="ub-plug" aria-pressed="false">Unplug the sensor</button></div>`,
    make: (p) => new BlinkRig(p.hex),
    wire($, rig, start) {
      const plug = $('#ub-plug');
      $('#ub-press').addEventListener('click', () => { rig().press(); start(); });
      plug.addEventListener('click', () => {
        const off = plug.getAttribute('aria-pressed') !== 'true';
        plug.setAttribute('aria-pressed', String(off));
        rig().plug(!off);
        start();
      });
      // A fresh board has its sensor plugged in.
      for (const id of ['#uno-blink-program', '#uno-blink-reset']) $(id).addEventListener('click', () => plug.setAttribute('aria-pressed', 'false'));
    },
    draw: (r) => ({
      height: 180,
      label: `LED on pin 13 is ${r.uno.mode(13) === 'high' ? 'on' : 'off'}`,
      svg: `${chip(180, [[40, 'pin 13'], [95, 'pin 2'], [150, 'pin 4']])}${led(216, 40, r.uno.mode(13) === 'high', '')}<text x="240" y="45">LED</text>
        ${part(200, 78, 130, 'button')}${part(200, 133, 130, r.unplugged ? 'sensor: out' : 'sensor: ready', !r.unplugged)}
        <text x="360" y="100">seen ${r.seen} · missed ${r.missed}</text><text x="360" y="155">watchdog resets ${r.uno.resets}</text>`,
    }),
    trace: { pins: [[13, 'pin 13']], ms: 4000 },
    serial: (r) => text(r.uno),
    says: (r, p) => (r.still > 2000 ? 'The LED has stopped changing: the program is stuck.' : p === 'watchdog' && r.uno.resets ? `The watchdog has reset the board ${r.uno.resets} times.` : `Running. Presses seen: ${r.seen}, missed: ${r.missed}.`),
    met: (r, program) => met({ program, seen: r.seen, missed: r.missed, unplugged: r.unplugged, still: r.still, resets: r.uno.resets, recovered: r.recovered }),
    tasks,
  });
}
