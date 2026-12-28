/** A small fixed-seed generator for the filter labs, so every run of a lab is the same. */
export function noise(seed: number) {
  let x = seed;
  const uniform = () => (x = (x * 48271) % 2147483647) / 2147483647;
  /** Roughly bell-shaped, mean 0 and standard deviation 1: twelve even draws added up, less 6. */
  return () => {
    let sum = -6;
    for (let i = 0; i < 12; i++) sum += uniform();
    return sum;
  };
}
