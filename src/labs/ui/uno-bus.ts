import { onSeg, seg } from '../dom';
import { met, tasks } from '../goals/uno-bus';
import { BusRig } from '../logic/uno-bus';
import { chip, part, unoLab } from '../uno-view';
import hex_0 from '../../../lesson-code/serial-buses/uno_hello.hex?raw';
import code_0 from '../../../lesson-code/serial-buses/uno_hello.cpp?raw';
import hex_1 from '../../../lesson-code/serial-buses/uno_temp.hex?raw';
import code_1 from '../../../lesson-code/serial-buses/uno_temp.cpp?raw';
import hex_2 from '../../../lesson-code/serial-buses/uno_wrong.hex?raw';
import code_2 from '../../../lesson-code/serial-buses/uno_wrong.cpp?raw';
import hex_3 from '../../../lesson-code/serial-buses/uno_scan.hex?raw';
import code_3 from '../../../lesson-code/serial-buses/uno_scan.cpp?raw';

export default function mount(el: HTMLElement) {
  let monitor = 9600;
  let plugged = true;
  unoLab<BusRig>(el, {
    lab: 'uno-bus',
    programs: [
      { id: 'hello', label: 'say hello', hex: hex_0, code: code_0 },
      { id: 'temp', label: 'read sensor', hex: hex_1, code: code_1 },
      { id: 'wrong', label: 'wrong address', hex: hex_2, code: code_2 },
      { id: 'scan', label: 'scan the bus', hex: hex_3, code: code_3 },
    ],
    controls: `${seg('us-baud', 'Speed of the serial monitor', [['4800', '4800'], ['9600', '9600'], ['19200', '19200'], ['115200', '115200']], '9600')}
      <div class="seg"><button type="button" id="us-plug" aria-pressed="false">Unplug the sensor</button></div>`,
    make: (p) => {
      const r = new BusRig(p.hex);
      r.set(monitor, plugged);
      return r;
    },
    wire($, rig, start) {
      onSeg($('#us-baud'), (v) => { monitor = Number(v); rig().set(monitor, plugged); start(); });
      const plug = $('#us-plug');
      plug.addEventListener('click', () => {
        plugged = !plugged;
        plug.setAttribute('aria-pressed', String(!plugged));
        rig().set(monitor, plugged);
        start();
      });
    },
    draw: (r) => ({
      height: 140,
      label: r.plugged ? 'A temperature sensor is joined to the I2C pins' : 'The sensor is unplugged',
      svg: `${chip(140, [[40, 'TX (USB)'], [95, 'A4, A5: I2C']])}${part(200, 23, 170, `monitor: ${r.monitor}`, true)}
        ${part(200, 78, 170, r.plugged ? 'temperature sensor' : 'sensor unplugged', r.plugged)}`,
    }),
    serial: (r) => r.screen.slice(-400),
    says: (r) => (r.garbled ? 'The two ends disagree about the speed.' : `The monitor is set to ${r.monitor} baud.`),
    met: (r, program) => met({ program, garbled: r.garbled, temp: r.temp, silent: r.silent, found: r.found }),
    tasks,
  });
}
