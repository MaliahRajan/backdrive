"""A whole path of eight sideways moves, denoised together or one at a time."""
import numpy as np

from _diff import sample

left, right = -np.ones(8), np.ones(8)
paths = np.array([left] * 5 + [right] * 5)          # demonstrations never change side
rng = np.random.default_rng(4)
noise = rng.normal(0, 1, (6, 8))

together = sample(noise, paths, 10)[-1]
alone = np.hstack([sample(noise[:, i:i + 1], paths[:, i:i + 1], 10)[-1] for i in range(8)])

for name, result in [("denoised together", together), ("each step alone", alone)]:
    print(name)
    for row in result:
        sides = "".join("L" if v < -0.5 else "R" if v > 0.5 else "?" for v in row)
        changes = int((np.diff(np.sign(row)) != 0).sum())
        print(f"   {sides}   changes of side: {changes}")
