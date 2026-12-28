/** A cantilever with a weight on its tip. tests/unit/loads.test.ts checks it against lesson-code/loads-materials. */
export const MATERIALS = {
  plaAlong: { name: 'PLA, along the lines', young: 3.4e9, strength: 40e6 },
  plaAcross: { name: 'PLA, across the lines', young: 2.3e9, strength: 7.2e6 },
  aluminium: { name: 'Aluminium', young: 70e9, strength: 220e6 },
} as const;
export type Material = keyof typeof MATERIALS;

/** Width and depth in mm, length in mm, mass in kg. */
export interface Beam { material: Material; width: number; depth: number; length: number; mass: number }

export function bend({ material, width, depth, length, mass }: Beam) {
  const { young, strength } = MATERIALS[material];
  const b = width / 1000, h = depth / 1000, l = length / 1000, f = mass * 9.81;
  const second = (b * h ** 3) / 12;
  const stress = (f * l * (h / 2)) / second;
  return {
    /** Tip deflection in mm. */
    sag: ((f * l ** 3) / (3 * young * second)) * 1000,
    /** Largest stress in MPa. */
    stress: stress / 1e6,
    safety: strength / stress,
    /** Volume of material in cm³. */
    volume: (width * depth * length) / 1000,
  };
}
