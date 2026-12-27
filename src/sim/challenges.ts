/** Goals for the lab. `check` is called after every control tick. */
export interface Sample { x: number; y: number; yaw: number; tilt: number; fallen: boolean; time: number; friction: number; delay: number; strength: number; payload: number; lastShove: { newtons: number; time: number } | null }
export const challenges: { id: string; name: string; task: string; check: (s: Sample) => boolean }[] = [
  { id: 'walk', name: 'First steps', task: 'Walk 1 m from where it started.', check: (s) => !s.fallen && Math.hypot(s.x, s.y) >= 1 },
  { id: 'turn', name: 'About face', task: 'Turn until it faces the other way.', check: (s) => !s.fallen && Math.abs(s.yaw) > 2.9 },
  { id: 'shove', name: 'Steady', task: 'Take a 6 N shove or harder and stay standing for 3 seconds.', check: (s) => !s.fallen && !!s.lastShove && s.lastShove.newtons >= 6 && s.time - s.lastShove.time >= 3 },
  { id: 'ice', name: 'Black ice', task: 'With floor grip at 0.3 or less, travel 0.3 m.', check: (s) => !s.fallen && s.friction <= 0.3 && Math.hypot(s.x, s.y) >= 0.3 },
  { id: 'lag', name: 'Too late', task: 'Make it fall using only control delay. No shoving.', check: (s) => s.fallen && s.delay > 0 && !s.lastShove && s.strength === 1 && s.payload === 0 && s.friction === 1 },
];
