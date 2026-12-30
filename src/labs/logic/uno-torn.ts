import { lines, noise, Uno } from './uno';

export class TornRig {
  uno: Uno;
  sent = 0;
  private chance = noise(3);
  private high = false;

  constructor(hex: string, public rate: number) {
    this.uno = new Uno(hex);
    this.edge();
  }

  /** A square wave on pin 2, its edges a little uneven, as real ones are. */
  private edge() {
    this.uno.setInput(2, this.high);
    if (this.high) this.sent++;
    this.high = !this.high;
    this.uno.after((500 / this.rate) * (0.9 + 0.2 * this.chance()), () => this.edge());
  }

  /** The handler flips pin 12, so every change of it, up or down, is one pulse handled. */
  get handled() {
    const up = this.uno.rises[12] ?? 0;
    return up * 2 - (this.uno.mode(12) === 'high' ? 1 : 0);
  }
  get torn() { return lines(this.uno).filter((l) => l.startsWith('torn')); }
  get lost() { return Math.max(0, this.sent - this.handled - 1); }
  run(ms: number) { this.uno.run(ms); }
}
