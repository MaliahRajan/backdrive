import { lines, noise, Uno } from './uno';

export class AdcRig {
  uno: Uno;
  volts = 0;
  loose = false;
  private since = 0;
  private drift = 2;
  private chance = noise(11);

  constructor(hex: string, volts = 1) {
    this.uno = new Uno(hex);
    this.set(volts, false);
  }

  set(volts: number, loose: boolean) {
    this.volts = volts;
    this.loose = loose;
    this.since = this.uno.ms;
    this.uno.setAnalog(0, volts);
    if (loose) this.wander();
  }

  /** A pin joined to nothing drifts about. */
  private wander() {
    if (!this.loose) return;
    this.drift = Math.min(4, Math.max(0.3, this.drift + (this.chance() - 0.5)));
    this.uno.setAnalog(0, this.drift);
    this.uno.after(70, () => this.wander());
  }

  /** The numbers printed since the last change, the first line left out. */
  private get prints() { return lines(this.uno, this.since).slice(1).map((l) => l.match(/^(\d+) steps, (\d+) (m?V)$/)).filter(Boolean) as RegExpMatchArray[]; }
  get reading() { return Number(this.prints.at(-1)?.[1] ?? -1); }
  get shown() { return Number(this.prints.at(-1)?.[2] ?? -1); }
  get spread() {
    const all = this.prints.map((m) => Number(m[1]));
    return all.length > 1 ? Math.max(...all) - Math.min(...all) : 0;
  }
  run(ms: number) { this.uno.run(ms); }
}
