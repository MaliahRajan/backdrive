import { lines, received, Uno } from './uno';

export class BusRig {
  uno: Uno;
  plugged = true;
  monitor = 9600;
  private since = 0;

  constructor(hex: string) {
    this.uno = new Uno(hex);
    // An invented temperature sensor at address 0x48 that sends whole degrees.
    this.uno.bus = { answers: (a) => this.plugged && a === 0x48, read: () => 23 };
  }

  set(monitor: number, plugged: boolean) {
    this.monitor = monitor;
    this.plugged = plugged;
    this.since = this.uno.ms;
  }

  /** What the monitor shows. */
  get screen() { return received(this.uno.sent.map((s) => s.code), this.uno.baud, this.monitor); }
  private got(line: RegExp) { return this.monitor === 9600 && lines(this.uno, this.since).slice(1).some((l) => line.test(l)); }
  get garbled() { return this.monitor !== 9600 && this.uno.sent.filter((s) => s.t >= this.since).length >= 12; }
  get temp() { return this.got(/^temp 23$/); }
  get silent() { return this.got(/^no answer$/); }
  get found() { return this.got(/^found 0x48$/); }
  run(ms: number) { this.uno.run(ms); }
}
