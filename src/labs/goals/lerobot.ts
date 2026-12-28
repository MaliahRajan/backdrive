export const tasks = [
  { id: 'copy', task: 'Record at least two demonstrations and have the policy reach the goal.' },
  { id: 'drift', task: 'Find what breaks it: start the policy off course and watch it miss.' },
  { id: 'recover', task: 'Teach it to recover: reach the goal even from off course.' },
];
/** `onCourse`: the same demonstrations reach the goal from the usual start. */
export function met({ demos, pushed, reached, onCourse }: { demos: number; pushed: boolean; reached: boolean; onCourse: boolean }): string[] {
  return [!pushed && reached && demos >= 2 && 'copy', pushed && !reached && onCourse && 'drift', pushed && reached && demos >= 2 && 'recover'].filter(Boolean) as string[];
}
