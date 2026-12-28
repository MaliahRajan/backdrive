/** Models behind the differential-pair and arbitration labs. tests/unit/canbus.test.ts checks them against lesson-code/can-rs485/. */

export const SENT = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1];
/** A fixed, repeatable stand-in for noise, between -1 and 1. */
export const noise = (k: number) => Math.sin(12.9898 * (k + 1));

export type Wiring = 'single' | 'flat' | 'twisted';
/** Share of the noise that reaches one wire of a pair and not the other. Made-up figures. */
export const MISMATCH = { flat: 0.6, twisted: 0.05 } as const;

/** What the receiver reads when `amp` volts of noise is added. */
export function link(wiring: Wiring, amp: number) {
  const seen = SENT.map((bit, k) => {
    const n = amp * noise(k);
    // Single wire: 0 or 3.3 V against a threshold of 1.65 V. Pair: a difference of +2 or -2 V against 0 V.
    return wiring === 'single' ? (bit ? 3.3 : 0) + n - 1.65 : (bit ? 2 : -2) + n * MISMATCH[wiring];
  });
  const got = seen.map((v) => (v > 0 ? 1 : 0));
  return { seen, got, errors: got.filter((b, i) => b !== SENT[i]).length };
}

export const bits11 = (id: number) => Array.from({ length: 11 }, (_, i) => (id >> (10 - i)) & 1);

export interface Contest { winners: number[]; bus: number[]; lostAt: (number | null)[] }
/** Every node starts at once. A 0 on any node makes the bus 0; a node that sent 1 and sees 0 stops. */
export function arbitrate(ids: number[]): Contest {
  const sent = ids.map(bits11);
  const lostAt: (number | null)[] = ids.map(() => null);
  const bus: number[] = [];
  for (let i = 0; i < 11; i++) {
    const level = Math.min(...sent.filter((_, n) => lostAt[n] === null).map((b) => b[i]!));
    bus.push(level);
    sent.forEach((b, n) => { if (lostAt[n] === null && b[i]! > level) lostAt[n] = i; });
  }
  return { winners: ids.map((_, n) => n).filter((n) => lostAt[n] === null), bus, lostAt };
}
