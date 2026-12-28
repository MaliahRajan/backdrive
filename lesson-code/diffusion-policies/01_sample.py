"""Twenty random starts, cleaned up in different numbers of steps."""
import numpy as np

from _diff import demos, outcome, sample

noise = np.random.default_rng(1).normal(0, 1, (20, 1))
print("demonstrations: 5 pass left, 5 pass right")
print("steps   left  post  right")
for steps in [1, 2, 4, 10, 50]:
    l, p, r = outcome(sample(noise, demos(5), steps)[-1])
    print(f"{steps:5d}   {l:4d}  {p:4d}  {r:5d}")

print("\ndemonstrations: 2 pass left, 8 pass right")
for steps in [1, 10]:
    end = sample(noise, demos(2), steps)[-1]
    l, p, r = outcome(end)
    print(f"{steps:5d}   {l:4d}  {p:4d}  {r:5d}    average action {end.mean():+.2f}")
