export const tasks = [
  { id: 'cycle', task: 'Turn forwards through one whole cycle: a count of 4, no errors.' },
  { id: 'back', task: 'Turn backwards past zero, to a count of −2 or lower.' },
  { id: 'lost', task: 'Find what breaks it: make the count disagree with the true position.' },
];
export function met({ position, count, errors }: { position: number; count: number; errors: number }): string[] {
  return [count === 4 && !errors && 'cycle', count <= -2 && 'back', errors > 0 && count !== position && 'lost'].filter(Boolean) as string[];
}
