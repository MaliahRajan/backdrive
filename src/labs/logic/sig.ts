/** The models behind the regulator, computer, pin and sampling labs. tests/unit/sig.test.ts checks them against lesson-code/. */

export const RAIL = 5, SWITCHING = 0.85, LINEAR_DROPOUT = 2, SWITCH_DROPOUT = 0.5;
export type Kind = 'linear' | 'switching';
export interface Reg { kind: Kind; vin: number; load: number }
/** Output voltage, heat in the regulator (W), current from the battery (A) and efficiency. Example parts. */
export function regulate({ kind, vin, load }: Reg) {
  const vout = Math.max(0, Math.min(RAIL, vin - (kind === 'linear' ? LINEAR_DROPOUT : SWITCH_DROPOUT)));
  const out = vout * load;
  const input = kind === 'linear' ? vin * load : out / SWITCHING;
  return { vout, heat: input - out, amps: input / vin, efficiency: input ? out / input : 0 };
}

export const RESET_BELOW = 4.63;
export interface Sag { emf: number; ohms: number; start: number; dropout: number }
/** Battery and rail voltage while two motors, each drawing `start` amps, set off together. */
export function sag({ emf, ohms, start, dropout }: Sag) {
  const battery = Math.max(0, emf - 2 * start * ohms);
  const rail = Math.max(0, Math.min(RAIL, battery - dropout));
  return { battery, rail, reset: rail < RESET_BELOW - 1e-9 };
}

export interface Job { board: 'mcu' | 'sbc'; job: 'motors' | 'vision'; period: number; busy: boolean }
export const LOOPS = 1000;
/** Made-up timings, in ms. Run 1000 loops and count those that finish after the next one was due. */
export function jitter({ board, job, period, busy }: Job) {
  const work = board === 'mcu' ? (job === 'motors' ? 0.2 : 400) : job === 'motors' ? 0.05 : 30;
  let x = 1, missed = 0, worst = 0;
  const next = () => (x = (x * 75 + 74) % 65537) / 65537;
  const lates: number[] = [];
  for (let i = 0; i < LOOPS; i++) {
    const a = next(), b = next();
    let late = 0.01;
    if (board === 'sbc') late = a < (busy ? 0.05 : 0.01) ? b * (busy ? 20 : 4) : b * 0.1;
    lates.push(late);
    worst = Math.max(worst, late);
    if (work + late > period) missed++;
  }
  return { work, missed, worst, lates };
}

export const PIN_V = 3.3, PIN_LIMIT = 0.016, LED_V = 2, PIN_OHMS = 25, MOTOR_OHMS = 3, MOTOR_NEEDS = 0.1;
export interface Pin { load: 'led' | 'motor'; ohms: number }
/** A crude pin: 3.3 V behind 25 Ω (an assumed value), driving an example LED or motor through a resistor. */
export function pinCurrent({ load, ohms }: Pin) {
  const amps = (PIN_V - (load === 'led' ? LED_V : 0)) / (PIN_OHMS + ohms + (load === 'motor' ? MOTOR_OHMS : 0));
  return { amps, over: amps > PIN_LIMIT, works: amps >= (load === 'led' ? 0.001 : MOTOR_NEEDS) };
}

export const FLICKER_HZ = 50;
export interface Pwm { duty: number; hz: number }
/** `duty` in percent. Times in ms. */
export function pwm({ duty, hz }: Pwm) {
  const period = 1000 / hz;
  return { period, on: (period * duty) / 100, average: (PIN_V * duty) / 100, value: Math.round((255 * duty) / 100), blinks: hz < FLICKER_HZ && duty > 0 && duty < 100 };
}

export const VREF = 3.3;
export interface Adc { battery: number; top: number; bottom: number; bits: number }
/** `top` and `bottom` are the divider's resistors in kilohms. */
export function adc({ battery, top, bottom, bits }: Adc) {
  const pin = (battery * bottom) / (top + bottom);
  const steps = 2 ** bits;
  const reading = Math.min(steps - 1, Math.floor((pin / VREF) * steps));
  return { pin, reading, over: pin > VREF + 1e-9, shown: ((reading * VREF) / steps) * ((top + bottom) / bottom), step: (VREF / steps) * ((top + bottom) / bottom) };
}

/** The frequency a sine at `f` Hz seems to have when it is read `rate` times a second. */
export const apparent = (f: number, rate: number) => Math.abs(f - Math.round(f / rate) * rate);
/** One second of readings of a cosine. */
export const readings = (f: number, rate: number): [number, number][] =>
  Array.from({ length: Math.floor(rate) + 1 }, (_, i) => [i / rate, Math.cos((2 * Math.PI * f * i) / rate)]);
