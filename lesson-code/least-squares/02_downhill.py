"""Walk downhill on the cost, and see what too big a step does."""
import numpy as np
from _data import cost, reading, u


def gradient(a, c):
    miss = a * u + c - reading
    return np.sum(2 * miss * u), np.sum(2 * miss)


for rate in [0.02, 0.11]:
    a, c = 0.7, 2.5
    print(f"step size {rate}: start cost {cost(a, c):.4f}")
    for step in range(1, 9):
        ga, gc = gradient(a, c)
        a, c = a - rate * ga, c - rate * gc
        if step in [1, 2, 4, 8]:
            print(f"  step {step}: a = {a:.3f}  c = {c:.3f}  cost = {cost(a, c):.4f}")
