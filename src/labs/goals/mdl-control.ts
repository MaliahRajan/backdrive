import { replay, type Act } from '../logic/mdl-control';

export const tasks = [
  { id: 'move', task: 'Put the elbow at 40° with its angle being reported.' },
  { id: 'blind', task: 'Break your view of the arm: make it move while /joint_states says nothing about it.' },
  { id: 'conflict', task: 'Cause a clash: ask two controllers to command the same joint.' },
  { id: 'handover', task: 'Move the elbow with the forward controller, hand over, and move it with a trajectory goal.' },
];
export function met(s: { log: Act[] }): string[] {
  const a = replay(s.log);
  return [a.seen && 'move', a.blind && 'blind', a.refused && 'conflict', a.handover && 'handover'].filter(Boolean) as string[];
}
