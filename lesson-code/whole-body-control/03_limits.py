import numpy as np
from scipy.optimize import lsq_linear

from _body import START, com_x, hand, jac

LOW = np.radians([60.0, 0.0, -110.0, -180.0])      # ankle, knee, hip, shoulder
HIGH = np.radians([110.0, 130.0, 20.0, 0.0])


def solve(target, steps=200):
    """Each step is a small quadratic programme: least squares with bounds."""
    q = START.copy()
    for _ in range(steps):
        A = np.vstack((30 * jac(com_x, q), jac(hand, q), 0.02 * np.eye(4)))
        b = np.concatenate(([30 * -com_x(q)], target - hand(q), np.zeros(4)))
        low = np.maximum(LOW - q, -0.05)           # stay inside the joint's range
        high = np.minimum(HIGH - q, 0.05)          # and take small steps
        q = q + lsq_linear(A, b, bounds=(low, high)).x
    return q


for target in ([0.25, 0.30], [0.45, 0.20]):
    q = solve(np.array(target))
    print(f"target {np.round(100 * np.array(target))} cm")
    print(f"  angles {np.round(np.degrees(q)).astype(int)} deg")
    print(f"  hand misses by {100 * np.linalg.norm(hand(q) - target):.1f} cm, "
          f"centre of mass at {100 * com_x(q):.1f} cm")
