import { noise, Uno } from './uno';

export class PinsRig {
  uno: Uno;
  down = false;
  presses = 0;
  private since = 0;
  private chance = noise(7);

  constructor(hex: string, knob = 50) {
    this.uno = new Uno(hex);
    this.knob(knob);
    this.uno.setInput(2, true);
    this.wobble();
  }

  /** With nothing holding it, the pin picks up whatever is around: here, random levels. */
  private wobble() {
    if (this.down) this.uno.setInput(2, false);
    else if (this.uno.mode(2) === 'pullup') this.uno.setInput(2, true);
    else this.uno.setInput(2, this.chance() < 0.5);
    this.uno.after(5 + this.chance() * 40, () => this.wobble());
  }

  button(down: boolean) {
    if (down === this.down) return;
    if (down) this.presses++;
    this.down = down;
    this.since = this.uno.ms;
    this.uno.setInput(2, !down);
  }

  knob(percent: number) {
    this.since = this.uno.ms;
    this.uno.setAnalog(0, (percent / 100) * 5);
  }

  /** LED changes since the button or knob last moved. */
  get flickers() { return this.uno.changes.filter((c) => c.pin === 13 && c.t > this.since + 2).length; }
  get quiet() {
    const last = this.uno.changes.findLast((c) => c.pin === 13);
    return this.uno.ms - Math.max(this.since, last?.t ?? 0);
  }
  get led() { return this.uno.mode(13) === 'high'; }
  get duty() { return this.uno.duty(9, 200); }
  get settled() { return this.uno.ms - this.since >= 800; }
  run(ms: number) { this.uno.run(ms); }
}
