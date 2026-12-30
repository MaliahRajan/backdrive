import { lines, Uno } from './uno';

// The two outputs go through these four states, in this order going forwards.
const PHASES = [[false, false], [false, true], [true, true], [true, false]] as const;

export class EncoderRig {
  uno: Uno;
  /** Where the shaft really is, in counts. */
  true = 0;
  speed = 0;
  private left = 0;

  constructor(hex: string) {
    this.uno = new Uno(hex);
    this.put();
    this.uno.run(5);
  }

  private put() {
    const [a, b] = PHASES[((this.true % 4) + 4) % 4]!;
    this.uno.setInput(2, a);
    this.uno.setInput(3, b);
  }

  /** Turn for one second at `speed` counts a second; a negative speed turns backwards. */
  turn(speed: number) {
    if (this.left || !speed) return;
    this.speed = speed;
    this.left = Math.abs(speed);
    const step = () => {
      this.true += Math.sign(speed);
      this.put();
      if (--this.left) this.uno.after(1000 / Math.abs(speed), step);
    };
    this.uno.after(1000 / Math.abs(speed), step);
  }

  get turning() { return this.left > 0; }
  /** What the program last printed. */
  get position() { return Number(lines(this.uno, this.uno.ms - 400).findLast((l) => l.startsWith('pos '))?.slice(4) ?? 0); }
  run(ms: number) { this.uno.run(ms); }
}
