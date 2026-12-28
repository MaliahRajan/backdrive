export const tasks = [
  { id: 'reverse', task: 'Make the battery monitor send first and the left wheel last.' },
  { id: 'late', task: 'Make the first contest run to the very last identifier bit.' },
  { id: 'same', task: 'Break it: give two nodes the same identifier.' },
];
/** Identifiers of left wheel, right wheel and battery monitor when all three start at once. */
export function met({ left, right, battery }: { left: number; right: number; battery: number }): string[] {
  const ids = [left, right, battery];
  const distinct = new Set(ids).size === ids.length;
  const [first, second] = [...ids].sort((a, b) => a - b) as [number, number, number];
  return [
    distinct && battery < right && right < left && 'reverse',
    distinct && (first ^ second) === 1 && 'late',
    !distinct && 'same',
  ].filter(Boolean) as string[];
}
