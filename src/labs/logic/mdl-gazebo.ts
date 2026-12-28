/** A robot, a thin board and one driver node: a small model of a simulator joined to ROS 2. Not Gazebo. */
export type Way = 'ros' | 'gz' | 'off';
export interface Sim {
  task: 'wall' | 'timed';
  cmd: Way; // which side the /cmd_vel bridge takes messages from
  scan: Way; // the same for the distance reading
  clock: boolean;
  simTime: boolean;
  playing: boolean;
  step: number; // simulator step, milliseconds
  rtf: number; // simulated seconds per real second
}
export const BOARD = 1.5; // metres from the start to the board
export const THICK = 0.05;
export interface Result { x: number; moved: boolean; hit: boolean; through: boolean }

/** Run the world for eight simulated seconds. The driver goes at 0.5 m/s to 30 cm from the board,
 *  or, in the timed task, at 0.25 m/s for four seconds of its own clock. */
export function run(s: Sim): Result {
  const h = s.step / 1000;
  const commandArrives = s.cmd === 'ros', scanArrives = s.scan === 'gz';
  let x = 0, v = 0, hit = false, through = false, lastScan = -1;
  if (!s.playing) return { x, moved: false, hit, through };
  for (let i = 0; i * s.step < 8000; i++) {
    const t = (i * s.step) / 1000; // simulated time
    if (s.task === 'timed') {
      // The node's own clock: simulated time if it asks for it (stuck at 0 with no /clock), else the wall clock.
      const now = s.simTime ? (s.clock ? t : 0) : t / s.rtf;
      v = commandArrives && now < 4 - 1e-9 ? 0.25 : 0;
    } else if (scanArrives && commandArrives && Math.floor(t * 10 + 1e-9) > lastScan) {
      lastScan = Math.floor(t * 10 + 1e-9);
      v = BOARD - x > 0.3 + 1e-9 ? 0.5 : 0;
    }
    const next = x + v * h;
    if (!through && next > BOARD + 1e-9) {
      // Contact is only looked for where the robot is at the end of a step.
      if (next >= BOARD + THICK - 1e-9) through = true;
      else {
        hit = true;
        x = BOARD;
        continue;
      }
    }
    x = next;
  }
  return { x, moved: x > 1e-9, hit, through };
}
