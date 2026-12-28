import { run, type Event, type Table } from '../logic/tool-fsm';

export const tasks = [
  { id: 'recover', task: 'Cause a fault, recover from it safely and still arrive at the wall.' },
  { id: 'surprise', task: 'Make the robot drive off the moment a fault is reset, with nobody pressing Start.' },
  { id: 'blind', task: 'Leave the robot driving after 1.5 seconds or more without a single reading.' },
];

export interface FsmState { table: Table; timeout: boolean; events: Event[] }

export function met(s: FsmState): string[] {
  const { state, silent, trace } = run(s.events, s.table, s.timeout);
  const fault = trace.findIndex((t) => t.to === 'FAULT');
  const last = trace.at(-1);
  return [
    s.table === 'careful' && fault >= 0 && state === 'ARRIVED' && 'recover',
    s.table === 'careless' && last?.from === 'FAULT' && last.to === 'DRIVING' && 'surprise',
    state === 'DRIVING' && silent >= 1500 && 'blind',
  ].filter(Boolean) as string[];
}
