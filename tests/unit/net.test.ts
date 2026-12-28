import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allRight, answers, score } from '../../src/labs/logic/net-basics';
import { attend } from '../../src/labs/logic/net-attention';
import { iou, run, type Box, type Setting } from '../../src/labs/logic/net-detect';
import { accuracy, loss, SETS, start, step, testSet } from '../../src/labs/logic/net-train';
import { met as bend } from '../../src/labs/goals/net-bend';
import { met as boxes } from '../../src/labs/goals/net-boxes';
import { met as attention } from '../../src/labs/goals/net-attend';
import { met as training } from '../../src/labs/goals/net-train';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');

describe('Learned vision lab maths matches the lesson programs', () => {
  it('bends', () => {
    const n = { b1: 0, b2: -1, v1: 1, v2: -2, bend: true, job: 'one', tested: true } as const;
    expect(answers(n).map((a) => a.y)).toEqual([0, 1, 1, 0]);
    expect(out('neural-networks/02_layers.py')).toContain('four answers [0. 1. 1. 0.]');
    expect([0, 1, 2].map((s) => score(s, n))).toEqual([0, 1, 0]);
    expect(allRight({ ...n, bend: false })).toBe(false);
    expect(bend(n)).toEqual(['one']);
    expect(bend({ ...n, bend: false })).toEqual(['flat']);
    expect(bend({ ...n, b2: -1, v1: 0, v2: 1, job: 'and' })).toEqual(['and']);
    expect(bend({ ...n, tested: false })).toEqual([]);
  });

  it('trains the same network', () => {
    const rows = out('training-networks/03_train.py').trim().split('\n').slice(1).map((r) => r.trim().split(/\s+/));
    const data = SETS.clean(), test = testSet(), net = start(8);
    let done = 0;
    for (const [steps, l, right, held] of rows) {
      for (; done < Number(steps); done++) step(net, data, 2);
      expect(loss(net, data).toFixed(3)).toBe(l);
      // 96.25% prints as 96.2 in Python and 96.3 in JavaScript, so compare the numbers.
      expect(Math.abs(accuracy(net, data) * 100 - parseFloat(right!))).toBeLessThan(0.051);
      expect(Math.abs(accuracy(net, test) * 100 - parseFloat(held!))).toBeLessThan(0.051);
    }
    for (const row of out('training-networks/04_overfit.py').trim().split('\n')) {
      const [hidden, , , , right, , , held] = row.trim().split(/\s+/);
      const few = SETS.noisy(), p = start(Number(hidden));
      for (let i = 0; i < 2000; i++) step(p, few, 0.5);
      expect(Math.abs(accuracy(p, few) * 100 - parseFloat(right!))).toBeLessThan(0.051);
      expect(Math.abs(accuracy(p, test) * 100 - parseFloat(held!))).toBeLessThan(0.051);
    }
  });

  it('reaches the training missions with the lab controls and not before', () => {
    const test = testSet();
    const press = (data: 'clean' | 'noisy', hidden: number, rates: number[]) => {
      const set = SETS[data](), net = start(hidden);
      let prevLoss = loss(net, set), steps = 0;
      for (const rate of rates) {
        prevLoss = loss(net, set);
        for (let i = 0; i < 200; i++) step(net, set, rate);
        steps += 200;
      }
      return { data, steps, prevLoss, loss: loss(net, set), trainAcc: accuracy(net, set), testAcc: accuracy(net, test) };
    };
    expect(training(press('clean', 1, [0.01]))).toEqual([]);
    expect(training(press('clean', 8, [2]))).toContain('good');
    expect(training(press('clean', 8, [2, 20]))).toContain('wreck');
    expect(training(press('noisy', 4, [2, 2]))).toContain('overfit');
    expect(training({ ...press('clean', 8, [2]), steps: 0 })).toEqual([]);
  });

  it('counts boxes', () => {
    for (const [, name, value] of out('learned-detection/01_iou.py').matchAll(/^(.{14}) IoU (\S+)$/gm)) {
      const other: Record<string, Box> = { 'same box': [10, 10, 20, 20], 'shifted 2': [12, 10, 22, 20], 'shifted 5': [15, 10, 25, 20], 'twice as wide': [5, 10, 25, 20], 'no overlap': [30, 10, 40, 20] };
      expect(iou([10, 10, 20, 20], other[name!.trim()]!).toFixed(2)).toBe(value);
    }
    const base: Setting = { scene: 'touching', model: 'bright', keep: 0.5, limit: 0, ran: true };
    for (const row of out('learned-detection/03_nms.py').trim().split('\n').slice(1)) {
      const [keep, limit, n, hits, extras, misses] = row.trim().split(/\s+/).map(Number);
      const r = run({ ...base, keep: keep!, limit: limit! });
      expect([r.kept.length, r.hits, r.extras, r.misses]).toEqual([n, hits, extras, misses]);
    }
    for (const row of out('learned-detection/04_dim.py').trim().split('\n')) {
      const [low, , keep, hits, extras, misses] = row.match(/[\d.]+/g)!.map(Number);
      const r = run({ ...base, scene: 'dim', model: low === 170 ? 'bright' : 'mixed', keep: keep!, limit: 0.3 });
      expect([r.hits, r.extras, r.misses]).toEqual([hits, extras, misses]);
    }
    expect(run({ ...base, scene: 'apart', limit: 0.3 }).found).toBe(Number(out('learned-detection/02_detect.py').match(/above 0.5: (\d+)/)![1]));
    for (const keep of [0.3, 0.9, 0.99, 0.999]) for (const limit of [0, 0.1, 0.3, 0.5, 0.8]) expect(run({ ...base, scene: 'dim', keep, limit }).misses).toBe(1);
  });

  it('reaches the detector missions', () => {
    const start: Setting = { scene: 'apart', model: 'bright', keep: 0.3, limit: 0.8, ran: false };
    expect(boxes(start)).toEqual([]);
    expect(boxes({ ...start, ran: true })).toEqual([]);
    expect(boxes({ ...start, scene: 'touching', ran: true })).toEqual([]);
    expect(boxes({ ...start, scene: 'touching', keep: 0.999, limit: 0.3, ran: true })).toEqual(['touching']);
    expect(boxes({ ...start, scene: 'touching', limit: 0.1, ran: true })).toEqual(['merged']);
    expect(boxes({ ...start, scene: 'dim', model: 'mixed', keep: 0.99, limit: 0.3, ran: true })).toEqual(['dim']);
  });

  it('attends', () => {
    const look = { list: 'one', angle: 90, length: 5, ran: true } as const;
    for (const [length, answer] of [[1, '68.3'], [5, '45.7']] as const) {
      expect(attend({ ...look, length }).answer.toFixed(1)).toBe(answer);
      expect(out('transformers/01_attend.py')).toContain(`answer  ${answer} cm`);
    }
    expect(attention({ list: 'one', angle: 0, length: 1, ran: true })).toEqual([]);
    expect(attention(look)).toEqual(['cup']);
    expect(attention({ ...look, list: 'two' })).toEqual(['blend']);
    expect(attention({ ...look, list: 'shuffled' })).toEqual(['order']);
    expect(attention({ ...look, ran: false })).toEqual([]);
  });
});
