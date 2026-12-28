"""Chunks that disagree a little: the joins jerk, and averaging smooths them."""
import numpy as np

K, STEPS = 10, 60
true = np.linspace(0, 60, STEPS + K)                   # the angle the robot should pass through
rng = np.random.default_rng(3)
chunks = [true[t:t + K] + rng.normal(0, 1.0) for t in range(STEPS)]   # each guess is shifted

whole = np.concatenate([chunks[t] for t in range(0, STEPS, K)])
ensembled = []
for t in range(STEPS):
    guesses = np.array([chunks[s][t - s] for s in range(max(0, t - K + 1), t + 1)])
    weights = np.exp(-0.01 * np.arange(len(guesses)))
    ensembled.append(guesses @ weights / weights.sum())
ensembled = np.array(ensembled)

usual = true[1] - true[0]
print(f"a smooth path moves {usual:.2f} degrees each step")
print(f"largest step, whole chunks:    {np.abs(np.diff(whole)).max():.2f} degrees")
print(f"largest step, with ensemble:   {np.abs(np.diff(ensembled)).max():.2f} degrees")
