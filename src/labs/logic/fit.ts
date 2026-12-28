/** The plate and pin models behind the CAD lab. tests/unit/cad.test.ts checks them against lesson-code/cad. */
export const HOLE = 4, MARGIN = 6, SHRINK = 0.3, PIN = 8;

export type Positions = 'typed' | 'linked';
/** Plastic left, in mm, between each 4 mm hole and the nearer end of a plate `width` mm long. */
export function margins(width: number, positions: Positions): [number, number] {
  const left = positions === 'typed' ? 8 : MARGIN + HOLE / 2;
  const right = positions === 'typed' ? 52 : width - MARGIN - HOLE / 2;
  return [left - HOLE / 2, width - right - HOLE / 2];
}

/** How an 8 mm pin meets a hole drawn `drawn` mm across on the lab's imaginary printer. */
export function pinFit(drawn: number): 'stuck' | 'slides' | 'rattles' {
  const gap = drawn - SHRINK - PIN;
  return gap < 0.05 ? 'stuck' : gap <= 0.35 + 1e-9 ? 'slides' : 'rattles';
}
