import { describe, expect, it } from 'vitest';
import { interpret, motion, reject } from '../../src/sim/commands';

describe('typed commands', () => {
  it('turns sentences into calls', () => {
    expect(interpret('Walk forward for three seconds')).toEqual({ name: 'walk', arguments: { direction: 'forward', seconds: 3 } });
    expect(interpret('spin right')).toEqual({ name: 'turn', arguments: { direction: 'right', seconds: 2 } });
    expect(interpret('please stop!')).toEqual({ name: 'stop', arguments: {} });
    expect(interpret('what is the weather')).toBeNull();
  });
  it('refuses unsafe calls instead of clamping them', () => {
    expect(reject(interpret('walk forward 60 seconds')!)).toMatch(/1 to 6/);
    expect(reject(interpret('walk forward 2.5 seconds')!)).toMatch(/whole number/);
    expect(reject({ name: 'fly', arguments: {} })).toMatch(/unknown tool/);
    expect(reject({ name: 'stop', arguments: { now: true } })).toMatch(/unexpected/);
    expect(reject(interpret('turn left 2')!)).toBeNull();
  });
  it('maps a call to a velocity', () => {
    expect(motion(interpret('go back 2 seconds')!)).toEqual({ vx: -1, vy: 0, wz: 0, seconds: 2 });
    expect(motion(interpret('turn right')!).wz).toBe(-1);
  });
});
