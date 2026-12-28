import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { comX, margin } from '../../src/labs/logic/dyn-com';
import { supports } from '../../src/labs/logic/dyn-force';
import { contact } from '../../src/labs/logic/dyn-friction';
import { pointInertia, timedAngle, timeToTurn } from '../../src/labs/logic/dyn-inertia';
import { met as beam } from '../../src/labs/goals/dyn-beam';
import { met as swing } from '../../src/labs/goals/dyn-inertia';
import { met as push } from '../../src/labs/goals/dyn-friction';
import { met as stand } from '../../src/labs/goals/dyn-com';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');

describe('Dynamics lab maths matches the lesson programs', () => {
  it('shares a shelf between two supports', () => {
    for (const [load, x] of [[0, 50], [2, 30], [2, 90], [2, 100], [4, 80]] as const) {
      const { left, right } = supports(load, x);
      expect(out('force-torque/03_beam.py')).toContain(`${String(load).padStart(3)} kg ${(x / 100).toFixed(2)} m ${left.toFixed(2).padStart(6)} N ${right.toFixed(2).padStart(6)} N`);
    }
  });
  it('times a point mass', () => {
    for (const r of [5, 10, 20, 40]) expect(out('inertia/01_point.py')).toContain(`${timeToTurn(pointInertia(0.5, r)).toFixed(3)} s`);
    expect(timedAngle(0.02)).toBeCloseTo(90, 9);
  });
  it('grips inside the cone', () => {
    expect(contact(20, 26, 'wood').slips).toBe(false);
    expect(contact(20, 27, 'wood').slips).toBe(true);
    expect(out('contact-friction/02_cone.py')).toContain('26.6 degrees');
  });
  it('finds the centre of mass', () => {
    for (const t of [0, 4, 6, 7, 10]) expect(out('centre-of-mass/03_shift.py')).toContain(`torso ${t.toFixed(1).padStart(4)}  centre of mass ${comX(t, 0, 0).toFixed(2).padStart(5)}`);
    expect(out('centre-of-mass/03_shift.py')).toContain(`centre of mass ${comX(10, 1, -20).toFixed(2).padStart(5)}  would tip`);
    expect(out('centre-of-mass/01_com.py')).toContain(`(${comX(0, 1, 20).toFixed(2)}, `);
    expect(margin(-9, 'left')).toBe(3);
  });
});

describe('Dynamics missions need a deliberate action', () => {
  it('passes nothing without the button and can pass each', () => {
    expect(beam({ load: 2, x: 30, guess: 19.5, checked: false, fresh: true })).toEqual([]);
    expect(beam({ load: 2, x: 30, guess: 19.5, checked: true, fresh: true })).toContain('guess');
    expect(beam({ load: 2, x: 30, guess: 19.5, checked: true, fresh: false })).not.toContain('guess');
    expect(beam({ load: 2, x: 30, guess: 0, checked: true, fresh: true })).toEqual(['even']);
    expect(beam({ load: 2, x: 95, guess: 0, checked: true, fresh: true })).toEqual(['tip']);
    expect(swing({ mass: 0.5, r: 20, prevMass: 0.5, prevR: 10, ran: true })).toContain('double');
    expect(swing({ mass: 0.4, r: 20, prevMass: 1.6, prevR: 10, ran: true })).toContain('same');
    expect(swing({ mass: 1, r: 25, prevMass: null, prevR: null, ran: true })).toEqual(['short']);
    expect(push({ force: 30, angle: 20, floor: 'wood', prevForce: null, prevAngle: null, prevFloor: null, ran: true })).toEqual(['side']);
    expect(push({ force: 30, angle: 40, floor: 'wood', prevForce: 15, prevAngle: 40, prevFloor: 'wood', ran: true })).toEqual(['harder']);
    expect(push({ force: 20, angle: 35, floor: 'unknown', prevForce: 20, prevAngle: 34, prevFloor: 'unknown', ran: true })).toEqual(['measure']);
    expect(stand({ torso: 12, box: 0, reach: 0, feet: 'right', ran: true })).toEqual(['one']);
    expect(stand({ torso: 12, box: 1, reach: -20, feet: 'right', ran: true })).toEqual(['carry']);
    expect(stand({ torso: 10, box: 2, reach: 30, feet: 'both', ran: true })).toEqual(['topple']);
  });
});
