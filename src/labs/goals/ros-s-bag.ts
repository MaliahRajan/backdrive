import { RECORDED_STOP, play, type Setup } from '../logic/ros-bag';

export const tasks = [
  { id: 'deaf', task: 'Break it: replay a bag into the driver and have no distance reading reach it at all.' },
  { id: 'mixed', task: 'Break it another way: make the driver change its mind again and again.' },
  { id: 'early', task: 'On clean replayed data only, find a setting that stops the robot at least 0.3 s sooner than the recorded run.' },
];
export function met(s: Setup): string[] {
  const p = play(s);
  const was = play({ record: 'distance', live: false, stop: RECORDED_STOP }).stopAt!;
  return [p.got === 0 && 'deaf', p.flips >= 4 && 'mixed', !s.live && p.stopAt !== null && was - p.stopAt >= 0.3 - 1e-9 && 'early'].filter(Boolean) as string[];
}
