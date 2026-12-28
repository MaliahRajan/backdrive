"""Different starts, a start near a straight elbow, and a target out of reach."""
import numpy as np

from _arm import hand, jacobian, wrapped


def solve(target, start, limit=50):
    q = np.radians(start)
    biggest = 0.0
    for step in range(limit + 1):
        miss = target - hand(q)
        if np.linalg.norm(miss) < 1e-4:
            return wrapped(q), step, np.linalg.norm(miss), biggest
        change = np.linalg.solve(jacobian(q), miss)
        biggest = max(biggest, np.degrees(np.abs(change)).max())
        q = q + change
    return wrapped(q), None, np.linalg.norm(miss), biggest


print("target (m)     start        answer (deg)       steps  miss (mm)  biggest step (deg)")
for target, start in [((0.10, 0.25), (0, 30)), ((0.10, 0.25), (90, -30)), ((0.10, 0.25), (0, 2)),
                      ((0.40, 0.10), (30, 60))]:
    q, steps, miss, biggest = solve(np.array(target), np.array(start, float))
    count = "none" if steps is None else str(steps)
    print(f"({target[0]:.2f}, {target[1]:.2f})   {str(start):10s}  ({q[0]:7.1f}, {q[1]:7.1f})  {count:>5s}  {1000 * miss:9.1f}  {biggest:10.0f}")
