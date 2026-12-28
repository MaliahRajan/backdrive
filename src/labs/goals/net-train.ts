export interface Run { data: 'clean' | 'noisy'; steps: number; loss: number; prevLoss: number; trainAcc: number; testAcc: number }

export const tasks = [
  { id: 'good', task: 'On the 200 clean examples, train a network until it gets at least 95% of the test points right.' },
  { id: 'wreck', task: 'Get the loss below 0.3, then carry on training in a way that throws it above 1.' },
  { id: 'overfit', task: 'Make a network that gets at least 90% of its training points right and at least 15 points fewer on the test points.' },
];
export function met(s: Run): string[] {
  if (s.steps === 0) return [];
  return [s.data === 'clean' && s.testAcc >= 0.95 && 'good', s.prevLoss < 0.3 && s.loss > 1 && 'wreck', s.trainAcc >= 0.9 && s.trainAcc - s.testAcc >= 0.15 - 1e-9 && 'overfit'].filter(Boolean) as string[];
}
