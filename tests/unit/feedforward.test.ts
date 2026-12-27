import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { errors, parts, plan, track, type Mode } from '../../src/labs/logic/feedforward';

const printed = (f: string) => readFileSync(`lesson-code/feedforward/${f}.out`, 'utf8').split('\n');
const line = (f: string, start: string) => printed(f).find((l) => l.trim().startsWith(start))!;

describe('the feedforward lab agrees with the lesson', () => {
  it('computes the same planned torques', () => {
    for (const t of [0.25, 0.5, 0.75, 1]) {
      const p = parts(plan(t));
      const row = line('01_torque.py', t.toFixed(2)).trim().split(/\s+/).map(Number);
      expect(row[2]).toBeCloseTo(p.inertia, 2);
      expect(row[3]).toBeCloseTo(p.friction, 2);
      expect(row[4]).toBeCloseTo(p.gravity, 2);
    }
  });
  it('tracks with the errors the Python printed', () => {
    const cases: [Mode, string][] = [['feedback', 'feedback only'], ['gravity', '+ gravity'], ['full', '+ whole model']];
    for (const [mode, label] of cases) {
      const { worst, final } = errors(track({ mode }));
      expect(line('02_track.py', label)).toContain(`${worst.toFixed(2)} deg`);
      expect(line('02_track.py', label)).toContain(`${final.toFixed(2)} deg`);
    }
  });
  it('matches the model error and payload results', () => {
    const { final } = errors(track({ modelMass: 0.4 }));
    expect(line('03_model_error.py', '0.40 kg')).toContain(`${final.toFixed(2)} deg`);
    expect(line('03_model_error.py', '0.1 kg payload')).toContain(`ends ${errors(track({ trueMass: 0.6 })).final.toFixed(2)} deg`);
  });
  it('matches the torque limit results', () => {
    for (const move of [1, 0.4]) {
      expect(line('04_timing.py', `${move.toFixed(1)} s move`)).toContain(`${errors(track({ move, limit: 1.2 })).worst.toFixed(2)} deg`);
    }
  });
});
