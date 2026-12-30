import { Uno } from './uno';

export class LoopRig {
  uno: Uno;

  constructor(hex: string, public print: 'none' | 'short' | 'long', public fast: boolean) {
    this.uno = new Uno(hex);
    // A switch that is on joins its pin to ground.
    this.uno.setInput(4, print === 'none');
    this.uno.setInput(5, print !== 'long');
    this.uno.setInput(6, !fast);
  }

  /** The time between each of the last ticks, in milliseconds. */
  get gaps() {
    const t = this.uno.changes.filter((c) => c.pin === 8).map((c) => c.t);
    return t.slice(1).map((x, i) => x - t[i]!);
  }
  get ticks() { return this.uno.changes.filter((c) => c.pin === 8).length; }
  get worst() { return Math.round(Math.max(0, ...this.gaps) * 10) / 10; }
  run(ms: number) { this.uno.run(ms); }
}
