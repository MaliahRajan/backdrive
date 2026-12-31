/** The Lab's rover in a walled room. Centimetres, degrees and seconds. tests/unit/lab-sims.test.ts. */
import { CELL } from './flat';
import { beam } from './occupancy';
import { COURSES, openAt, score, sweep, type Bot, type Cells, type CourseId } from './workbench';

export const RADIUS = 15, SPEED = 50, TURN = 120;
export const START: Bot = { x: 2.5 * CELL, y: 13.5 * CELL, heading: -90 };
export const FLAG = { x: 21.5 * CELL, y: 2.5 * CELL };
export interface Rover { room: CourseId; bot: Bot; cells: Cells; time: number; bumps: number; travelled: number; touching: boolean }
export const rover = (room: CourseId = 'warehouse'): Rover => ({ room, bot: { ...START }, cells: new Map(), time: 0, bumps: 0, travelled: 0, touching: false });

const clear = (room: CourseId, x: number, y: number) => {
  const open = openAt(COURSES[room].map);
  return Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2).every((a) => open(x + RADIUS * Math.cos(a), y + RADIUS * Math.sin(a)));
};
export const range = (s: Rover, bearing: number) => beam([...COURSES[s.room].map], s.bot.x, s.bot.y, ((s.bot.heading + bearing) * Math.PI) / 180)[0];
/** The nearest thing in the way of the whole width of the robot. */
export const ahead = (s: Rover) => Math.min(range(s, -30), range(s, -15), range(s, 0), range(s, 15), range(s, 30));

/** `v` and `w` are from -1 to 1. A move into a wall does not happen; touching it counts once. */
export function drive(s: Rover, v: number, w: number, dt: number) {
  s.time += dt;
  s.bot.heading = ((((s.bot.heading + w * TURN * dt + 180) % 360) + 360) % 360) - 180;
  if (!v) return;
  const a = (s.bot.heading * Math.PI) / 180, step = v * SPEED * dt;
  const x = s.bot.x + step * Math.cos(a), y = s.bot.y + step * Math.sin(a);
  if (clear(s.room, x, y)) { s.bot.x = x; s.bot.y = y; s.travelled += Math.abs(step); s.touching = false; }
  else if (!s.touching) { s.touching = true; s.bumps++; }
}
export const scan = (s: Rover) => sweep(COURSES[s.room].map, s.cells, s.bot);
export const mapped = (s: Rover) => score(COURSES[s.room].map, s.cells).mapped;
export const atFlag = (s: Rover) => Math.hypot(s.bot.x - FLAG.x, s.bot.y - FLAG.y) < 25;

export interface Rules { stop: number; speed: number; prefer: 'left' | 'right' | 'open' }
/** Three rules: drive on, unless something is closer than `stop`; then turn on the spot until it is not. */
export function rules(s: Rover, r: Rules, memory: { turn: number }): [v: number, w: number] {
  if (ahead(s) >= r.stop) { memory.turn = 0; return [r.speed / SPEED, 0]; }
  memory.turn ||= r.prefer === 'left' ? -1 : r.prefer === 'right' ? 1 : range(s, 90) > range(s, -90) ? 1 : -1;
  return [0, memory.turn];
}
