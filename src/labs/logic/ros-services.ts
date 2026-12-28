/** A small model of a long job asked for as a service or as an action. tests/unit/ros-services.test.ts checks it against lesson-code/. Not ROS. */
export interface Job { kind: 'service' | 'action'; acceptsCancel: boolean; threads: 'one' | 'many'; obstacle: boolean }
export type Status = 'idle' | 'running' | 'succeeded' | 'canceled' | 'aborted';
export interface Run { status: Status; t: number; pos: number; asked: boolean; log: string[] }
export const SPEED = 0.25;
export const GOAL = 2;
export const WALL = 1.25;
export const idle = (): Run => ({ status: 'idle', t: 0, pos: 0, asked: false, log: [] });

export function send(job: Job): Run {
  return { ...idle(), status: 'running', log: [job.kind === 'action' ? 'client: goal sent; server: accepted' : 'client: request sent; waiting for the one reply'] };
}

/** One second of driving. */
export function step(job: Job, r: Run): Run {
  if (r.status !== 'running') return r;
  const t = r.t + 1;
  let pos = Math.min(r.pos + SPEED, GOAL);
  const log = [...r.log];
  const end = (status: Status, line: string): Run => ({ ...r, t, pos, status, log: [...log, `t=${t} s: ${line}`] });
  if (job.obstacle && pos >= WALL) {
    pos = WALL;
    return end('aborted', job.kind === 'action' ? 'obstacle: server ends the goal as ABORTED' : 'obstacle: server replies success=False');
  }
  if (pos >= GOAL) return end('succeeded', job.kind === 'action' ? 'result: SUCCEEDED' : 'reply: success=True');
  if (job.kind === 'action') log.push(`t=${t} s: feedback, ${(GOAL - pos).toFixed(2)} m remaining`);
  return { ...r, t, pos, log };
}

/** The client asks the server to stop the job. */
export function cancel(job: Job, r: Run): Run {
  if (r.status === 'idle') return r;
  const say = (line: string, change: Partial<Run> = {}): Run => ({ ...r, ...change, log: [...r.log, `t=${r.t} s: ${line}`] });
  if (r.status !== 'running') return say('nothing is running, so there is nothing to stop');
  const asked = r.pos > 0;      // the missions count only a request made while the robot is moving
  if (job.kind === 'service') return say('a service has no way to ask: the server carries on', { asked });
  if (job.threads === 'one') return say('cancel request waits: the only thread is busy driving', { asked });
  if (!job.acceptsCancel) return say('server refuses the cancel request and carries on', { asked });
  return say('cancel accepted: wheels stopped, CANCELED', { asked, status: 'canceled' });
}
