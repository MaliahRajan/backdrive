/** A printed bracket 20 x 10 x 120 mm with a weight on its end. tests/unit/printing.test.ts checks it against lesson-code/printing-3d. */
export type Orientation = 'flat' | 'upright';
/** PLA tensile strengths in MPa, with the printed lines along the pull and across it. */
export const STRENGTH: Record<Orientation, number> = { flat: 39.95, upright: 7.24 };

export interface Part { orientation: Orientation; walls: number; skin: number; infill: number; mass: number }

/** Wall thickness at the two sides and `skin` thickness at the top and bottom faces of the part in use, in mm.
 *  Standing on end, every face of the cross-section is made of walls; the top and bottom layers are then only at the ends, which this ignores.
 *  `infill` is a percentage and counts as thinned-out solid material, which is generous to it. */
export function section({ orientation, walls, skin }: Part) {
  const side = walls * 0.4;
  return { side, face: orientation === 'flat' ? skin : side };
}

export function printPart(part: Part) {
  const B = 20, H = 10, L = 120, empty = 1 - part.infill / 100;
  const { side, face } = section(part);
  const b = B - 2 * side, h = H - 2 * face;
  const area = B * H - b * h * empty;
  const second = (B * H ** 3 - b * h ** 3 * empty) / 12;
  const stress = (part.mass * 9.81 * L * (H / 2)) / second;
  return { volume: (area * L) / 1000, stress, safety: STRENGTH[part.orientation] / stress };
}
