import { solved } from '../logic/assemblies';
import { dog } from '../logic/workbench-robots';

export const tasks = dog.challenges.map(({ id, task }) => ({ id, task }));
export const met = (s: { task: string; picked: string[] }) => solved(dog, s.task, s.picked);
