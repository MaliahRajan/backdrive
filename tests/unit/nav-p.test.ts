import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { judge, window, drive, WALLS, BAG, SCENES } from '../../src/labs/logic/nav-dwa';
import { descend, gapAlongLine, gapAtPoints, guess, length, costAndSlope } from '../../src/labs/logic/nav-optimise';
import { curvature, follow } from '../../src/labs/logic/nav-pursuit';
import { reallyClear, routeLength, rrt } from '../../src/labs/logic/nav-rrt';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const rows = (file: string) => out(file).split('\n');

describe('Sampling planner lab matches the lesson programs', () => {
  it('grows the same trees', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const t = rrt({ seed, step: 40, tries: 600, spacing: 5 });
      const found = t.route ? `${routeLength(t.route).toFixed(0)} cm` : 'no route';
      expect(out('sampling-planners/02_rrt.py')).toContain(`${String(seed).padStart(4)}  ${String(t.used).padStart(5)}  ${String(t.nodes.length).padStart(5)}  ${found}`);
    }
  });
  it('counts the same clean routes at each spacing', () => {
    for (const spacing of [5, 30, 60]) {
      const routes = Array.from({ length: 40 }, (_, i) => rrt({ seed: i + 1, step: 60, tries: 2000, spacing }).route).filter((r) => r !== null);
      const clean = routes.filter(reallyClear).length;
      expect(out('sampling-planners/03_odds.py')).toContain(`${String(spacing).padStart(8)} cm          ${String(routes.length).padStart(8)}     ${String(clean).padStart(3)}`);
    }
  }, 60_000);
});

describe('Optimisation lab matches the lesson programs', () => {
  it('descends to the same paths', () => {
    for (const kind of ['straight', 'above', 'below'] as const) {
      for (const rounds of [0, 50, 2000]) {
        const { path } = descend(guess(kind, 16), { rounds });
        const row = `${kind.padEnd(11)}  ${String(rounds).padStart(6)}  ${length(path).toFixed(0).padStart(4)}  ${gapAlongLine(path).toFixed(1).padStart(6)}  ${costAndSlope(path, 1, 2).cost.toFixed(0).padStart(6)}`;
        expect(out('trajectory-optimisation/01_descend.py')).toContain(row);
      }
    }
  });
  it('shows the same effect of pieces and step', () => {
    for (const pieces of [3, 4, 8, 16, 32]) {
      const { path } = descend(guess('above', pieces), { rounds: 5000 });
      expect(out('trajectory-optimisation/02_settings.py')).toContain(`${String(pieces).padStart(6)}  ${gapAtPoints(path).toFixed(1).padStart(17)}  ${gapAlongLine(path).toFixed(1).padStart(19)}`);
    }
    expect(descend(guess('above', 16), { step: 0.04 }).fine).toBe(true);
    expect(descend(guess('above', 16), { step: 0.06 }).fine).toBe(false);
  });
});

describe('Path following lab matches the lesson programs', () => {
  it('finds the same curvature', () => {
    expect(curvature(0, 0, Math.PI / 2, [0.3, 0.4])).toBeCloseTo(-2.4, 9);
  });
  it('drives the same six lookaheads', () => {
    for (const look of [0.05, 0.15, 0.3, 0.45, 0.6, 0.8]) {
      const run = follow({ look, speed: 0.3, lag: 0.6, slow: false });
      const result = run.arrived ? 'arrived' : run.hit ? 'hit a wall' : 'timed out';
      expect(out('path-following/02_lookahead.py')).toContain(`${look.toFixed(2).padStart(7)} m  ${result.padEnd(11)}  ${run.time.toFixed(1).padStart(5)} s  ${(run.worst * 100).toFixed(1).padStart(6)} cm`);
    }
  });
});

describe('Local avoidance lab matches the lesson programs', () => {
  it('rejects the same choices', () => {
    const weights = { horizon: 1.5, goal: 1, clear: 1, speed: 1 };
    const scores = window(0.2, 0).map(([v, w]) => judge([1.17, 1.5, 0], v, w, SCENES.doorway.goal, [...WALLS, BAG], weights).score);
    expect(out('local-avoidance/01_one_choice.py')).toContain(`choices: ${scores.length}, rejected: ${scores.filter((s) => s === null).length}`);
  });
  it('ends the same eight drives the same way', () => {
    const table = rows('local-avoidance/02_runs.py');
    let line = 1;
    for (const scene of ['doorway', 'desk'] as const) {
      for (const guided of [false, true]) {
        for (const horizon of [0.2, 1]) {
          const run = drive({ scene, guided, horizon, goal: 1, clear: 1, speed: 1 });
          expect(table[line++]).toBe(`${scene.padEnd(8)} ${(guided ? 'yes' : 'no').padEnd(4)}  ${horizon.toFixed(1).padStart(5)} s  ${run.result.padEnd(14)} ${run.time.toFixed(1).padStart(5)} s`);
        }
      }
    }
  }, 60_000);
});
