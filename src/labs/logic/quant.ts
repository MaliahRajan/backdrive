/** Affine 8-bit quantisation, matching ONNX's real = scale × (q − zero_point). */
export function params(values: number[], bits: number) {
  const min = Math.min(0, ...values), max = Math.max(0, ...values);
  const levels = 2 ** bits - 1;
  const scale = (max - min) / levels || 1;
  return { scale, zeroPoint: Math.round(-min / scale), levels };
}
export function roundTrip(values: number[], bits: number): number[] {
  const { scale, zeroPoint, levels } = params(values, bits);
  return values.map((v) => (Math.max(0, Math.min(levels, Math.round(v / scale) + zeroPoint)) - zeroPoint) * scale);
}
export const rmse = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]!) ** 2, 0) / a.length);

/** Weights in a fully connected network with these layer sizes (with biases). */
export const paramCount = (layers: number[]) => layers.slice(1).reduce((s, n, i) => s + (layers[i]! + 1) * n, 0);
