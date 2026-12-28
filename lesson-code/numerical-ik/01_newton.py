"""Guess, measure the miss, solve for a step, repeat."""
import numpy as np

from _arm import hand, jacobian, wrapped

target = np.array([0.10, 0.25])
q = np.radians([0.0, 30.0])

print("step   angles (deg)        miss (mm)")
for step in range(8):
    miss = target - hand(q)
    a = wrapped(q)
    print(f"{step:3d}   ({a[0]:7.2f}, {a[1]:7.2f})   {1000 * np.linalg.norm(miss):9.4f}")
    if np.linalg.norm(miss) < 1e-4:            # 0.1 mm
        break
    q = q + np.linalg.solve(jacobian(q), miss)
