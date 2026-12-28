import type { Job, Run } from '../logic/ros-services';

export const tasks = [
  { id: 'ignored', task: 'Break it: ask the server to stop while the robot is moving, and let it drive the full 2 m anyway.' },
  { id: 'stopped', task: 'Cancel an action goal so that the robot stops short of 2 m.' },
  { id: 'aborted', task: 'Have an action server give up by itself and report it.' },
];
export function met(s: Job & Pick<Run, 'status' | 'asked'>): string[] {
  return [s.asked && s.status === 'succeeded' && 'ignored', s.kind === 'action' && s.asked && s.status === 'canceled' && 'stopped', s.kind === 'action' && s.status === 'aborted' && 'aborted'].filter(Boolean) as string[];
}
