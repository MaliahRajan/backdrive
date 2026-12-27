import { actuator, solved } from '../logic/assemblies';

export const tasks = actuator.challenges.map(({ id, task }) => ({ id, task }));
export const met = (s: { task: string; picked: string[] }) => solved(actuator, s.task, s.picked);
