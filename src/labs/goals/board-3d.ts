import { board, solved } from '../logic/assemblies';

export const tasks = board.challenges.map(({ id, task }) => ({ id, task }));
export const met = (s: { task: string; picked: string[] }) => solved(board, s.task, s.picked);
