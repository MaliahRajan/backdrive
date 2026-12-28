/** A flat picture of a solid: the eye is in front of the table, a little to the right and above. */
import { matVec, type M3, type V3 } from './m3-maths';

const AZ = Math.PI / 6, EL = (25 * Math.PI) / 180;
export const project = ([x, y, z]: V3): [number, number] => [
  x * Math.cos(AZ) + y * Math.sin(AZ),
  -x * Math.sin(AZ) * Math.sin(EL) + y * Math.cos(AZ) * Math.sin(EL) + z * Math.cos(EL),
];

/** A box 1.6 long, 1 wide and 0.3 high with its own three arrows, turned by R and centred at (cx, cy). */
export function body(R: M3, cx: number, cy: number, s: number) {
  const P = (v: V3) => {
    const [u, w] = project(matVec(R, v));
    return `${(cx + s * u).toFixed(1)} ${(cy - s * w).toFixed(1)}`;
  };
  const c = (i: number): V3 => [i & 1 ? 0.8 : -0.8, i & 2 ? 0.5 : -0.5, i & 4 ? 0.15 : -0.15];
  const edges = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [1, 2, 4].filter((b) => !(i & b)).map((b) => `M${P(c(i))}L${P(c(i | b))}`)).join('');
  const arrow = (v: V3, name: string, cls: string, dash = '') => {
    const [u, w] = project(matVec(R, [v[0] * 1.18, v[1] * 1.18, v[2] * 1.18]));
    return `<path class="${cls}" ${dash} d="M${P([0, 0, 0])}L${P(v)}"/><text x="${(cx + s * u).toFixed(1)}" y="${(cy - s * w + 4).toFixed(1)}" text-anchor="middle">${name}</text>`;
  };
  return `<path class="axis" d="${edges}"/>${arrow([1.3, 0, 0], 'x', 'accent')}${arrow([0, 1.1, 0], 'y', 'second')}${arrow([0, 0, 1], 'z', 'line')}`;
}

/** The table's own axes, small and fixed, drawn in a corner so that "table x" can be found. */
export function corner(cx: number, cy: number) {
  const arms: [V3, string][] = [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z']];
  return arms.map(([v, name]) => {
    const [u, w] = project(v);
    return `<path class="line" d="M${cx} ${cy}L${(cx + 26 * u).toFixed(1)} ${(cy - 26 * w).toFixed(1)}"/><text class="dim" x="${(cx + 37 * u).toFixed(1)}" y="${(cy - 37 * w + 4).toFixed(1)}" text-anchor="middle">${name}</text>`;
  }).join('') + `<text class="dim" x="${cx + 56}" y="${cy + 12}">table axes</text>`;
}
