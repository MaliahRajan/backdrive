import { DEFAULT, clashes, launch, type Config } from '../logic/ros-launch';

export const tasks = [
  { id: 'silent', task: 'Break it quietly: the file asks for 0.5 m, every node starts, and the driver still uses 0.3 m.' },
  { id: 'dead', task: 'Make a driver fail at start while the distance node runs on.' },
  { id: 'two', task: 'Run two robots, with no clash of names and a different stop distance for each.' },
];
export function met(c: Config): string[] {
  const p = launch(c);
  const drivers = p.filter((x) => x.name.endsWith('driver'));
  return [
    p.every((x) => x.alive) && c.name === 'wrong' && drivers.every((d) => d.stop === DEFAULT) && 'silent',
    drivers.some((d) => !d.alive) && 'dead',
    drivers.length === 2 && !clashes(p) && drivers.every((d) => d.alive) && drivers[0]!.stop !== drivers[1]!.stop && 'two',
  ].filter(Boolean) as string[];
}
