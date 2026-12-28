import { batchRate, fits, type Device } from '../logic/sim-rl';

export const tasks = [
  { id: 'one', task: 'Measure a CPU and a GPU with the same number of worlds, and find a number where the CPU wins.' },
  { id: 'fast', task: 'Get more than 5,000,000 pretend world-steps each second.' },
  { id: 'copy', task: 'With 4096 worlds on the GPU, measure with and without copying, to see what copying costs.' },
  { id: 'full', task: 'Find what breaks it: ask the GPU for more worlds than its memory holds.' },
];
/** `log` lists the measurements taken, as "worlds:device:copy". */
export function met(s: { log: string[] }): string[] {
  const seen = s.log.map((m) => {
    const [w, device, copy] = m.split(':');
    return { worlds: Number(w), device: device as Device, copy: copy === 'copy' };
  });
  const has = (worlds: number, device: Device, copy?: boolean) => seen.some((m) => m.worlds === worlds && m.device === device && (copy === undefined || m.copy === copy));
  return [
    seen.some((m) => m.device === 'cpu' && has(m.worlds, 'gpu') && batchRate(m.worlds, 'cpu', false) > batchRate(m.worlds, 'gpu', false)) && 'one',
    seen.some((m) => fits(m.worlds, m.device) && batchRate(m.worlds, m.device, m.copy) > 5e6) && 'fast',
    has(4096, 'gpu', true) && has(4096, 'gpu', false) && 'copy',
    seen.some((m) => !fits(m.worlds, m.device)) && 'full',
  ].filter(Boolean) as string[];
}
