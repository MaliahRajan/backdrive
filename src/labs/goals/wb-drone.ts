import { solved } from '../logic/assemblies';
import { drone } from '../logic/workbench-robots';

export const tasks = drone.challenges.map(({ id, task }) => ({ id, task }));
export const met = (s: { task: string; picked: string[] }) => solved(drone, s.task, s.picked);
