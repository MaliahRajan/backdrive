import { solved } from '../logic/assemblies';
import { rover } from '../logic/workbench-robots';

export const tasks = rover.challenges.map(({ id, task }) => ({ id, task }));
export const met = (s: { task: string; picked: string[] }) => solved(rover, s.task, s.picked);
