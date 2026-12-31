import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { place } from '../../src/data/curriculum';
import { workbench } from '../../src/data/workbench';
import { CELL } from '../../src/labs/logic/flat';
import { bestFirst } from '../../src/labs/logic/grid-search';
import { random, rrt } from '../../src/labs/logic/nav-rrt';
import { ahead, COURSES, joints, openAt, patrol, reach, ROOMS, score, sweep, type Bot, type Cells } from '../../src/labs/logic/workbench';

it('lists pages whose labs and lessons exist', () => {
  const labs = readdirSync('src/labs/ui').map((f) => f.replace('.ts', ''));
  expect(new Set(workbench.map((i) => i.id)).size).toBe(workbench.length);
  for (const item of workbench) {
    expect(labs).toContain(item.lab);
    for (const slug of item.lessons) expect(place.has(slug), slug).toBe(true);
  }
});

describe('reach', () => {
  it('puts the tip on the target, or says why not', () => {
    for (let x = -50; x <= 50; x += 5) for (let y = -10; y <= 50; y += 5) {
      const pose = reach({ x, y }, -1, null);
      const { tip } = joints(pose);
      if (pose.result === 'reached') expect(Math.hypot(tip.x - x, tip.y - y)).toBeLessThan(0.01);
      expect(pose.t1).toBeGreaterThanOrEqual(-1e-6);
      expect(pose.t1).toBeLessThanOrEqual(180 + 1e-6);
      if (Math.hypot(x, y) > 43) expect(pose.result).toBe('far');
    }
    expect(reach({ x: 22, y: 22 }, -1, null).result).toBe('reached');
    expect(reach({ x: 30, y: -8 }, -1, 90).result).not.toBe('reached');
  });
});

describe('painted maps', () => {
  it('lets both planners cross every room', () => {
    for (const { map } of [...Object.values(ROOMS), ...Object.values(COURSES)]) {
      expect(bestFirst([...map], [2, 13], [21, 2], 1).route).not.toBeNull();
      const tree = rrt({ step: 30, tries: 3000, spacing: 2, seed: 1 }, 0.05, { start: [50, 270], goal: [430, 50], open: openAt(map) });
      expect(tree.route).not.toBeNull();
      expect(tree.route!.every(([x, y]) => openAt(map)(x, y))).toBe(true);
    }
  });
});

describe('mapping', () => {
  const { map } = ROOMS.office;
  const start: Bot = { x: 2 * CELL + 10, y: 2 * CELL + 10, heading: 0 };
  it('learns the room as it drives, without error when the ranges are exact', () => {
    const cells: Cells = new Map(), next = random(7);
    let bot = start;
    sweep(map, cells, bot);
    const first = score(map, cells).mapped;
    for (let i = 0; i < 200; i++) { bot = patrol(map, bot, next); sweep(map, cells, bot); expect(openAt(map)(bot.x, bot.y)).toBe(true); }
    const end = score(map, cells);
    expect(end.mapped).toBeGreaterThan(Math.max(first, 60));
    expect(end.wrong).toBeLessThan(10);
  });
  it('stops short of a wall', () => {
    expect(ahead(map, { x: 30, y: 30, heading: 180 })).toBeNull();
  });
});
