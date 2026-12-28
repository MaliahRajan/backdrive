"""Same start positions for both policies, or different ones."""
import numpy as np

rng = np.random.default_rng(0)


def succeeds(skill, start):
    """A start of difficulty 0 to 1. The policy manages the easier ones; near its limit it is luck."""
    return rng.random(start.shape) < np.clip((skill - start) * 5 + 0.5, 0, 1)


experiments, trials = 20000, 20
for name, paired in [("different starts", False), ("the same starts", True)]:
    start_a = rng.random((experiments, trials))
    start_b = start_a if paired else rng.random((experiments, trials))
    difference = succeeds(0.8, start_b).sum(1) - succeeds(0.7, start_a).sum(1)
    print(f"{name:17s} B ahead {100 * (difference > 0).mean():4.1f}%   tie {100 * (difference == 0).mean():4.1f}%"
          f"   A ahead {100 * (difference < 0).mean():4.1f}%")
