export const tasks = [
  { id: 'copy', task: 'Record a demonstration and have the policy reach the goal.' },
  { id: 'drift', task: 'Find what breaks it: start the policy off course and watch it miss.' },
  { id: 'recover', task: 'Teach it to recover: reach the goal even from off course.' },
];
export function met({ pushed, reached }: { pushed: boolean; reached: boolean }): string[] {
  return [!pushed && reached && 'copy', pushed && !reached && 'drift', pushed && reached && 'recover'].filter(Boolean) as string[];
}
