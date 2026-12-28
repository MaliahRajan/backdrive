/** Attention over a few made-up detections, as in lesson-code/transformers/01_attend.py. */
export interface Item { name: string; key: [number, number]; value: number }
const ball: Item = { name: 'ball', key: [1, 0], value: 80 };
const cup: Item = { name: 'cup', key: [0, 1], value: 45 };
const box: Item = { name: 'box', key: [-1, 0], value: 120 };

export const LISTS = {
  one: [ball, cup, box],
  shuffled: [box, ball, cup],
  two: [ball, cup, box, { name: 'cup', key: [0, 1], value: 150 } as Item],
};
export interface Look { list: keyof typeof LISTS; angle: number; length: number; ran: boolean }

export function softmax(scores: number[]) {
  const top = Math.max(...scores), e = scores.map((s) => Math.exp(s - top)), total = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / total);
}

export function attend({ list, angle, length }: Look) {
  const items = LISTS[list], a = (angle * Math.PI) / 180;
  const query: [number, number] = [length * Math.cos(a), length * Math.sin(a)];
  const scores = items.map((i) => i.key[0] * query[0] + i.key[1] * query[1]);
  const shares = softmax(scores);
  return { items, query, scores, shares, answer: shares.reduce((sum, s, i) => sum + s * items[i]!.value, 0) };
}
