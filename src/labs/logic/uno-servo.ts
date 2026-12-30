import { Uno } from './uno';

export class ServoRig {
  uno: Uno;
  knobAt = 0;
  private since = 0;

  constructor(hex: string, knob = 50) {
    this.uno = new Uno(hex);
    this.knob(knob);
  }

  knob(percent: number) {
    this.knobAt = percent;
    this.since = this.uno.ms;
    this.uno.setAnalog(0, (percent / 100) * 5);
  }

  /** The length of the last whole pulse on pin 9, in microseconds. */
  get pulse() {
    const c = this.uno.changes;
    let fall = -1;
    for (let i = c.length - 1; i >= 0; i--) {
      if (c[i]!.pin !== 9) continue;
      if (!c[i]!.high) fall = c[i]!.t;
      else if (fall >= 0) return Math.round((fall - c[i]!.t) * 1000);
    }
    return 0;
  }
  /** A typical hobby servo: 1000 µs is one end, 2000 µs the other. */
  get angle() { return this.pulse ? Math.round(Math.min(180, Math.max(0, (this.pulse - 1000) * 0.18))) : 90; }
  get stalled() { return this.pulse > 0 && (this.pulse < 950 || this.pulse > 2050); }
  get settled() { return this.uno.ms - this.since >= 300; }
  run(ms: number) { this.uno.run(ms); }
}
