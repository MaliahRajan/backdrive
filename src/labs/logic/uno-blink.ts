import { lines, Uno } from './uno';

export class BlinkRig {
  uno: Uno;
  seen = 0;
  missed = 0;
  recovered = false;
  unplugged = false;
  private busy = false;
  private hung = false;

  constructor(hex: string) {
    this.uno = new Uno(hex);
    this.uno.setInput(2, true);   // the button is up
    this.uno.setInput(4, false);  // the sensor says ready
  }

  /** Hold the button for 300 ms, then give the program a second to report it. */
  press() {
    if (this.busy) return;
    this.busy = true;
    const from = this.uno.ms;
    this.uno.setInput(2, false);
    this.uno.after(300, () => this.uno.setInput(2, true));
    this.uno.after(1300, () => {
      if (lines(this.uno, from).includes('pressed')) this.seen++;
      else this.missed++;
      this.busy = false;
    });
  }

  plug(plugged: boolean) {
    if (!plugged) this.hung = false;
    this.unplugged = !plugged;
    this.uno.setInput(4, !plugged);
  }

  /** How long the LED has not changed. */
  get still() {
    const last = this.uno.changes.findLast((c) => c.pin === 13);
    return this.uno.ms - (last?.t ?? 0);
  }

  run(ms: number) {
    const before = this.uno.rises[13] ?? 0;
    const resets = this.uno.resets;
    this.uno.run(ms);
    if (this.unplugged && this.uno.resets > resets) this.hung = true;
    if (!this.unplugged && this.hung && (this.uno.rises[13] ?? 0) > before) this.recovered = true;
  }
}
