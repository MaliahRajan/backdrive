/** Small plain models of ROS 2 behaviour. tests/unit/ros.test.ts checks them against lesson-code/. Not ROS. */

export interface Shell { ros: boolean; overlay: boolean; busy: string; built: boolean; nodes: string[]; last: 'ok' | 'no-command' | 'no-package' | 'no-file' | 'refused' }
export type Command = 'source-ros' | 'build' | 'source-ws' | 'distance' | 'driver' | 'list' | 'new-terminal' | 'stop-all';
export const start = (): Shell => ({ ros: false, overlay: false, busy: '', built: false, nodes: [], last: 'ok' });

/** One command typed into the current terminal. Returns the new state and what the terminal prints. */
export function run(s: Shell, c: Command): { state: Shell; out: string } {
  const say = (out: string, change: Partial<Shell> = {}, last: Shell['last'] = 'ok') => ({ state: { ...s, ...change, last }, out });
  if (c === 'new-terminal') return say('(a fresh terminal: nothing is sourced yet)', { ros: false, overlay: false, busy: '' });
  if (c === 'stop-all') return say('(Ctrl+C in every terminal: all nodes stop)', { nodes: [], busy: '' });
  if (s.busy) return say(`(this terminal is busy running ${s.busy}: open a new terminal)`, {}, 'refused');
  if (c === 'source-ros') return say('(ROS 2 sourced: no output)', { ros: true });
  if (c === 'source-ws') return s.built ? say('(workspace sourced, with ROS underneath it: no output)', { ros: true, overlay: true })
    : say('bash: install/setup.bash: No such file or directory', {}, 'no-file');
  if (c === 'build') return s.ros ? say('Summary: 1 package finished', { built: true })
    : say('(this model builds only after ROS is sourced, as the tutorials instruct)', {}, 'refused');
  if (!s.ros) return say('ros2: command not found', {}, 'no-command');
  if (c === 'list') return say(s.nodes.length ? [...s.nodes].sort().join('\n') : '(no nodes running)');
  if (!s.overlay) return say("Package 'wall_bot' not found", {}, 'no-package');
  return say(`(/${c} is running; this terminal is now busy)`, { nodes: [...s.nodes, `/${c}`], busy: `/${c}` });
}

export interface Qos { pubReliable: boolean; subReliable: boolean; pubLatched: boolean; subLatched: boolean; pubDepth: number; subDepth: number; busy: number; lossy: boolean; late: boolean }
export const COUNT = 20;
export const PERIOD = 100;
export const JOIN = 1000;
export const qosDefaults: Qos = { pubReliable: true, subReliable: true, pubLatched: false, subLatched: false, pubDepth: 10, subDepth: 10, busy: 50, lossy: false, late: false };

/** A subscriber can ask for no more than the publisher offers. */
export const compatible = (q: Qos) => !(q.subReliable && !q.pubReliable) && !(q.subLatched && !q.pubLatched);

/**
 * One publisher sends messages 1..20, one every 100 ms. The subscriber's callback takes `busy` ms.
 * A lossy link loses every fourth message on its first try; only a reliable pair sends it again.
 */
export function deliver(q: Qos) {
  const connected = compatible(q);
  const handled: number[] = [];
  let lost = 0, overflow = 0;
  if (connected) {
    const join = q.late ? JOIN : 0;
    const arrivals: [number, number][] = [];
    const before = Array.from({ length: COUNT }, (_, i) => i + 1).filter((n) => (n - 1) * PERIOD < join);
    if (q.pubLatched && q.subLatched) for (const n of before.slice(-q.pubDepth)) arrivals.push([join, n]);
    for (let n = 1; n <= COUNT; n++) {
      const t = (n - 1) * PERIOD;
      if (t < join) continue;
      if (q.lossy && n % 4 === 0 && !(q.pubReliable && q.subReliable)) lost++;
      else arrivals.push([t, n]);
    }
    const queue: number[] = [];
    let free = 0;
    const work = (until: number) => {
      while (queue.length && free <= until) { handled.push(queue.shift()!); free += q.busy; }
    };
    for (const [t, n] of arrivals) {
      work(t);
      if (!queue.length && free <= t) { handled.push(n); free = t + q.busy; continue; }
      queue.push(n);
      if (queue.length > q.subDepth) { queue.shift(); overflow++; }
    }
    work(Infinity);
  }
  return { connected, handled, lost, overflow, missed: COUNT - handled.length };
}
