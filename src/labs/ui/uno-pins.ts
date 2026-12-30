import { slider } from '../dom';
import { met, tasks } from '../goals/uno-pins';
import { PinsRig } from '../logic/uno-pins';
import { text } from '../logic/uno';
import { chip, led, part, unoLab } from '../uno-view';
import hex_0 from '../../../lesson-code/gpio-pwm/uno_floating.hex?raw';
import code_0 from '../../../lesson-code/gpio-pwm/uno_floating.cpp?raw';
import hex_1 from '../../../lesson-code/gpio-pwm/uno_pullup.hex?raw';
import code_1 from '../../../lesson-code/gpio-pwm/uno_pullup.cpp?raw';
import hex_2 from '../../../lesson-code/gpio-pwm/uno_fade.hex?raw';
import code_2 from '../../../lesson-code/gpio-pwm/uno_fade.cpp?raw';

export default function mount(el: HTMLElement) {
  let knob = 50;
  unoLab<PinsRig>(el, {
    lab: 'uno-pins',
    programs: [
      { id: 'floating', label: 'button, no pull-up', hex: hex_0, code: code_0 },
      { id: 'pullup', label: 'button, pull-up', hex: hex_1, code: code_1 },
      { id: 'fade', label: 'knob and PWM', hex: hex_2, code: code_2 },
    ],
    controls: `<div class="seg"><button type="button" id="up-button" aria-pressed="false">Hold the button down</button></div>${slider('up-knob', 'Knob on A0 (%)', 0, 100, 1, 50)}`,
    make: (p) => new PinsRig(p.hex, knob),
    wire($, rig, start) {
      const button = $('#up-button');
      button.addEventListener('click', () => {
        const down = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(down));
        rig().button(down);
        start();
      });
      for (const id of ['#uno-pins-program', '#uno-pins-reset']) $(id).addEventListener('click', () => button.setAttribute('aria-pressed', 'false'));
      $<HTMLInputElement>('#up-knob').addEventListener('input', (e) => {
        knob = Number((e.target as HTMLInputElement).value);
        $('#up-knob-out').textContent = String(knob);
        rig().knob(knob);
        start();
      });
    },
    draw: (r) => {
      const duty = Math.round(r.duty * 100);
      return {
        height: 180,
        label: `LED on pin 13 is ${r.led ? 'on' : 'off'}; pin 9 is on ${duty} per cent of the time`,
        svg: `${chip(180, [[40, 'pin 13'], [95, 'pin 2'], [150, 'pin 9']])}${led(216, 40, r.led, '')}<text x="240" y="45">LED</text>
          ${part(200, 78, 150, r.down ? 'button: pressed' : 'button: up', r.down)}
          <circle class="box" cx="216" cy="150" r="13"/><circle class="fill-accent" cx="216" cy="150" r="13" opacity="${r.duty.toFixed(2)}"/><text x="240" y="155">LED on pin 9: on ${duty}%</text>`,
      };
    },
    trace: { pins: [[13, 'pin 13'], [9, 'pin 9']], ms: 100 },
    serial: (r) => text(r.uno),
    says: (r, p) => (p === 'fade' ? `Pin 9 is on ${Math.round(r.duty * 100)}% of the time.` : `The button is ${r.down ? 'pressed' : 'up'} and the LED is ${r.led ? 'on' : 'off'}.`),
    met: (r, program) => met({ program, down: r.down, presses: r.presses, flickers: r.flickers, quiet: r.quiet, led: r.led, duty: r.duty, settled: r.settled }),
    tasks,
  });
}
