import { readFileSync } from 'node:fs';
import loadMujoco from '@mujoco/mujoco';
import * as ort from 'onnxruntime-web';
import { beforeAll, describe, expect, it } from 'vitest';
import { createDuck, projectedGravity, type Duck } from '../../src/sim/core';

let duck: Duck;
beforeAll(async () => {
  const mj = await loadMujoco();
  const session = await ort.InferenceSession.create(new Uint8Array(readFileSync('public/sim/walking.onnx')));
  duck = await createDuck(mj, readFileSync('public/sim/microduck.xml', 'utf8'), async (obs) => {
    const out = await session.run({ [session.inputNames[0]!]: new ort.Tensor('float32', obs.slice(), [1, 61]) });
    return out[session.outputNames[0]!]!.data as Float32Array;
  });
}, 60_000);

async function run(seconds: number, vx = 0) {
  duck.command.vx = vx;
  for (let i = 0; i < seconds * 50; i++) await duck.tick();
}
const fresh = (knobs = {}) => { duck.setKnobs({ friction: 1, payload: 0, strength: 1, gravity: 9.81, noise: 0, delay: 0, ...knobs }); duck.reset(); };

describe('the real walking policy', () => {
  it('points down when level', () => { expect(projectedGravity(1, 0, 0, 0)[2]).toBe(-1); });
  it('stands still with no command', async () => {
    fresh(); await run(3);
    expect(duck.fallen).toBe(false);
    expect(Math.hypot(duck.x, duck.y)).toBeLessThan(0.1);
  });
  it('walks forward when told to', async () => {
    fresh(); await run(5, 0.3);
    expect(duck.fallen).toBe(false);
    expect(duck.x).toBeGreaterThan(0.4);
  });
  it('falls when the motors are far too weak', async () => {
    fresh({ strength: 0.1 }); await run(3, 0.3);
    expect(duck.fallen).toBe(true);
  });
  it('is knocked over by a big enough shove', async () => {
    fresh(); await run(1);
    duck.shove(25, Math.PI / 2); await run(2);
    expect(duck.fallen).toBe(true);
  });
  it('travels differently when gravity changes', async () => {
    fresh(); await run(3, 0.3); const earth = duck.x;
    fresh({ gravity: 3.72 }); await run(3, 0.3);
    expect(Math.abs(duck.x - earth)).toBeGreaterThan(0.01);
  });
});
