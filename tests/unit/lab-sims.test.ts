/** Each Lab experiment's goals can be met with its controls, and none is met before the learner acts. */
import { describe, expect, it } from 'vitest';
import * as arm from '../../src/labs/logic/sim-arm';
import * as bal from '../../src/labs/logic/sim-balance';
import * as fly from '../../src/labs/logic/sim-drone';
import * as car from '../../src/labs/logic/sim-rover';

const times = (seconds: number, fn: (dt: number) => void) => { for (let i = 0; i < seconds * 50; i++) fn(0.02); };

describe('rover', () => {
  it('counts a bump once and does not pass through the wall', () => {
    const s = car.rover('clear');
    times(10, (dt) => car.drive(s, -1, 0, dt));
    expect(s.bumps).toBe(1);
    expect(s.bot.y).toBeLessThan(16 * 20);
  });
  it('can reach the flag without touching anything', () => {
    const s = car.rover('warehouse');
    const goTo = (x: number, y: number) => {
      for (let i = 0; i < 3000 && Math.hypot(x - s.bot.x, y - s.bot.y) > 6; i++) {
        const want = (Math.atan2(y - s.bot.y, x - s.bot.x) * 180) / Math.PI;
        const err = ((((want - s.bot.heading + 180) % 360) + 360) % 360) - 180;
        car.drive(s, Math.abs(err) < 5 ? 1 : 0, Math.abs(err) < 1 ? 0 : Math.max(-1, Math.min(1, err / 4)), 0.02);
      }
    };
    expect(car.atFlag(s)).toBe(false);
    goTo(2.5 * 20, 2 * 20);
    goTo(21.5 * 20, 2 * 20);
    goTo(car.FLAG.x, car.FLAG.y);
    expect(car.atFlag(s)).toBe(true);
    expect(s.bumps).toBe(0);
  });
  it('can drive itself on rules for 20 seconds without a bump, and map most of the room', () => {
    const results: number[] = [];
    for (const stop of [30, 40, 50, 60]) for (const prefer of ['left', 'right', 'open'] as const) {
      const s = car.rover('warehouse'), memory = { turn: 0 };
      times(120, (dt) => {
        const [v, w] = car.rules(s, { stop, speed: 30, prefer }, memory);
        car.drive(s, v, w, dt);
        if (Math.round(s.time * 50) % 10 === 0) car.scan(s);
      });
      if (!s.bumps && s.travelled > 400) results.push(car.mapped(s));
    }
    expect(Math.max(...results)).toBeGreaterThanOrEqual(80);
    const fresh = car.rover();
    car.scan(fresh);
    expect(car.mapped(fresh)).toBeLessThan(80);
  }, 30_000); // many simulated runs: slow when the browser tests share the machine
});

describe('arm', () => {
  const carry = (t: arm.Table, from: arm.Block, x: number, z: number, level: number) => {
    const low = (n: number) => arm.TABLE + n * arm.SIZE + arm.SIZE / 2;
    expect(arm.move(t, from.x, from.z, 1.4)).toBe(true);
    expect(arm.move(t, from.x, from.z, low(0))).toBe(true);
    arm.grip(t, true);
    expect(t.held?.id).toBe(from.id);
    arm.move(t, t.hand.x, t.hand.z, 1.4);
    expect(arm.lifted(t)).toBe(true);
    expect(arm.move(t, x, z, 1.4)).toBe(true);
    expect(arm.move(t, x, z, low(level))).toBe(true);
    arm.grip(t, false);
  };
  it('can put the red block on the pad and stack three', () => {
    const t = arm.table();
    expect([arm.lifted(t), arm.onPad(t), arm.tower(t)]).toEqual([false, false, false]);
    const [red, blue, yellow] = t.blocks;
    carry(t, red!, arm.PAD.x, arm.PAD.z, 0);
    expect(arm.onPad(t)).toBe(true);
    carry(t, blue!, red!.x, red!.z, 1);
    carry(t, yellow!, red!.x, red!.z, 2);
    expect(arm.tower(t)).toBe(true);
  });
  it('refuses a point out of reach', () => expect(arm.solve(9, 0, 0)).toBeNull());
});

describe('balancer', () => {
  const good: bal.Gains = { kp: 35, kd: 6, kx: 2, kv: 4 };
  const run = (g: bal.Gains, s: bal.Balancer, seconds: number) => times(seconds, (dt) => bal.step(s, g, dt));
  it('falls with no controller', () => { const s = bal.balancer(); run({ kp: 0, kd: 0, kx: 0, kv: 0 }, s, 5); expect(s.fallen).toBe(true); });
  it('stands, takes three pushes and comes home with good gains', () => {
    const s = bal.balancer();
    expect([bal.stoodUp(s), bal.tookPushes(s), bal.cameHome(s)]).toEqual([false, false, false]);
    run(good, s, 11);
    expect(bal.stoodUp(s)).toBe(true);
    for (const way of [1, -1, 1] as const) { bal.push(s, way); run(good, s, 2); }
    run(good, s, 12);
    expect(bal.tookPushes(s)).toBe(true);
    expect(bal.cameHome(s)).toBe(true);
  });
  it('can stand yet wander off when it ignores where it is', () => {
    const s = bal.balancer();
    run({ kp: 35, kd: 6, kx: 0, kv: 0 }, s, 8);
    bal.push(s, 1);
    run({ kp: 35, kd: 6, kx: 0, kv: 0 }, s, 8);
    expect(bal.cameHome(s)).toBe(false);
  });
});

describe('drone', () => {
  const g: fly.Gains = { kp: 6, kd: 4, ki: 3 };
  it('sags without the I term, and hovers with it', () => {
    const low = fly.drone(), good = fly.drone();
    times(12, (dt) => { fly.step(low, { ...g, ki: 0 }, dt); fly.step(good, g, dt); });
    expect(low.p[1]).toBeLessThan(0.9);
    expect(fly.hovered(low)).toBe(false);
    expect(fly.hovered(good)).toBe(true);
  });
  it('can fly all the hoops and hold in wind', () => {
    const s = fly.drone();
    const goTo = (to: fly.V) => times(8, (dt) => {
      for (const i of [0, 1, 2] as const) s.target[i] += Math.max(-dt, Math.min(dt, to[i] - s.target[i]));
      fly.step(s, g, dt);
    });
    for (const [x, y, z] of fly.HOOPS) {
      const before = s.p[0] < x ? -0.8 : 0.8;
      goTo([x + before, y, z]);
      goTo([x - before, y, z]);
    }
    expect(fly.flewAll(s)).toBe(true);
    s.wind = true;
    times(20, (dt) => fly.step(s, g, dt));
    expect(fly.heldInWind(s)).toBe(true);
  });
});
