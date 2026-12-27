/** A plug, two wires and a board, probed with a model multimeter. Matches lesson-code/bench-tools. */
export const POINTS = ['Plug +', 'Plug −', 'Board +', 'Board −'] as const;
export const FAULTS = [
  { id: 'none', name: 'Nothing is wrong', why: 'Both wires are continuous, the board reads 1000 Ω and nothing bridges plus to minus.' },
  { id: 'broken', name: 'The plus wire is broken', why: 'There is no path from plug + to board +, although the board itself still reads 1000 Ω.' },
  { id: 'bridge', name: 'Plus and minus are bridged', why: 'The board should read about 1000 Ω. It reads almost nothing, so something joins the two sides.' },
  { id: 'crossed', name: 'The wires are swapped', why: 'Plug + reaches board − and plug − reaches board +. The board receives the voltage backwards.' },
] as const;
export type Fault = (typeof FAULTS)[number]['id'];
export type Mode = 'volts' | 'ohms' | 'beep' | 'amps';

const WIRE = 0.05, BOARD = 1000, BRIDGE = 0.2, SOURCE = 0.001;
export const VOLTS = 12;
export const FUSE = 0.5;
/** Model values chosen for the lab, not the figures of any particular meter. */
export const SHUNT = 1, VOLTMETER = 10e6;
export const BEEP_BELOW = 50;

type Part = [number, number, number];

function harness(fault: Fault): Part[] {
  const [redEnd, blackEnd] = fault === 'crossed' ? [3, 2] : [2, 3];
  const parts: Part[] = [[1, blackEnd, WIRE], [2, 3, BOARD]];
  if (fault !== 'broken') parts.push([0, redEnd, WIRE]);
  if (fault === 'bridge') parts.push([2, 3, BRIDGE]);
  return parts;
}

/** Voltage at each point, given resistors and the current pushed into each point. */
function solve(parts: Part[], injected: number[]) {
  const n = 4;
  const g = Array.from({ length: n }, (_, r) => [...Array.from({ length: n }, (_, c) => (r === c ? 1e-9 : 0)), injected[r]!]);
  for (const [a, b, ohms] of parts) {
    for (const [x, y] of [[a, b], [b, a]] as const) {
      g[x]![x]! += 1 / ohms;
      g[x]![y]! -= 1 / ohms;
    }
  }
  for (let c = 0; c < n; c++) {
    for (let r = c + 1; r < n; r++) {
      const k = g[r]![c]! / g[c]![c]!;
      g[r] = g[r]!.map((u, i) => u - k * g[c]![i]!);
    }
  }
  const v = [0, 0, 0, 0];
  for (let r = n - 1; r >= 0; r--) {
    let rest = g[r]![n]!;
    for (let c = r + 1; c < n; c++) rest -= g[r]![c]! * v[c]!;
    v[r] = rest / g[r]![r]!;
  }
  return v;
}

const push = (a: number, b: number, amps: number) => {
  const i = [0, 0, 0, 0];
  i[a]! += amps;
  i[b]! -= amps;
  return i;
};

/** Resistance between two points with the plug out of the supply. */
export function ohms(fault: Fault, a: number, b: number) {
  if (a === b) return 0;
  const v = solve(harness(fault), push(a, b, 1));
  return v[a]! - v[b]!;
}

/** Point voltages and supply current with the plug in a current-limited supply. `extra` is anything else connected. */
export function powered(fault: Fault, limit: number, extra: Part[] = []) {
  const parts = [...harness(fault), ...extra];
  let v = solve([...parts, [0, 1, SOURCE]], push(0, 1, VOLTS / SOURCE));
  let amps = (VOLTS - (v[0]! - v[1]!)) / SOURCE;
  const limiting = amps > limit;
  if (limiting) {
    v = solve(parts, push(0, 1, limit));
    amps = limit;
  }
  return { v, amps, limiting };
}

export interface Setup { mode: Mode; power: boolean; red: number; black: number; limit: number; fuseBlown?: boolean }
export interface Reading { display: string; note: string; blows?: boolean; value?: number }

const showOhms = (r: number) => (r > 40e6 ? 'OL' : `${r.toFixed(1)} Ω`);

export function read(fault: Fault, s: Setup): Reading {
  const { mode, power, red, black, limit } = s;
  const supply = (amps: number, limiting: boolean) => `Supply: ${(amps * 1000).toFixed(1)} mA, ${limiting ? 'at its current limit (CC)' : 'holding its voltage (CV)'}.`;
  if (mode === 'ohms' || mode === 'beep') {
    if (power) return { display: '----', note: 'Stop. Never measure resistance or continuity on a powered circuit. Switch the supply off.' };
    const r = ohms(fault, red, black);
    if (mode === 'ohms') return { display: showOhms(r), value: r, note: r > 40e6 ? 'OL means no path the meter can measure.' : 'Power is off and the plug is out.' };
    return { display: r < BEEP_BELOW ? `BEEP ${showOhms(r)}` : showOhms(r), value: r, note: r < BEEP_BELOW ? 'The meter beeps: a low-resistance path.' : 'No beep.' };
  }
  if (mode === 'volts') {
    if (!power) return { display: '0.00 V', value: 0, note: 'The supply is off, so there is no voltage to find.' };
    const p = powered(fault, limit, red === black ? [] : [[red, black, VOLTMETER]]);
    const raw = p.v[red]! - p.v[black]!;
    const value = Math.abs(raw) < 0.005 ? 0 : raw;
    return { display: `${value.toFixed(2)} V`, value, note: supply(p.amps, p.limiting) };
  }
  if (s.fuseBlown) return { display: '0.0 mA', value: 0, note: 'The mA fuse is blown, so no current can pass. This zero tells you nothing. Replace the fuse.' };
  if (!power || red === black) return { display: '0.0 mA', value: 0, note: power ? 'Both probes are on one point.' : 'The supply is off, so no current flows.' };
  const p = powered(fault, limit, [[red, black, SHUNT]]);
  const amps = (p.v[red]! - p.v[black]!) / SHUNT;
  if (Math.abs(amps) > FUSE) return { display: '0.0 mA', value: 0, blows: true, note: `${Math.abs(amps).toFixed(1)} A tried to pass through the meter and the ${FUSE * 1000} mA fuse blew.` };
  const value = Math.abs(amps) < 0.00005 ? 0 : amps;
  return { display: `${(value * 1000).toFixed(1)} mA`, value, note: `The meter is now a near-short between these points. ${supply(p.amps, p.limiting)}` };
}
