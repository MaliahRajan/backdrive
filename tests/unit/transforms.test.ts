import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { apply, inverse, lookup, multiply, product, transform } from '../../src/labs/logic/transforms';
import * as move from '../../src/labs/goals/tf-move';
import * as tree from '../../src/labs/goals/tf-tree';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const xy = (T: number[][]) => `(${T[0]![2]!.toFixed(3)}, ${T[1]![2]!.toFixed(3)})`;

describe('transform lab maths matches the lesson programs', () => {
  it('chains the arm', () => {
    const elbow = multiply(transform(30, 0, 0), transform(0, 0.2, 0));
    const hand = multiply(elbow, multiply(transform(60, 0, 0), transform(0, 0.15, 0)));
    expect([hand[0]![2]!.toFixed(3), hand[1]![2]!.toFixed(2)]).toEqual(['0.173', '0.25']);
    expect(out('transforms/02_chain.py')).toContain('turn then along: [0.173 0.1  ]');
    const p = apply(transform(90, 0.173, 0.1), { x: 0.1, y: 0.05 });
    expect([p.x.toFixed(3), p.y.toFixed(3)]).toEqual(['0.123', '0.200']);
    expect(apply(inverse(transform(90, 0.173, 0.1)), p).x).toBeCloseTo(0.1, 9);
  });
  it('looks up the tree', () => {
    expect(out('frame-trees/01_lookup.py')).toContain(`cup from the forearm: ${xy(lookup('fore', 'cup'))}`);
    expect(out('frame-trees/01_lookup.py')).toContain(`forearm from the cup: ${xy(lookup('cup', 'fore'))}`);
    const good = ['fore.upper', 'upper.table', 'table.camera', 'camera.cup'];
    expect(out('frame-trees/02_chain.py')).toContain(`names join up:     ${xy(product(good))}`);
    expect(out('frame-trees/02_chain.py')).toContain(`two steps swapped: ${xy(product(['upper.table', 'fore.upper', 'table.camera', 'camera.cup']))}`);
  });
});

describe('tf- missions', () => {
  const at = (angle: number, x: number, y: number, shiftFirst: boolean) => ({ angle, x, y, shiftFirst });
  it('move', () => {
    expect(move.met(at(0, 3, 2, false))).toEqual([]);
    expect(move.met(at(90, 8, 6, false))).toContain('land');
    expect(move.met(at(90, 6, -8, true))).toContain('other');
    expect(move.met(at(180, 10, 10, false))).toContain('apart');
    expect(move.met(at(90, 0, 0, false))).toContain('agree');
  });
  it('tree', () => {
    const good = ['fore.upper', 'upper.table', 'table.camera', 'camera.cup'];
    expect(tree.met({ chain: [], computed: false })).toEqual([]);
    expect(tree.met({ chain: good, computed: true })).toEqual(['cup']);
    expect(tree.met({ chain: ['upper.table', 'fore.upper', 'table.camera', 'camera.cup'], computed: true })).toEqual([]);
    expect(tree.met({ chain: ['fore.upper', 'table.camera', 'camera.cup'], computed: true })).toEqual(['broken']);
    expect(tree.met({ chain: ['fore.upper', 'upper.table', 'table.upper', 'upper.table', 'table.camera', 'camera.cup'], computed: true })).toEqual(['cup', 'detour']);
  });
});

/** The same start and grid as the entries for tests/unit/goals.test.ts. */
describe('grids', () => {
  const both = [true, false];
  it('tf-move', () => {
    const { start, grid } = { start: { angle: 0, x: 3, y: 2, shiftFirst: false }, grid: { angle: [0, 90, 180], x: [0, 6, 8, 10], y: [0, -8, 6, 10], shiftFirst: both } };
    const met = move.met as (s: never) => string[];
    expect(met(start as never)).toEqual([]);
    const all = Object.entries(grid).reduce<object[]>((states, [k, values]) => states.flatMap((s) => (values as unknown[]).map((value) => ({ ...s, [k]: value }))), [{}]);
    expect(new Set(all.flatMap((s) => met(s as never))).size).toBe(move.tasks.length);
  });
  it('tf-tree', () => {
    const { start, grid } = { start: { chain: [], computed: false }, grid: { chain: [['fore.upper', 'upper.table', 'table.camera', 'camera.cup'], ['fore.upper', 'table.camera', 'camera.cup'], ['fore.upper', 'upper.table', 'table.upper', 'upper.table', 'table.camera', 'camera.cup']], computed: both } };
    const met = tree.met as (s: never) => string[];
    expect(met(start as never)).toEqual([]);
    const all = Object.entries(grid).reduce<object[]>((states, [k, values]) => states.flatMap((s) => (values as unknown[]).map((value) => ({ ...s, [k]: value }))), [{}]);
    expect(new Set(all.flatMap((s) => met(s as never))).size).toBe(tree.tasks.length);
  });
});

it('shows each shared file on its page, unchanged', () => {
  expect(readFileSync('src/content/lessons/frame-trees.mdx', 'utf8')).toContain(readFileSync('lesson-code/frame-trees/_tree.py', 'utf8').trimEnd());
});
