import { BOX, decode, ping } from '../logic/sen-range';

export const tasks = [
  { id: 'cold', task: 'With no box, get a correct ultrasonic reading, then make the same wall read wrong by 3 cm or more.' },
  { id: 'fix', task: 'In air of 5 °C or colder, get the ultrasonic sensor within 0.5 cm.' },
  { id: 'lost', task: 'Get an ultrasonic echo from a wall, then make the sensor lose that same wall altogether.' },
  { id: 'cone', task: 'Catch the ultrasonic sensor reporting the box, then read the wall with the lidar in the same scene.' },
];

/** `history` holds one entry for each press of the button, oldest first. */
export function met({ history }: { history: string[] }): string[] {
  const runs = history.map(decode).map((p) => ({ ...p, value: ping(p) }));
  const done = new Set<string>();
  runs.forEach((r, i) => {
    const sonar = r.sensor === 'sonar';
    const sameWall = runs.slice(0, i).filter((b) => b.sensor === 'sonar' && !b.box && b.d === r.d);
    if (sonar && !r.box && Number.isFinite(r.value) && Math.abs(r.value - r.d) >= 3 && sameWall.some((b) => Math.abs(b.value - b.d) <= 0.5)) done.add('cold');
    if (sonar && !r.box && r.air <= 5 && Math.abs(r.value - r.d) <= 0.5) done.add('fix');
    if (sonar && !r.box && r.value === Infinity && sameWall.some((b) => Number.isFinite(b.value))) done.add('lost');
    if (!sonar && r.box && Math.abs(r.value - r.d) <= 0.5 && runs.slice(0, i).some((b) => b.sensor === 'sonar' && b.box && b.d === r.d && b.tilt === r.tilt && b.d > BOX.distance && Math.abs(b.value - b.d) > 3)) done.add('cone');
  });
  return tasks.map((t) => t.id).filter((id) => done.has(id));
}
