import { run, type Options } from '../logic/behaviour-tree';

export const tasks = [
  { id: 'deliver', task: 'Block the way while the robot is on the move, and still get it all 5 metres.' },
  { id: 'flat', task: 'Break it: let the battery drop low mid-drive and find a tree that drives until the battery is flat.' },
  { id: 'safe', task: 'Drop the battery mid-drive, and have the robot dock and then arrive without ever going flat.' },
];
export function met(s: Options & { events: string }): string[] {
  const r = run(s, s.events);
  const movedBefore = (mark: string) => s.events.includes(mark) && run(s, s.events.slice(0, s.events.indexOf(mark))).world.distance > 0 && run(s, s.events.slice(0, s.events.indexOf(mark))).world.distance < 5;
  return [movedBefore('X') && r.world.distance === 5 && 'deliver', movedBefore('B') && r.world.flat && 'flat', movedBefore('B') && r.dockedOnTheWay && !r.world.flat && r.world.distance === 5 && 'safe'].filter(Boolean) as string[];
}
