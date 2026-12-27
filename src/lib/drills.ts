/** Quick sums with fresh numbers every time, for the 60 second run. */
export interface Drill { q: string; answer: number; options: number[]; unit: string; how: string }
type Rand = () => number;
const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

const kinds: ((r: Rand) => Omit<Drill, 'options'> & { wrong: number[] })[] = [
  (r) => { const deg = int(r, 1, 7) * 45; const a = Math.round((deg / 360) * 4096);
    return { q: `A joint turns ${deg}°. How many encoder ticks is that, at 4096 per turn?`, answer: a, unit: 'ticks', how: `${deg} ÷ 360 × 4096`, wrong: [Math.round((deg / 360) * 1024), a * 2, a + 256] }; },
  (r) => { const hz = [20, 25, 40, 50, 100, 200][int(r, 0, 5)]!; const a = 1000 / hz;
    return { q: `A control loop runs at ${hz} Hz. How long is one tick?`, answer: a, unit: 'ms', how: `1000 ÷ ${hz}`, wrong: [a * 2, a / 2, hz] }; },
  (r) => { const n = int(r, 2, 8) * 2; const step = [2, 4, 5][int(r, 0, 2)]!; const a = n * step;
    return { q: `The simulator steps every ${step} ms and runs ${n} steps per action. How long does one action last?`, answer: a, unit: 'ms', how: `${n} × ${step}`, wrong: [a + step, a * 2, n + step] }; },
  (r) => { const k = int(r, 2, 40) * 50; const a = k * 4;
    return { q: `A network has ${k} thousand weights stored as 32-bit floats. How big is that?`, answer: a, unit: 'kB', how: `${k} thousand × 4 bytes`, wrong: [k, k * 2, k * 8] }; },
  (r) => { const g = int(r, 1, 9) * 100; const cm = int(r, 2, 8); const a = Math.round((g / 1000) * 9.81 * (cm / 100) * 100) / 100;
    return { q: `A ${g} g weight sits ${cm} cm out from a level joint. What torque holds it? (g = 9.81)`, answer: a, unit: 'N·m', how: `${g / 1000} kg × 9.81 × ${cm / 100} m`, wrong: [a * 10, a * 2, Math.round((g / 1000) * cm * 100) / 100] }; },
];

export function drill(r: Rand = Math.random): Drill {
  const { wrong, ...d } = kinds[int(r, 0, kinds.length - 1)]!(r);
  const set = new Set([d.answer, ...wrong]);
  for (let i = 1; set.size < 4; i++) set.add(Math.round((d.answer + i * Math.max(1, d.answer / 4)) * 100) / 100);
  const options = [...set].slice(0, 4).sort((a, b) => a - b);
  return { ...d, options };
}
