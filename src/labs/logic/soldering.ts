/** Heating one joint. Matches lesson-code/soldering/02_heat.py. The numbers are chosen to be plausible, not measured. */
export const ROOM = 20;
/** Heat needed per degree (J/°C) and heat leaking away (W per degree). */
export const JOINTS = { pad: { store: 0.1, leak: 0.015 }, plane: { store: 0.6, leak: 0.06 }, splice: { store: 0.8, leak: 0.035 } };
export const TIPS = { fine: 0.05, chisel: 0.1, broad: 0.2 };
export const CONTACT = { bridged: 1, dry: 0.35, oxidised: 0.12 };
/** Temperature at which the model lets the solder flow: fully molten plus 20 °C. */
export const FLOW = { leaded: 203, free: 240 };
/** Top of the usual tip range in Kester's 245 data sheet. */
export const TOP = { leaded: 343, free: 400 };
export const LIMIT = 5;

export interface Setup { joint: keyof typeof JOINTS; tip: keyof typeof TIPS; contact: keyof typeof CONTACT; alloy: keyof typeof FLOW; tipC: number }

const into = (s: Setup) => TIPS[s.tip] * CONTACT[s.contact];
export const settlesAt = (s: Setup) => (into(s) * s.tipC + JOINTS[s.joint].leak * ROOM) / (into(s) + JOINTS[s.joint].leak);
export const timeConstant = (s: Setup) => JOINTS[s.joint].store / (into(s) + JOINTS[s.joint].leak);
export const temperature = (s: Setup, t: number) => settlesAt(s) + (ROOM - settlesAt(s)) * Math.exp(-t / timeConstant(s));
export function flowTime(s: Setup) {
  const end = settlesAt(s), need = FLOW[s.alloy];
  return end <= need ? null : timeConstant(s) * Math.log((end - ROOM) / (end - need));
}

export type Verdict = 'never' | 'slow' | 'hot' | 'good';
export function verdict(s: Setup): Verdict {
  const t = flowTime(s);
  if (t === null) return 'never';
  if (t > LIMIT) return 'slow';
  return s.tipC > TOP[s.alloy] ? 'hot' : 'good';
}

export function report(s: Setup) {
  const t = flowTime(s);
  const name = `${s.joint.padEnd(6)} ${s.tip.padEnd(6)} ${s.contact.padEnd(8)} ${s.alloy.padEnd(6)} ${s.tipC} C`;
  if (t === null) return `${name}: never flows, levels off at ${settlesAt(s).toFixed(0)} C`;
  return `${name}: flows after ${t.toFixed(1)} s${t <= LIMIT ? '' : ' (too slow)'}`;
}

/** A second bench whose settings say "small pad, chisel tip, tinned, leaded, 340 °C". One thing is not as it says. */
export const CLAIMED: Setup = { joint: 'pad', tip: 'chisel', contact: 'bridged', alloy: 'leaded', tipC: 340 };
export const FAULTS: { id: string; name: string; real: Partial<Setup>; why: string }[] = [
  { id: 'oxide', name: 'The tip is oxidised', real: { contact: 'oxidised' }, why: 'A black, dull tip passes very little heat. Clean it and coat it with fresh solder.' },
  { id: 'offset', name: 'The tip is far colder than the display says', real: { tipC: 220 }, why: 'The display shows the setting. A worn or wrong tip can sit well away from it, so measure it with a tip thermometer.' },
  { id: 'plane', name: 'The pad is joined to a large sheet of copper', real: { joint: 'plane' }, why: 'The copper carries heat away. A broader tip helps more than waiting does.' },
];
export const faultSetup = (id: string): Setup => ({ ...CLAIMED, ...FAULTS.find((f) => f.id === id)!.real });
export function checks(id: string): { id: string; name: string; result: string }[] {
  const s = faultSetup(id);
  return [
    { id: 'look', name: 'Look at the tip', result: s.contact === 'oxidised' ? 'The tip is dull and black, and solder rolls off it.' : 'The tip is bright, with a thin coat of solder.' },
    { id: 'thermo', name: 'Use a tip thermometer', result: `The tip measures ${s.tipC} °C. The display says ${CLAIMED.tipC} °C.` },
    { id: 'board', name: 'Inspect the board', result: s.joint === 'plane' ? 'The pad is connected to a wide area of copper.' : 'The pad is connected to one thin track.' },
  ];
}
