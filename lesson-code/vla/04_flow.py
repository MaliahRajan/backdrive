"""Flow matching for one number: follow a learned direction from noise to an action."""
import numpy as np

actions = np.array([-1.1, -1.0, -0.9, 0.9, 1.0, 1.1])     # demonstrations: two good answers


def direction(x, tau):
    """The average of (action - noise) over all ways of arriving at x at time tau.

    Worked out exactly from the six demonstrations; a real model learns it with a network."""
    score = -(x[:, None] - tau * actions) ** 2 / (2 * (1 - tau) ** 2)
    share = np.exp(score - score.max(1, keepdims=True))
    share /= share.sum(1, keepdims=True)
    return (share @ actions - x) / (1 - tau)


noise = np.random.default_rng(1).normal(0, 1, 20)
for steps in [1, 2, 10]:
    x = noise.copy()
    for i in range(steps):
        x = x + direction(x, i / steps) / steps
    near = int((np.abs(np.abs(x) - 1) < 0.2).sum())
    print(f"{steps:2d} steps: {near:2d} of 20 samples end near a demonstrated action, "
          f"{int((x < -0.5).sum())} on the left")
