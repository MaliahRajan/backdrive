export const tasks = [
  { id: 'healthy', task: 'Step through a whole healthy tick.' },
  { id: 'stops', task: 'Unplug the IMU and find the stage where the tick fails.' },
  { id: 'late', task: 'Find what breaks it: the fault that blows the 20 ms budget.' },
];
/** `at` is the stage just stepped, `last` whether it was the final one. */
export function met({ fault, at, last }: { fault: string; at: string; last: boolean }): string[] {
  return [fault === 'none' && last && 'healthy', fault === 'imu' && at === 'sense' && 'stops', fault === 'slow' && at === 'policy' && 'late'].filter(Boolean) as string[];
}
