import { act, fresh, type Action } from '../logic/cpp-container';

export const tasks = [
  { id: 'lose', task: 'Lose a log for good.' },
  { id: 'keep', task: 'Make a second container see the line that a removed one wrote.' },
  { id: 'stale', task: 'Break it: run a container that does not use the default STOP_CM now saved in your file.' },
  { id: 'fresh', task: 'Change the default STOP_CM and get a container to stop at the new value.' },
];
/** `actions` is every button pressed since the start, in order. */
export function met({ actions }: { actions: Action[] }): string[] {
  const d = actions.reduce(act, fresh());
  return [
    d.lost > 0 && 'lose',
    d.box?.volume && d.volume >= 2 && 'keep',
    d.stale && 'stale',
    d.box && d.code !== 30 && d.box.stop === d.code && 'fresh',
  ].filter(Boolean) as string[];
}
