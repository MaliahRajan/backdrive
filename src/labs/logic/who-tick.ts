// Stage times are made-up examples, the same as lesson-code/microduck/01_tick.py.
export const BUDGET = 20;
export const parts = [
  { id: 'sense', name: 'Read sensors', ms: 3, note: 'Positions from the servos and orientation from the IMU.' },
  { id: 'obs', name: 'Build observation', ms: 0.5, note: 'Pack readings, your command and the last action into 61 numbers.' },
  { id: 'policy', name: 'Run policy', ms: 2, note: 'ONNX Runtime turns 61 numbers into joint targets.' },
  { id: 'safety', name: 'Safety check', ms: 0.5, note: 'The safety layer decides what is actually allowed.' },
  { id: 'act', name: 'Write targets', ms: 1.5, note: 'Goal positions go back out on the servo bus.' },
];
export const tickTime = (policy: number) => parts.reduce((sum, p) => sum + (p.id === 'policy' ? policy : p.ms), 0);
