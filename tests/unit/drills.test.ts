import { describe, expect, it } from 'vitest';
import { drill } from '../../src/lib/drills';

describe('drills', () => {
  it('always offers four different options that include the answer', () => {
    let seed = 1;
    const r = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 2000; i++) {
      const d = drill(r);
      expect(new Set(d.options).size).toBe(4);
      expect(d.options).toContain(d.answer);
    }
  });
});
