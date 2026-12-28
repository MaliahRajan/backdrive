/** The robot-learning labs agree with the numbers the lessons' Python programs print. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { follow } from '../../src/labs/logic/dem-tele';
import { worstError } from '../../src/labs/logic/dem-align';
import { chunk, DEMO_D, run } from '../../src/labs/logic/dem-chunk';
import { met as tele } from '../../src/labs/goals/dem-teleop';
import { met as align } from '../../src/labs/goals/dem-align';
import { met as chunked } from '../../src/labs/goals/dem-chunk';

const out = (path: string) => readFileSync(`lesson-code/${path}.out`, 'utf8');
const rows = (text: string, re: RegExp) => [...text.matchAll(re)].map((m) => m.slice(1));

describe('teleoperation', () => {
  it('matches 02_follow.py', () => {
    const got = rows(out('teleoperation/02_follow.py'), /([\d.]+) cm +([\d.]+) cm/g);
    const setups = [{}, { add: 10 }, { add: 10, delayMs: 600 }, { add: 10, speed: 15 }, { add: 10, elbow: -1 as const }];
    expect(got).toEqual(setups.map((s) => { const r = follow({ elbow: 1, add: 0, delayMs: 100, speed: 45, ...s }); return [r.miss.toFixed(1), r.gap.toFixed(1)]; }));
  });
  it('passes nothing at the starting setup, and each mission somewhere', () => {
    expect(tele({ elbow: 1, add: 0, delayMs: 100, speed: 45 })).toEqual([]);
    expect(tele({ elbow: 1, add: 10, delayMs: 0, speed: 45 })).toEqual(['tight']);
    expect(tele({ elbow: 1, add: 10, delayMs: 600, speed: 45 })).toEqual(['late']);
    expect(tele({ elbow: -1, add: 0, delayMs: 100, speed: 45 })).toEqual(['wrong']);
  });
});

describe('datasets', () => {
  it('matches 02_align.py', () => {
    const got = rows(out('datasets/02_align.py'), /(arrival|capture) +(\w+) +(\d+) +([\d.]+) degrees/g);
    expect(got).toHaveLength(6);
    for (const [stamp, rule, hz, error] of got)
      expect(worstError({ stamp: stamp as never, rule: rule as never, jointHz: Number(hz), delayMs: 100 }).toFixed(2)).toBe(error);
  });
  it('passes nothing at the starting setup, and each mission somewhere', () => {
    expect(align({ delayMs: 0, stamp: 'arrival', rule: 'latest', jointHz: 20 })).toEqual([]);
    expect(align({ delayMs: 100, stamp: 'capture', rule: 'latest', jointHz: 100 })).toEqual(['tight']);
    expect(align({ delayMs: 100, stamp: 'capture', rule: 'interpolate', jointHz: 20 })).toEqual(['tight', 'cheap']);
    expect(align({ delayMs: 200, stamp: 'arrival', rule: 'latest', jointHz: 20 })).toEqual(['break']);
  });
});

describe('action chunking', () => {
  it('matches the programs', () => {
    expect(out('action-chunking/01_pause.py')).toContain(`[${DEMO_D.join(', ')}]`);
    expect(out('action-chunking/01_pause.py')).toContain(`[${chunk(5, 7).join(', ')}]`);
    const got = rows(out('action-chunking/02_moved.py'), /^ *(\d+) +([\d.]+) cm +(\d+) +([\d.]+) cm +(\d+)$/gm);
    expect(got).toHaveLength(6);
    for (const [k, a, asked, b, often] of got) {
      const whole = run({ k: Number(k), ensemble: false, boxMoves: true }), ens = run({ k: Number(k), ensemble: true, boxMoves: true });
      expect([whole.left.toFixed(1), String(whole.asked), ens.left.toFixed(1), String(ens.asked)]).toEqual([a, asked, b, often]);
    }
  });
  it('passes nothing at the starting setup, and each mission somewhere', () => {
    expect(chunked({ k: 1, ensemble: false, boxMoves: false })).toEqual([]);
    expect(chunked({ k: 3, ensemble: false, boxMoves: false })).toEqual(['stuck']);
    expect(chunked({ k: 8, ensemble: false, boxMoves: false })).toEqual(['through']);
    expect(chunked({ k: 24, ensemble: false, boxMoves: true })).toEqual(['blind']);
    expect(chunked({ k: 4, ensemble: false, boxMoves: true })).toEqual(['recover']);
  });
});
