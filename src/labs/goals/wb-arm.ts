import { solved } from '../logic/assemblies';
import { sixAxis } from '../logic/workbench-robots';

export const tasks = sixAxis.challenges.map(({ id, task }) => ({ id, task }));
export const met = (s: { task: string; picked: string[] }) => solved(sixAxis, s.task, s.picked);
