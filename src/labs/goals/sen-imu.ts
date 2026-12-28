import { decode, estimate } from '../logic/sen-imu';

export const tasks = [
  { id: 'level', task: 'With the robot not speeding up, measure with the accelerometer one tilt of 10° or more nose up and one nose down.' },
  { id: 'fool', task: 'Measure a level, still board, then make the accelerometer report 10° or more while it stays level.' },
  { id: 'drift', task: 'Make the gyro estimate wrong by 10° or more.' },
  { id: 'turn', task: 'While the robot speeds up at 2 m/s² or more, get within 1° of the true tilt.' },
];

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((s) => ({ ...s, value: estimate(s), a: s.sensor === 'accel' }));
  const still = runs.filter((r) => r.a && r.accel === 0);
  const done = new Set<string>();
  if (still.some((r) => r.tilt >= 10) && still.some((r) => r.tilt <= -10)) done.add('level');
  runs.forEach((r, i) => {
    const miss = Math.abs(r.value - r.tilt);
    if (r.a && r.tilt === 0 && r.value >= 10 && runs.slice(0, i).some((b) => b.a && b.tilt === 0 && b.accel === 0)) done.add('fool');
    if (!r.a && miss >= 10 - 1e-9) done.add('drift');
    if (!r.a && r.accel >= 2 && miss < 1) done.add('turn');
  });
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
