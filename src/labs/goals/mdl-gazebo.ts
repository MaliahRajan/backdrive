import { BOARD, run, type Sim } from '../logic/mdl-gazebo';

export const tasks = [
  { id: 'stop', task: 'Drive to the board and stop 25 to 35 cm short of it.' },
  { id: 'silent', task: 'Fix only the /cmd_vel bridge, play the world and run: why does the robot still not move?' },
  { id: 'clock', task: 'With the computer at half speed, make the timed drive cover 1.00 m.' },
  { id: 'through', task: 'Send the robot through the board. It takes a large step and a driver that never stops (look at the clock settings).' },
];
export function met(s: { history: Sim[] }): string[] {
  const all = s.history.map((c) => ({ c, r: run(c) }));
  return [
    all.some(({ c, r }) => c.task === 'wall' && r.moved && !r.hit && !r.through && BOARD - r.x >= 0.25 - 1e-9 && BOARD - r.x <= 0.35 + 1e-9) && 'stop',
    all.some(({ c, r }) => c.playing && c.cmd === 'ros' && !r.moved) && 'silent',
    all.some(({ c, r }) => c.task === 'timed' && c.rtf < 1 && Math.abs(r.x - 1) < 0.02) && 'clock',
    all.some(({ r }) => r.through) && 'through',
  ].filter(Boolean) as string[];
}
