import { COUNT, deliver, type Qos } from '../logic/ros';

export const tasks = [
  { id: 'silent', task: 'With both sides transient local, break it: both nodes exist, yet the subscriber receives nothing.' },
  { id: 'latched', task: 'Start the subscriber late and still have it handle all 20 messages.' },
  { id: 'overflow', task: 'With reliable on both sides and a callback of 150 ms or less, lose messages anyway.' },
];
export function met(q: Qos): string[] {
  const r = deliver(q);
  return [q.pubLatched && q.subLatched && !r.connected && 'silent', q.late && r.handled.length === COUNT && 'latched', q.pubReliable && q.subReliable && r.connected && q.busy <= 150 && r.overflow > 0 && 'overflow'].filter(Boolean) as string[];
}
