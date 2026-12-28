/** A very small behaviour tree and its delivery robot. Matches lesson-code/behaviour-trees/_bt.py. */
export type Status = 'SUCCESS' | 'FAILURE' | 'RUNNING';
export interface World { distance: number; low: boolean; blocked: boolean; weak: number; flat: boolean }
type Log = [name: string, status: Status][];

export interface Node {
  name: string;
  children: Node[];
  reactive: boolean;
  /** Result on the last tick, if this node was ticked. */
  status?: Status;
  tick(w: World, log: Log): Status;
  halt(): void;
}

function leaf(name: string, work: (w: World, count: { n: number }) => Status): Node {
  const count = { n: 0 };
  const node: Node = {
    name, children: [], reactive: false,
    tick(w, log) { const s = work(w, count); node.status = s; log.push([name, s]); return s; },
    halt() { count.n = 0; },
  };
  return node;
}

function composite(kind: 'sequence' | 'fallback', children: Node[], reactive = false): Node {
  const goOn: Status = kind === 'sequence' ? 'SUCCESS' : 'FAILURE';
  let current = 0;
  const node: Node = {
    name: kind, children, reactive,
    tick(w, log) {
      for (let i = reactive ? 0 : current; i < children.length; i++) {
        const s = children[i]!.tick(w, log);
        if (s !== goOn) {
          if (reactive) children.slice(i + 1).forEach((c) => c.halt());
          if (s === 'RUNNING') current = i;
          else node.halt();
          node.status = s;
          return s;
        }
      }
      node.halt();
      node.status = goOn;
      return goOn;
    },
    halt() { current = 0; children.forEach((c) => c.halt()); },
  };
  return node;
}

function drive(w: World): Status {
  if (w.distance >= 5) return 'SUCCESS';
  if (w.blocked || w.flat) return 'FAILURE';
  w.distance++;
  if (w.low) { w.weak++; w.flat = w.weak >= 2; }
  return w.distance >= 5 ? 'SUCCESS' : 'RUNNING';
}
const timed = (ticks: number, finish: (w: World) => void) => (w: World, count: { n: number }): Status => {
  if (w.flat) return 'FAILURE';
  if (++count.n < ticks) return 'RUNNING';
  count.n = 0;
  finish(w);
  return 'SUCCESS';
};

export interface Options { batteryFirst: boolean; reactive: boolean; recover: boolean }
export function build({ batteryFirst, reactive, recover }: Options) {
  const battery = composite('sequence', [
    leaf('battery low?', (w) => (w.low ? 'SUCCESS' : 'FAILURE')),
    leaf('dock', timed(3, (w) => { w.low = false; w.weak = 0; })),
  ]);
  const deliver = recover
    ? composite('fallback', [leaf('drive', drive), composite('sequence', [leaf('clear the way', timed(2, (w) => { w.blocked = false; })), leaf('drive', drive)])])
    : leaf('drive', drive);
  return composite('fallback', batteryFirst ? [battery, deliver] : [deliver, battery], reactive);
}

/** 'T' one tick, 'B' the battery drops low, 'X' something blocks the way. */
const clear = (n: Node) => { delete n.status; n.children.forEach(clear); };

export function run(options: Options, events: string) {
  const tree = build(options);
  const w: World = { distance: 0, low: false, blocked: false, weak: 0, flat: false };
  const lines: { log: Log; status: Status }[] = [];
  let docked = false, dockedOnTheWay = false;
  for (const e of events) {
    if (e === 'B') w.low = true;
    else if (e === 'X') w.blocked = true;
    else {
      const log: Log = [];
      clear(tree);
      const status = tree.tick(w, log);
      if (log.some(([n, s]) => n === 'dock' && s === 'SUCCESS')) { docked = true; dockedOnTheWay ||= w.distance < 5; }
      lines.push({ log, status });
    }
  }
  return { tree, world: w, lines, docked, dockedOnTheWay };
}
