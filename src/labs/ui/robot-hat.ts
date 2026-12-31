import { hat } from '../el-scene';
import { scene } from '../scene';
import { html } from '../dom';

const rows = [
  { id: 'power', label: 'Motor connector power', options: [['', 'not connected'], ['3', '3.7 V cell'], ['5', '5 V supply'], ['7', '2-cell pack (7.4 V)'], ['36', '36 V supply']] },
  { id: 'imu', label: 'IMU link to the Pi', options: [['', 'not connected'], ['i2c', 'I²C'], ['uart', 'servo serial line'], ['usb', 'USB']] },
  { id: 'servo', label: 'Servo data link', options: [['', 'not connected'], ['uart', 'UART through bus driver'], ['gpio', 'one GPIO per servo'], ['i2c', 'I²C']] },
  { id: 'i2s', label: 'Audio link', options: [['', 'not connected'], ['i2s', 'I²S'], ['i2c', 'I²C only']] },
] as const;
import { met, tasks } from '../goals/robot-hat';
import { missions } from '../missions';

export default function mount(el: HTMLElement) {
  const $ = html(el, `
    <div class="lab-cols">
      ${rows.map((r) => `<label>${r.label}<br><select id="hat-${r.id}">${r.options.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`).join('')}
    </div>
    <p><button class="btn dark small" type="button" id="hat-on">Switch on</button></p>
    <ul class="rows" id="hat-log" aria-live="polite"></ul>`);
  const v = (id: string) => $<HTMLSelectElement>(`#hat-${id}`).value;
  const pass = missions(el, 'robot-hat', tasks);
  const show = scene(el, $('#hat-log'));
  const picture = (on: boolean) => {
    const [p, m, s, a] = [v('power'), v('imu'), v('servo'), v('i2s')];
    show(3, (t) => hat(p, m, s, a, on, t));
  };
  for (const r of rows) $(`#hat-${r.id}`).addEventListener('change', () => picture(false));
  picture(false);
  $('#hat-on').addEventListener('click', () => {
    picture(true);
    const out: [boolean, string][] = [];
    const volts = v('power');
    met({ power: volts, imu: v('imu'), servo: v('servo'), i2s: v('i2s') }).forEach(pass);
    if (!volts) out.push([false, 'Nothing lights up. The board takes its power from the motor connector.']);
    else if (volts === '3') out.push([false, '3.7 V is below the board’s 5 to 28 V input range.']);
    else if (volts === '36') out.push([false, '36 V is above the 28 V limit. On a real board you would now be shopping for a new one.']);
    else out.push([true, 'Power is within the board’s 5 to 28 V range. The regulators start.']);
    if (volts === '7') out.push([false, 'The board is fine, but XL330 servos are rated 3.7 to 6 V. The same connector feeds them, so this pack is too much.']);
    if (volts === '5' || volts === '7') {
      out.push([v('imu') === 'i2c', v('imu') === 'i2c' ? 'IMU answers on the I²C bus.' : 'IMU is silent. On this board it speaks I²C.']);
      if (volts === '7' && v('servo') === 'uart') out.push([false, 'Do not switch on with XL330 servos plugged in: 7.4 V is above their 6 V limit and can damage them.']);
      else out.push([v('servo') === 'uart', v('servo') === 'uart' ? 'Servos answer: one shared serial bus, each with its own ID.' : v('servo') === 'gpio' ? 'Smart servos ignore plain GPIO pulses. They expect serial packets.' : 'No servo replies. DYNAMIXEL servos talk over a serial bus.']);
      out.push([v('i2s') === 'i2s', v('i2s') === 'i2s' ? 'Audio plays: samples travel over I²S.' : 'No sound. I²C can configure the codec, but the samples need I²S.']);
    }
    $('#hat-log').replaceChildren(...out.map(([ok, text]) => {
      const li = document.createElement('li');
      li.className = `status ${ok ? 'good' : 'bad'}`;
      li.textContent = `${ok ? '✓' : '✗'} ${text}`;
      return li;
    }));
  });
}
