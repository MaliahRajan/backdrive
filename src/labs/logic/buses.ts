/** Models behind the UART and I²C labs. tests/unit/buses.test.ts checks them against lesson-code/serial-buses/. */

export const BAUDS = [9600, 19200, 38400, 57600, 115200];

/** One UART frame with 8 data bits, no parity and one stop bit: start, data (low bit first), stop. */
export const frame = (byte: number) => [0, ...Array.from({ length: 8 }, (_, i) => (byte >> i) & 1), 1];

/** The level of the sender's wire `t` seconds after the start bit begins. It rests high afterwards. */
export const level = (byte: number, baud: number, t: number) => frame(byte)[Math.floor(t * baud)] ?? 1;

export interface Received { value: number; framing: boolean; times: number[]; samples: number[] }

/** A simplified receiver: from the falling edge it reads the middle of each of ten bit times by its own clock. */
export function receive(byte: number, txBaud: number, rxBaud: number): Received {
  const times = Array.from({ length: 10 }, (_, k) => (k + 0.5) / rxBaud);
  const samples = times.map((t) => level(byte, txBaud, t));
  const value = samples.slice(1, 9).reduce((sum, bit, i) => sum + bit * 2 ** i, 0);
  return { value, framing: samples[0] !== 0 || samples[9] !== 1, times, samples };
}

export const SUPPLY = 3.3, LOW = 0.4, SINK_MA = 3, MODULE_OHMS = 4700;
/** Longest rise time allowed, in nanoseconds, by clock speed (the defaults Linux assumes). */
export const RISE_LIMIT: Record<number, number> = { 100000: 1000, 400000: 300 };

export interface I2cBus { board: number; modules: number; pf: number; speed: number }
/** Pull-ups in parallel. Returns Infinity when there are none. */
export const pullOhms = (board: number, modules: number) => 1 / ((board ? 1 / board : 0) + modules / MODULE_OHMS);

export function i2c({ board, modules, pf, speed }: I2cBus) {
  const ohms = pullOhms(board, modules);
  // Time for a resistor to charge the wire from 30 % to 70 % of the supply.
  const rise = Math.log(0.7 / 0.3) * ohms * pf * 1e-12 * 1e9;
  const sink = ((SUPPLY - LOW) / ohms) * 1000;
  const none = !Number.isFinite(ohms);
  return { ohms, rise, sink, none, slow: !none && rise > RISE_LIMIT[speed]!, strong: sink > SINK_MA };
}
