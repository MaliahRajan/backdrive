"""Damped least squares: ask for a small miss and a small step at once."""
import numpy as np

from _arm import hand, jacobian, wrapped


def damped_step(J, miss, lam):
    return J.T @ np.linalg.solve(J @ J.T + lam ** 2 * np.eye(2), miss)


def solve(target, start, lam, links, limit=200):
    q = np.radians(start)
    biggest = 0.0
    for step in range(limit):
        miss = target - hand(q, links)
        change = damped_step(jacobian(q, links), miss, lam)
        if np.linalg.norm(miss) < 1e-4 or np.abs(change).max() < 1e-4:
            break
        biggest = max(biggest, np.degrees(np.abs(change)).max())
        q = q + change
    return wrapped(q), step, 1000 * np.linalg.norm(target - hand(q, links)), biggest


two = [0.20, 0.15]
print("two joints                     steps  miss (mm)  biggest step (deg)")
for name, target, start in [("reachable, start near straight", (0.10, 0.25), (0.0, 2.0)),
                            ("out of reach", (0.40, 0.10), (30.0, 60.0))]:
    for lam in (0.03, 0.10):
        _, steps, miss, biggest = solve(np.array(target), np.array(start), lam, two)
        print(f"{name:30s} lam={lam:.2f} {steps:4d}  {miss:9.1f}  {biggest:10.0f}")

print()
print("three joints, one target, three starts:")
three = [0.20, 0.15, 0.05]
for start in [(0.0, 30.0, 30.0), (90.0, -30.0, -30.0), (10.0, 90.0, -90.0)]:
    q, steps, miss, _ = solve(np.array((0.10, 0.25)), np.array(start), 0.03, three)
    print(f"  from {str(start):22s} to ({q[0]:6.1f}, {q[1]:6.1f}, {q[2]:6.1f})  miss {miss:.1f} mm")
