import { follow } from '../logic/nav-pursuit';

export const tasks = [
  { id: 'far', task: 'At one speed and lag, find a lookahead that arrives and a longer one that hits.' },
  { id: 'weave', task: 'With a motor lag of 0.6 s or more, make a lookahead of 0.15 m or less hit a wall.' },
  { id: 'ease', task: 'Find settings that hit a wall at steady speed but arrive with easing off, all else the same.' },
];
/** A run is recorded as "lookahead,speed,lag,slow". */
export function outcome(run: string) {
  const [look, speed, lag, slow] = run.split(',');
  return { look: Number(look), lag: Number(lag), slow: slow === 'true', key: `${speed},${lag}`, ...follow({ look: Number(look), speed: Number(speed), lag: Number(lag), slow: slow === 'true' }) };
}
export function met(s: { runs: string[] }): string[] {
  const last = s.runs.at(-1);
  if (!last) return [];
  const now = outcome(last), all = s.runs.map(outcome);
  return [
    all.some((a) => a.arrived && all.some((b) => b.hit && b.key === a.key && b.slow === a.slow && b.look > a.look)) && 'far',
    all.some((a) => a.hit && a.lag >= 0.6 && a.look <= 0.15) && 'weave',
    all.some((a) => a.arrived && a.slow && all.some((b) => b.hit && !b.slow && b.key === a.key && b.look === a.look)) && 'ease',
  ].filter(Boolean) as string[];
}
