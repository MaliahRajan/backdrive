/** The function in the python-functions lab. tests/unit/python-functions.test.ts checks it against lesson-code/. */
export type Style = 'order' | 'swapped' | 'default' | 'named';
export type Body = 'return' | 'print';
export interface Call { gap: number; limit: number; style: Style; body: Body }
export const DEFAULT_LIMIT = 30;

export const mustStop = (gap: number, limit = DEFAULT_LIMIT) => gap <= limit;

/** What reaches each parameter, the answer the function works out and what the caller receives. */
export function run({ gap, limit, style, body }: Call) {
  const [gapIn, limitIn] = style === 'swapped' ? [limit, gap] : style === 'default' ? [gap, DEFAULT_LIMIT] : [gap, limit];
  const answer = mustStop(gapIn, limitIn);
  return { gapIn, limitIn, answer, received: body === 'return' ? answer : null };
}

export const callText = (style: Style, gap: number, limit: number) =>
  ({ order: `must_stop(${gap}, ${limit})`, swapped: `must_stop(${limit}, ${gap})`, default: `must_stop(${gap})`, named: `must_stop(limit_cm=${limit}, gap_cm=${gap})` })[style];
