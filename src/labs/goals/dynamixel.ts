export const tasks = [
  { id: 'move', task: 'Turn the horn to 180°.' },
  { id: 'read', task: 'Move to 270°, then read back 3072 ticks.' },
  { id: 'ignored', task: 'Find what breaks it: send a goal that does not move the servo.' },
];
/** The state just after a packet was sent. */
export function met(s: { op: string; id: number; torque: boolean; angle: number }): string[] {
  if (s.id !== 1) return [];
  return [
    s.op === 'goal' && s.torque && s.angle === 180 && 'move',
    s.op === 'read' && s.angle === 270 && 'read',
    s.op === 'goal' && !s.torque && 'ignored',
  ].filter(Boolean) as string[];
}
