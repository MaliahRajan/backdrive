/** The pictures above the electronics labs: the part or robot that each chart is about.
 *  Each takes the lab's own numbers and returns the SVG at one moment; `scene()` plays them. */

const svg = (label: string, body: string) => `<svg viewBox="0 0 320 180" role="img" aria-label="${label}">${body}</svg>`;
const n = (v: number) => v.toFixed(1);
const text = (x: number, y: number, s: string, cls = 'dim', anchor = 'middle') => `<text class="${cls}" x="${n(x)}" y="${n(y)}" text-anchor="${anchor}">${s}</text>`;
const rect = (x: number, y: number, w: number, h: number, cls = 'box', r = 6) => `<rect class="${cls}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}"/>`;
const line = (x1: number, y1: number, x2: number, y2: number, cls = 'line') => `<line class="${cls}" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`;
const dot = (x: number, y: number, r: number, cls = 'fill-accent') => `<circle class="${cls}" cx="${n(x)}" cy="${n(y)}" r="${r}"/>`;
/** A wheel turned by `turns` revolutions. */
const wheel = (x: number, y: number, r: number, turns: number) => {
  const a = turns * Math.PI * 2;
  return `${dot(x, y, r, 'box')}${line(x, y, x + r * Math.cos(a), y + r * Math.sin(a))}${dot(x, y, 2, 'fill-ink')}`;
};

/** A light that pulses while the picture waits for the learner. */
const waiting = (x: number, y: number, t: number) => dot(x, y, Number((2.5 + 2.5 * Math.abs(Math.sin(t * 5))).toFixed(2)));

/** A robot running on its pack: `left` is the share of charge remaining. */
export function runtime(left: number, turns: number, over: boolean, note: string) {
  return svg(`A robot whose battery is ${Math.round(left * 100)} per cent full${over ? ', asked for more current than its rating' : ''}`, `
    ${line(20, 150, 300, 150, 'axis')}${rect(60, 80, 200, 46, 'soft', 10)}${wheel(100, 132, 18, turns)}${wheel(220, 132, 18, turns)}
    ${rect(90, 50, 120, 30, over ? 'soft' : 'box', 4)}${rect(210, 58, 6, 14, 'box', 1)}${rect(93, 53, 114 * Math.max(0, left), 24, 'fill-accent', 2)}
    ${text(150, 40, `battery ${Math.round(left * 100)}%`)}${over ? text(300, 100, 'too much!', 't-accent', 'end') : ''}${text(160, 172, note)}`);
}

/** A regulator between battery and computer; the wavy lines are its heat. */
export function regulator(heat: number, ok: boolean, on: boolean, t: number) {
  const waves = on ? Math.min(7, Math.ceil(heat)) : 0;
  const wave = (i: number) => {
    const x = 160 + (i - (waves - 1) / 2) * 14, up = (t * 20 + i * 5) % 12;
    return `<path class="accent" d="M${n(x)} ${n(70 - up)}q-6 -9 0 -18t0 -18"/>`;
  };
  return svg(on ? `The regulator gives off ${heat.toFixed(2)} watts of heat and the computer is ${ok ? 'running' : 'short of voltage'}` : 'A battery, a regulator and a computer, not yet powered', `
    ${rect(14, 90, 64, 48)}${text(46, 119, 'battery', '')}${line(78, 114, 122, 114)}${rect(122, 84, 76, 60, 'soft')}${text(160, 119, 'regulator', '')}
    ${line(198, 114, 236, 114)}${rect(236, 90, 72, 48)}${text(272, 112, 'computer', '')}${dot(272, 126, 5, on && ok ? 'fill-accent' : 'box')}
    ${Array.from({ length: waves }, (_, i) => wave(i)).join('')}${on ? '' : waiting(160, 40, t)}${text(160, 166, !on ? 'press Power up' : `${heat.toFixed(2)} W of heat`)}`);
}

/** A robot setting off: its computer's light goes out if the supply dips below the reset line. */
export function setOff(battery: number, reset: boolean, ran: boolean, t: number) {
  const moving = ran && t > 0.5, down = moving && reset;
  const x = moving && !reset ? Math.min(90, (t - 0.5) * 60) : 0;
  return svg(!ran ? 'A robot standing still, motors off' : reset ? 'The motors start and the robot’s computer restarts' : 'The motors start and the robot drives off', `
    ${line(10, 150, 310, 150, 'axis')}<g transform="translate(${n(x)} 0)">${rect(30, 86, 150, 42, 'soft', 8)}${wheel(62, 134, 16, x / 100)}${wheel(148, 134, 16, x / 100)}
    ${rect(48, 50, 114, 36)}${text(105, 73, down ? 'restarting…' : 'computer on', down ? 't-accent' : '')}${text(105, 112, `${battery.toFixed(1)} V`, '')}</g>
    ${ran ? '' : waiting(105, 40, t)}${text(160, 26, !ran ? 'press Start the motors' : moving ? (reset ? 'the supply dipped too far' : 'the supply held') : 'motors starting')}`);
}

/** A battery, two resistors and the pin between them. */
export function divider(battery: number, top: number, bottom: number, pin: number, ran: boolean, over: boolean, t: number) {
  // The divider draws a little current all the time: charge drifts down through both resistors.
  const flow = [0, 1, 2].map((i) => dot(130, 20 + 144 * ((t / 3 + i / 3) % 1), 3)).join('');
  return svg(`A ${battery} volt battery, ${top} kilohms over ${bottom} kilohms, with the pin in the middle${ran ? `, at ${pin.toFixed(2)} volts` : ''}`, `
    ${rect(16, 60, 56, 70)}${text(44, 92, 'battery', '')}${text(44, 112, `${battery} V`)}${line(44, 60, 44, 20)}${line(44, 20, 130, 20)}${line(130, 20, 130, 34)}
    ${rect(116, 34, 28, 42, 'soft', 3)}${text(152, 60, `${top} kΩ`, 'dim', 'start')}${line(130, 76, 130, 104)}${rect(116, 104, 28, 42, 'soft', 3)}${text(152, 130, `${bottom} kΩ`, 'dim', 'start')}
    ${line(130, 146, 130, 164)}${line(130, 164, 44, 164)}${line(44, 164, 44, 130)}${line(130, 90, 232, 90)}${dot(130, 90, 4, 'fill-ink')}${flow}
    ${rect(232, 66, 74, 48, ran && over ? 'soft' : 'box')}${text(269, 88, 'pin', '')}${text(269, 106, ran ? `${pin.toFixed(2)} V` : '?', ran && over ? 't-accent' : 'dim')}
    ${ran && over ? text(269, 140, 'damaged!', 't-accent') : ''}`);
}

/** A board's pin, a resistor and an LED or a motor. */
export function pinLoad(load: 'led' | 'motor', ohms: number, amps: number, over: boolean, works: boolean, ran: boolean, t: number) {
  const lit = ran && works;
  const part = load === 'led'
    ? `${lit ? `<circle class="fill-accent" cx="252" cy="80" r="30" opacity="${Math.min(0.5, amps * 25).toFixed(2)}"/>` : ''}${dot(252, 80, 17, lit ? 'fill-accent' : 'box')}${text(252, 126, 'LED')}`
    : `${wheel(252, 80, 28, lit ? t * Math.min(2, amps * 8) : 0)}${text(252, 126, lit ? 'motor turning' : 'motor still')}`;
  return svg(`A pin joined through ${ohms} ohms to ${load === 'led' ? 'an LED' : 'a motor'}${ran ? `, ${(amps * 1000).toFixed(1)} milliamps` : ''}`, `
    ${rect(14, 50, 70, 70, ran && over ? 'soft' : 'box')}${text(49, 82, 'board', '')}${text(49, 100, ran ? '3.3 V' : 'pin off')}
    ${line(84, 80, 118, 80)}${rect(118, 68, 62, 24, 'soft', 3)}${text(149, 58, `${ohms} Ω`)}${line(180, 80, 224, 80)}${part}
    ${line(252, 134, 252, 154)}${line(252, 154, 49, 154)}${line(49, 154, 49, 120)}
    ${ran && over ? text(49, 34, 'over 16 mA!', 't-accent') : ''}${ran ? '' : `${waiting(49, 62, t)}${text(160, 24, 'press Switch the pin on')}`}`);
}

/** A lamp and a motor on a PWM pin, shown ten times slower than real. */
export function pwmLoad(duty: number, hz: number, blinks: boolean, ran: boolean, t: number) {
  const high = ran && duty > 0 && ((t * hz) / 10) % 1 < duty / 100;
  const glow = !ran ? 0 : blinks ? (high ? 1 : 0) : duty / 100;
  return svg(!ran ? 'A lamp and a motor, switched off' : `A lamp ${blinks ? 'blinking' : `glowing at ${duty} per cent`} and a motor driven at ${duty} per cent duty`, `
    ${dot(90, 84, 36, 'box')}<circle class="fill-accent" cx="90" cy="84" r="36" opacity="${glow.toFixed(2)}"/>${text(90, 142, 'lamp')}
    ${wheel(232, 84, 36, ran ? t * (duty / 100) : 0)}${text(232, 142, 'motor, through a driver')}
    ${ran ? '' : waiting(160, 44, t)}${text(160, 24, !ran ? 'press Run the pin' : blinks ? 'blinking, shown 10 times slower' : 'too fast to see it switch')}`);
}

/** An arm that wobbles: dashed is where it is, solid is where the last reading says it is. */
export function wobble(f: number, rate: number, ran: boolean, t: number) {
  const s = t / 8; // shown eight times slower than real
  const at = (time: number) => 0.6 * Math.cos(2 * Math.PI * f * time);
  const arm = (a: number, cls: string, extra = '') => `<line class="${cls}" x1="70" y1="90" x2="${n(70 + 150 * Math.cos(a))}" y2="${n(90 - 150 * Math.sin(a))}"${extra}/>`;
  return svg(ran ? `A wobbling arm and what ${rate} readings a second see of it` : 'A wobbling arm, not yet recorded', `
    ${rect(48, 100, 44, 56, 'soft')}${line(20, 156, 300, 156, 'axis')}${ran ? arm(at(Math.floor(s * rate + 1e-9) / rate), 'accent', ' style="stroke-width:8"') : ''}
    ${arm(at(s), 'line dash')}${dot(70, 90, 9, 'box')}${text(312, 20, 'dashed: the arm', 'dim', 'end')}${ran ? text(312, 38, 'solid: the readings', 'dim', 'end') : text(312, 38, 'press Record', 'dim', 'end')}
    ${text(160, 174, 'shown 8 times slower')}`);
}

/** A robot driving at 0.5 m/s: the shaded strip is how far it goes unsteered in its latest start. */
export function blind(worst: number, board: 'mcu' | 'sbc', ran: boolean, t: number) {
  const mm = worst * 0.5, x = 40 + ((t * 60 + 1e-6) % 180), gap = Math.min(100, mm * 8);
  return svg(!ran ? 'A robot driving, its loops not yet timed' : `At the worst late start of ${worst.toFixed(2)} milliseconds the robot travels ${mm.toFixed(1)} millimetres unsteered`, `
    ${line(10, 120, 310, 120, 'axis')}<g transform="translate(${n(x - 40)} 0)">${rect(20, 72, 76, 30, 'soft')}${wheel(38, 108, 12, x / 75)}${wheel(78, 108, 12, x / 75)}
    ${rect(30, 50, 56, 22)}${text(58, 65, board === 'mcu' ? 'small chip' : 'computer', '')}</g>
    ${ran ? `${rect(160, 134, Math.max(1, gap), 10, 'fill-accent', 1)}${text(160, 162, `worst case: ${mm.toFixed(1)} mm unsteered at 0.5 m/s`)}` : text(160, 162, 'press Run 1000 loops')}`);
}

/** Two boards and one data wire: the bit on the wire now, and what the receiver has read so far. */
export function uart(bits: number[] | null, read: number[], t: number) {
  const k = bits ? Math.min(9, Math.floor(t * 3)) : -1;
  const bit = bits ? bits[k]! : 1;
  return svg(bits ? `Bit ${k + 1} of ten crosses the wire` : 'A sender and a receiver joined by one data wire and ground', `
    ${rect(14, 54, 80, 60)}${text(54, 89, 'sender', '')}${rect(226, 54, 80, 60)}${text(266, 89, 'receiver', '')}
    ${line(94, 72, 226, 72)}${line(94, 100, 226, 100, 'axis')}${text(160, 116, 'ground')}
    ${bits ? `${dot(94 + 132 * ((t * 3) % 1 || (t >= 10 / 3 ? 1 : 0)), 72, 9, bit ? 'fill-accent' : 'box')}${text(160, 40, `on the wire: ${bit}`, '')}` : text(160, 40, 'press Send the byte')}
    ${bits ? text(160, 150, `read so far: ${read.slice(0, k + 1).join(' ')}`, '') : waiting(266, 104, t)}`);
}

/** The board and modules on the two bus wires, each bringing its own pull-up resistors. */
export function i2cBus(board: number, modules: number, state: 'untested' | 'good' | 'bad', t: number) {
  const x = (i: number) => 92 + i * 44;
  const pull = (px: number) => `${line(px, 30, px, 40)}${rect(px - 5, 40, 10, 22, 'soft', 2)}${line(px, 62, px, 90)}`;
  const chip = (i: number) => `${line(x(i), 90, x(i), 124)}${rect(x(i) - 19, 124, 38, 30)}${text(x(i), 143, `${i + 1}`, '')}${pull(x(i) + 10)}`;
  return svg(`A controller and ${modules} module${modules === 1 ? '' : 's'} on a shared wire${state === 'good' ? ', working' : state === 'bad' ? ', failing' : ''}`, `
    ${line(20, 30, 310, 30, 'axis')}${text(20, 22, '3.3 V', 'dim', 'start')}${line(20, 90, 310, 90)}${rect(8, 124, 62, 30, 'soft')}${text(39, 143, 'board', '')}${line(39, 90, 39, 124)}
    ${board ? pull(52) : ''}${Array.from({ length: modules }, (_, i) => chip(i)).join('')}
    ${state === 'good' ? dot(70 + ((t * 120) % 230), 90, 6) : ''}${state === 'bad' ? text(160, 108, 'data lost', 't-accent') : ''}
    ${state === 'untested' ? waiting(16, 112, t) : ''}${text(160, 174, state === 'untested' ? 'press Test the bus' : 'one wire of two; boxes 1 up: modules')}`);
}

/** A cable running past a motor whose noise reaches it, to a receiver. */
export function cable(wiring: 'single' | 'flat' | 'twisted', amp: number, errors: number | null, t: number) {
  const wire = (phase: number, cls: string) => {
    const y = (x: number) => (wiring === 'single' ? 120 : wiring === 'flat' ? 112 + phase * 20 : 122 + (phase ? -1 : 1) * 8 * Math.sin(x / 9));
    return `<path class="${cls}" d="${Array.from({ length: 81 }, (_, i) => 60 + i * 2.5).map((x, i) => `${i ? 'L' : 'M'}${n(x)} ${n(y(x))}`).join('')}"/>`;
  };
  const zap = (i: number) => {
    const x = 126 + i * 34, len = amp * 9 * (0.7 + 0.3 * Math.sin(t * 9 + i * 2));
    return `<path class="second" d="M${x} 58l6 ${n(len / 3)}l-9 ${n(len / 3)}l6 ${n(len / 3)}"/>`;
  };
  return svg(`${wiring === 'single' ? 'One signal wire' : wiring === 'flat' ? 'Two wires lying apart' : 'A twisted pair'} beside a motor with ${amp} volts of noise${errors === null ? '' : `, ${errors} bits wrong`}`, `
    ${rect(126, 14, 68, 40, 'soft')}${text(160, 39, 'motor', '')}${amp > 0 ? [0, 1, 2].map(zap).join('') : ''}
    ${rect(8, 100, 52, 44)}${text(34, 127, 'send', '')}${rect(260, 100, 52, 44)}${text(286, 127, 'read', '')}
    ${wire(0, 'accent')}${wiring === 'single' ? '' : wire(1, 'line')}${dot(60 + ((t * 100) % 200), wiring === 'flat' ? 112 : 120, 4, 'fill-ink')}
    ${text(160, 170, errors === null ? 'press Send' : errors ? `${errors} bits wrong` : 'every bit arrived', errors ? 't-accent' : 'dim')}`);
}

/** Three nodes on a pair of wires, one identifier bit at a time. */
export function nodes(sent: number[][] | null, lostAt: (number | null)[], bus: number[], t: number) {
  const k = sent ? Math.min(10, Math.floor(t * 3)) : -1;
  const names = ['left wheel', 'right wheel', 'battery'];
  const node = (i: number) => {
    const x = 56 + i * 104, out = sent && lostAt[i] !== null && k > lostAt[i]!;
    return `${line(x, 74, x, 112)}${rect(x - 46, 30, 92, 44, out ? 'box' : 'soft')}${text(x, 48, names[i]!, out ? 'dim' : '')}${text(x, 66, !sent ? 'ready' : out ? 'listening' : `sends ${sent[i]![k]}`, out ? 'dim' : '')}`;
  };
  return svg(sent ? `Identifier bit ${k + 1}: the bus reads ${bus[k]}` : 'Three nodes joined to the same pair of wires', `
    ${line(10, 112, 310, 112)}${line(10, 124, 310, 124)}${[0, 1, 2].map(node).join('')}
    ${sent ? '' : waiting(160, 164, t)}${text(160, 152, sent ? `bit ${k + 1} of 11: the bus reads ${bus[k]}` : 'press All three start at once', sent ? '' : 'dim')}`);
}

/** The board between its supply and the things wired to it. */
export function hat(power: string, imu: string, servo: string, i2s: string, on: boolean, t: number) {
  const volts = { '': 'no supply', '3': '3.7 V', '5': '5 V', '7': '7.4 V', '36': '36 V' }[power] ?? '';
  const live = on && (power === '5' || power === '7'), burnt = on && power === '36', hurt = on && power === '7' && servo === 'uart';
  const link = (x1: number, y1: number, x2: number, y2: number, joined: boolean, works: boolean) =>
    `${line(x1, y1, x2, y2, joined ? 'line' : 'line dash')}${live && works ? dot(x1 + (x2 - x1) * ((t * 0.8) % 1), y1 + (y2 - y1) * ((t * 0.8) % 1), 4) : ''}`;
  return svg(`A robot board with ${volts}${on ? ', switched on' : ', switched off'}${hurt ? ', servo being damaged' : burnt ? ', board destroyed' : ''}`, `
    ${rect(8, 68, 66, 44)}${text(41, 87, 'supply', '')}${text(41, 104, volts)}${link(74, 90, 118, 90, power !== '', true)}
    ${rect(118, 62, 84, 56, 'soft')}${text(160, 94, burnt ? 'burnt!' : 'board', burnt ? 't-accent' : '')}
    ${rect(126, 8, 68, 30)}${text(160, 27, 'Pi', '')}${link(160, 62, 160, 38, true, true)}
    ${rect(246, 24, 66, 34)}${text(279, 45, 'IMU', '')}${link(202, 72, 246, 42, imu !== '', imu === 'i2c')}
    ${rect(246, 74, 66, 34, hurt ? 'soft' : 'box')}${text(279, 95, hurt ? '7.4 V!' : 'servo', hurt ? 't-accent' : '')}${link(202, 90, 246, 90, servo !== '', servo === 'uart' && !hurt)}
    ${rect(246, 124, 66, 34)}${text(279, 145, 'sound', '')}${link(202, 108, 246, 140, i2s !== '', i2s === 'i2s')}
    ${on ? '' : waiting(160, 108, t)}${text(100, 172, on ? (live ? 'moving dots: working links' : 'no working supply') : 'dashed: not connected')}`);
}
