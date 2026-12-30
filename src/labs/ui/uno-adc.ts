import { slider } from '../dom';
import { met, tasks } from '../goals/uno-adc';
import { AdcRig } from '../logic/uno-adc';
import { text } from '../logic/uno';
import { chip, part, unoLab } from '../uno-view';
import hex_0 from '../../../lesson-code/analogue-signals/uno_read.hex?raw';
import code_0 from '../../../lesson-code/analogue-signals/uno_read.cpp?raw';
import hex_1 from '../../../lesson-code/analogue-signals/uno_intmath.hex?raw';
import code_1 from '../../../lesson-code/analogue-signals/uno_intmath.cpp?raw';

export default function mount(el: HTMLElement) {
  let volts = 1;
  unoLab<AdcRig>(el, {
    lab: 'uno-adc',
    programs: [
      { id: 'read', label: 'read the knob', hex: hex_0, code: code_0 },
      { id: 'intmath', label: 'whole-number volts', hex: hex_1, code: code_1 },
    ],
    controls: `${slider('ua-volts', 'Knob voltage (V)', 0, 5, 0.01, 1)}<div class="seg"><button type="button" id="ua-loose" aria-pressed="false">Pull the wire loose</button></div>`,
    make: (p) => new AdcRig(p.hex, volts),
    wire($, rig, start) {
      const loose = $('#ua-loose');
      const isLoose = () => loose.getAttribute('aria-pressed') === 'true';
      $<HTMLInputElement>('#ua-volts').addEventListener('input', (e) => {
        volts = Number((e.target as HTMLInputElement).value);
        $('#ua-volts-out').textContent = String(volts);
        rig().set(volts, isLoose());
        start();
      });
      loose.addEventListener('click', () => {
        loose.setAttribute('aria-pressed', String(!isLoose()));
        rig().set(volts, isLoose());
        start();
      });
      for (const id of ['#uno-adc-program', '#uno-adc-reset']) $(id).addEventListener('click', () => loose.setAttribute('aria-pressed', 'false'));
    },
    draw: (r) => ({
      height: 80,
      label: r.loose ? 'The wire to A0 is loose' : `The knob puts ${r.volts} volts on A0`,
      svg: `${chip(80, [])}<path class="line ${r.loose ? 'dash' : ''}" d="M104 40 H${r.loose ? 170 : 200}"/><text class="dim" x="112" y="34">A0</text>
        ${part(200, 23, 190, r.loose ? 'knob: not connected' : `knob: ${r.volts} V`, !r.loose)}`,
    }),
    serial: (r) => text(r.uno, Math.max(0, r.uno.ms - 1200)).split('\n').slice(1, -1).join('\n'),
    says: (r) => (r.loose ? `The readings have spread over ${r.spread} steps.` : r.reading < 0 ? 'Waiting for the first reading.' : `The converter reads ${r.reading} of 1023.`),
    met: (r, program) => met({ program, volts: r.volts, loose: r.loose, reading: r.reading, shown: r.shown, spread: r.spread }),
    tasks,
  });
}
