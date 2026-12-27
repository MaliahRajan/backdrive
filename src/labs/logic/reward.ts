/** A toy stand-in for training: score a few hand-made gaits with your weights and
 *  see which one an optimiser would be pushed towards. No learning happens here. */
export const terms = [
  { id: 'velocity', label: 'Track commanded speed', sign: 1, real: 2.0 },
  { id: 'upright', label: 'Stay upright', sign: 1, real: 2.0 },
  { id: 'airTime', label: 'Lift the feet', sign: 1, real: 3.0 },
  { id: 'smooth', label: 'Penalty: jerky actions', sign: -1, real: 0.1 },
  { id: 'slip', label: 'Penalty: foot slip', sign: -1, real: 0.1 },
] as const;
export type TermId = (typeof terms)[number]['id'];
export type Weights = Record<TermId, number>;
export interface Gait { id: string; name: string; note: string; scores: Weights }
export const gaits: Gait[] = [
  { id: 'still', name: 'Statue', note: 'Stands perfectly and never moves.', scores: { velocity: 0.05, upright: 1, airTime: 0, smooth: 0, slip: 0 } },
  { id: 'shuffle', name: 'Shuffle', note: 'Slides its feet along the floor.', scores: { velocity: 0.8, upright: 0.95, airTime: 0.05, smooth: 0.5, slip: 2.5 } },
  { id: 'hop', name: 'Frantic hop', note: 'Fast, high and violent.', scores: { velocity: 0.85, upright: 0.35, airTime: 1, smooth: 6, slip: 0.8 } },
  { id: 'walk', name: 'Walk', note: 'Alternates feet and lands softly.', scores: { velocity: 0.85, upright: 0.85, airTime: 0.6, smooth: 1.2, slip: 0.4 } },
];
export const realWeights = Object.fromEntries(terms.map((t) => [t.id, t.real])) as Weights;
export const score = (g: Gait, w: Weights) => terms.reduce((sum, t) => sum + t.sign * w[t.id] * g.scores[t.id], 0);
export const winner = (w: Weights) => gaits.reduce((a, b) => (score(b, w) > score(a, w) ? b : a));
