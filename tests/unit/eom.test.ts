import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { gravityTorque, massMatrix, move } from '../../src/labs/logic/eom-arm';
import { creep, fit as fitGravity, letGo, MGL } from '../../src/labs/logic/eom-gravity';
import { fit, miss } from '../../src/labs/logic/eom-sysid';
import { run, score } from '../../src/labs/logic/eom-lyapunov';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const rows = (file: string) => out(file).trim().split('\n').map((l) => l.trim().split(/\s+/));
const z = (x: number, d: number) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
const rad = (d: number) => (d * Math.PI) / 180;

describe('Dynamics lab maths matches the lesson programs', () => {
  it('has the same mass matrix and torques', () => {
    for (const r of rows('equations-of-motion/02_mass_matrix.py').slice(1, 5)) {
      const M = massMatrix(rad(Number(r[0])));
      expect([M[0][0], M[0][1], M[1][1]].map((x) => z(x, 4))).toEqual(r.slice(1));
    }
    const m = move({ q1: 30, q2: 60, w1: 4, w2: 4, a1: 8, a2: -4, gravity: true, model: 'full' });
    expect(out('equations-of-motion/04_check.py')).toContain(`${m.tau[0].toFixed(4)}  ${m.tau[1].toFixed(4)}`);
    expect(m.got[0]).toBeCloseTo(8, 9);
    const s = move({ q1: 30, q2: 60, w1: 4, w2: 4, a1: 8, a2: -4, gravity: true, model: 'shortcut' });
    expect(out('equations-of-motion/03_two_link.py')).toContain(`${s.got[0].toFixed(1)}, ${s.got[1].toFixed(1)} rad/s2`);
  });
  it('creeps, fits and lets go like the programs', () => {
    for (const r of rows('gravity-compensation/02_measure.py').slice(1, 4)) {
      expect([creep(Number(r[0]), 1).torque.toFixed(3), creep(Number(r[0]), -1).torque.toFixed(3)]).toEqual(r.slice(1, 3));
    }
    const all = [-45, 0, 45].flatMap((d) => [creep(d, 1), creep(d, -1)]);
    expect(out('gravity-compensation/02_measure.py')).toContain(`both directions:        ${fitGravity(all)!.toFixed(3)}`);
    for (const r of rows('gravity-compensation/03_let_go.py').slice(1, 8)) expect(z(letGo(Number(r[0]) * MGL), 1)).toBe(r[1]);
    for (const g of [20, 50, 100]) expect(out('gravity-compensation/03_let_go.py')).toContain(`${String(g).padStart(3)} g payload: ${z(letGo(MGL, g), 1).padStart(6)} deg`);
    const hang = gravityTorque(rad(-30), rad(120));
    expect(out('gravity-compensation/01_arm.py')).toContain(`${z(hang[0], 3)}   ${z(hang[1], 3)}`);
  });
  it('identifies like the programs', () => {
    for (const r of rows('system-identification/02_motions.py').slice(1)) {
      const name = r[0] as 'turn' | 'slow' | 'rich';
      const p = fit(name);
      p.forEach((x, i) => expect(x).toBeCloseTo(Number(r[i + 1]), 2));
      expect(miss(p)).toBeCloseTo(Number(r[6]), 3);
    }
    for (const r of rows('system-identification/03_differencing.py').slice(1)) {
      fit('rich', Number(r[0]) / 5).forEach((x, i) => expect(x).toBeCloseTo(Number(r[i + 2]), 2));
    }
  });
  it('watches V like the program', () => {
    for (const r of rows('stability/03_controller.py').slice(1)) {
      const [kp, kd, ms, , share, rises] = r;
      const got = score(run({ kp: Number(kp), kd: Number(kd), period: Number(ms), share: parseFloat(share!) }));
      expect(got.rises).toBe(Number(rises));
      if (r[6] === 'ran') expect(got.miss).toBeNull();
      else expect(z(got.miss!, 1)).toBe(r[6]);
    }
  });
});
