/** A ball seen by a pinhole camera. tests/unit/vis.test.ts checks this against lesson-code/camera-model. */

export const W = 640, H = 480, CX = 320, CY = 240;

export interface Scene { size: number; z: number; x: number; f: number }

export const project = (X: number, Z: number, f: number) => f * X / Z + CX;
export const fov = (f: number) => (2 * Math.atan(CX / f) * 180) / Math.PI;

/** `size` is the ball's diameter in centimetres; x and z are in metres. Null when z is 0. */
export function picture({ size, z, x, f }: Scene) {
  if (Math.abs(z) < 1e-9) return null;
  const u = project(x, z, f), width = Math.abs((f * size) / 100 / z);
  return { u, width, inside: u >= 0 && u < W };
}

export const reference: Scene = { size: 7, z: 1, x: 0.2, f: 500 };
export function matches(s: Scene) {
  const a = picture(s), b = picture(reference)!;
  return !!a && s.z > 0 && Math.abs(a.u - b.u) <= 1 && Math.abs(a.width - b.width) <= 0.5;
}
