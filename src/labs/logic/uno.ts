/** An Arduino Uno's chip, run from a compiled .hex file by avr8js. No page code here, so tests run it too. */
import {
  adcConfig, AVRADC, AVRClock, AVRIOPort, AVRTimer, AVRTWI, AVRUSART, AVRWatchdog, avrInstruction, clockConfig, CPU, PinState,
  portBConfig, portCConfig, portDConfig, timer0Config, timer1Config, timer2Config, twiConfig, usart0Config, watchdogConfig,
} from 'avr8js';

export const HZ = 16_000_000;
const PER_MS = HZ / 1000;

export type Mode = 'low' | 'high' | 'input' | 'pullup';
export interface Change { t: number; pin: number; high: boolean }
/** A part on the I2C bus: does it answer at this address, and what does it send. */
export interface Bus { answers: (address: number) => boolean; read: () => number }

export function parseHex(hex: string): Uint16Array {
  const bytes = new Uint8Array(0x8000);
  for (const line of hex.split('\n')) {
    if (line[0] !== ':' || line.slice(7, 9) !== '00') continue;
    const n = parseInt(line.slice(1, 3), 16);
    const at = parseInt(line.slice(3, 7), 16);
    for (let i = 0; i < n; i++) bytes[at + i] = parseInt(line.slice(9 + i * 2, 11 + i * 2), 16);
  }
  return new Uint16Array(bytes.buffer);
}

/** Pins 0-7 are port D, 8-13 port B, 14-19 (A0-A5) port C. */
const where = (pin: number) => (pin < 8 ? ([0, pin] as const) : pin < 14 ? ([1, pin - 8] as const) : ([2, pin - 14] as const));

export class Uno {
  /** Serial text as sent, with the time each character left. */
  sent: { t: number; code: number }[] = [];
  changes: Change[] = [];
  resets = 0;
  /** How many times each pin has gone high. */
  rises: number[] = [];
  baud = 0;
  bus: Bus = { answers: () => false, read: () => 0xff };
  analog = [0, 0, 0, 0, 0, 0];
  private inputs = new Map<number, boolean>();
  private program: Uint16Array;
  private cpu!: CPU;
  private ports!: AVRIOPort[];
  private adc!: AVRADC;
  private base = 0;
  private rebooting = false;
  private events: { at: number; fn: () => void }[] = [];
  private level: boolean[] = [];

  constructor(hex: string) {
    this.program = parseHex(hex);
    this.boot();
  }

  /** Simulated milliseconds since power-on. A reset does not set it back. */
  get ms() { return (this.base + this.cpu.cycles) / PER_MS; }

  private boot() {
    const cpu = (this.cpu = new CPU(this.program));
    this.ports = [portDConfig, portBConfig, portCConfig].map((c) => new AVRIOPort(cpu, c));
    new AVRTimer(cpu, timer0Config);
    new AVRTimer(cpu, timer1Config);
    new AVRTimer(cpu, timer2Config);
    this.adc = new AVRADC(cpu, adcConfig);
    this.adc.channelValues.splice(0, 6, ...this.analog);
    const usart = new AVRUSART(cpu, usart0Config, HZ);
    usart.onByteTransmit = (code) => {
      this.baud = usart.baudRate;
      this.sent.push({ t: this.ms, code });
      if (this.sent.length > 6000) this.sent.splice(0, 2000);
    };
    const twi = new AVRTWI(cpu, twiConfig, HZ);
    twi.eventHandler = {
      start: () => twi.completeStart(),
      stop: () => twi.completeStop(),
      connectToSlave: (address) => twi.completeConnect(this.bus.answers(address)),
      writeByte: () => twi.completeWrite(true),
      readByte: () => twi.completeRead(this.bus.read()),
    };
    new AVRWatchdog(cpu, watchdogConfig, new AVRClock(cpu, HZ, clockConfig));
    // The watchdog calls reset(); a fresh chip is simpler and truer than a half-reset one.
    cpu.reset = () => { this.rebooting = true; };
    this.ports.forEach((port, i) => port.addListener(() => {
      const first = [0, 8, 14][i]!;
      for (let bit = 0; bit < (i === 0 ? 8 : 6); bit++) this.note(first + bit, port.pinState(bit) === PinState.High);
    }));
    for (const [pin, high] of this.inputs) this.drive(pin, high);
  }

  private note(pin: number, high: boolean) {
    if ((this.level[pin] ?? false) === high) return;
    this.level[pin] = high;
    if (high) this.rises[pin] = (this.rises[pin] ?? 0) + 1;
    this.changes.push({ t: this.ms, pin, high });
    if (this.changes.length > 6000) this.changes.splice(0, 2000);
  }

  mode(pin: number): Mode {
    const [p, bit] = where(pin);
    const state = this.ports[p]!.pinState(bit);
    return state === PinState.High ? 'high' : state === PinState.Low ? 'low' : state === PinState.InputPullUp ? 'pullup' : 'input';
  }

  private drive(pin: number, high: boolean) {
    const [p, bit] = where(pin);
    this.ports[p]!.setPin(bit, high);
  }

  /** What the world outside puts on a pin. */
  setInput(pin: number, high: boolean) {
    this.inputs.set(pin, high);
    this.drive(pin, high);
  }

  setAnalog(channel: number, volts: number) {
    this.analog[channel] = volts;
    this.adc.channelValues[channel] = volts;
  }

  /** Call `fn` after `ms` of simulated time. */
  after(ms: number, fn: () => void) {
    const at = this.base + this.cpu.cycles + Math.max(1, Math.round(ms * PER_MS));
    let i = this.events.length;
    while (i > 0 && this.events[i - 1]!.at > at) i--;
    this.events.splice(i, 0, { at, fn });
  }

  run(ms: number) {
    const end = this.base + this.cpu.cycles + Math.round(ms * PER_MS);
    while (this.base + this.cpu.cycles < end) {
      const next = Math.min(end, this.events[0]?.at ?? end);
      const cpu = this.cpu;
      const stop = next - this.base;
      while (cpu.cycles < stop && !this.rebooting) {
        avrInstruction(cpu);
        cpu.tick();
      }
      if (this.rebooting) {
        this.rebooting = false;
        this.resets++;
        this.base += cpu.cycles;
        for (const pin of this.level.keys()) this.note(pin, false);
        this.boot();
      }
      while (this.events.length && this.events[0]!.at <= this.base + this.cpu.cycles) this.events.shift()!.fn();
    }
  }

  /** The share of the last `ms` for which a pin was high. */
  duty(pin: number, ms: number) {
    const from = Math.max(0, this.ms - ms);
    let high = this.level[pin] ?? false;
    let at = this.ms;
    let on = 0;
    for (let i = this.changes.length - 1; i >= 0 && at > from; i--) {
      const c = this.changes[i]!;
      if (c.pin !== pin) continue;
      if (high) on += at - Math.max(c.t, from);
      at = c.t;
      high = !c.high;
    }
    if (high && at > from) on += at - from;
    return on / (this.ms - from || 1);
  }
}

/** A repeatable stand-in for chance: numbers from 0 to 1. */
export const noise = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export const text = (uno: Uno, from = 0) => String.fromCharCode(...uno.sent.filter((s) => s.t >= from).map((s) => s.code));
/** Whole lines only: the last one may still be on its way. */
export const lines = (uno: Uno, from = 0) => text(uno, from).split('\n').slice(0, -1);

/** The text a serial monitor shows when it is set to `monitor` baud and the chip sends at `baud`. */
export function received(codes: number[], baud: number, monitor: number): string {
  // Within a few per cent the two still agree.
  if (!baud || Math.abs(monitor - baud) / baud < 0.04) return String.fromCharCode(...codes);
  const bits = codes.flatMap((c) => [0, ...Array.from({ length: 8 }, (_, i) => (c >> i) & 1), 1]);
  const width = 1 / baud;
  const step = 1 / monitor;
  const at = (t: number) => bits[Math.floor(t / width)] ?? 1;
  let out = '';
  let t = 0;
  const end = bits.length * width;
  while (t < end) {
    if (at(t) === 1) { t += Math.min(width, step) / 4; continue; }
    let code = 0;
    for (let i = 0; i < 8; i++) code |= at(t + (1.5 + i) * step) << i;
    out += code === 10 || (code >= 32 && code < 127) ? String.fromCharCode(code) : '·';
    t += 9.5 * step;
  }
  return out;
}
