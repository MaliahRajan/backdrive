/** The model behind the C++ basics lab. tests/unit/cpp-basics.test.ts checks it against lesson-code/cpp-basics/05_lab.cpp. */
export type Kind = 'int' | 'double';
export type Pass = 'value' | 'ref' | 'const';
export const STEP = 17.5, START = 100, LIMIT = 30;

export interface Cpp { kind: Kind; pass: Pass; trips: number }
/** What compiling and running gives. `gap` is null when the compiler refuses the program. */
export function runCpp({ kind, pass, trips }: Cpp): { gap: number | null } {
  if (pass === 'const') return { gap: null };
  let gap = START;
  for (let i = 0; i < trips; i++) {
    // With a copy, the function changes its own variable and the caller's stays as it was.
    if (pass === 'ref') gap = kind === 'int' ? Math.trunc(gap - STEP) : gap - STEP;
  }
  return { gap };
}
