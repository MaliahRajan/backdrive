"""Drive the hand in a straight line by asking for joint speeds again and again."""
import numpy as np

from _arm import jacobian, points

wanted = np.array([0.05, 0.0])                # 5 cm/s along x
dt = 0.01                                     # seconds between updates


def drive(seconds, recompute):
    q = np.radians([60.0, 90.0])
    first = np.linalg.solve(jacobian(q), wanted)
    start = points(q)[-1]
    fastest = 0.0
    for _ in range(round(seconds / dt)):
        speeds = np.linalg.solve(jacobian(q), wanted) if recompute else first
        fastest = max(fastest, np.degrees(np.abs(speeds)).max())
        q = q + speeds * dt
    moved = points(q)[-1] - start
    return np.round(100 * moved, 2) + 0.0, fastest


print("after  updated every 10 ms      worked out once         fastest joint")
for seconds in (1, 2, 4):
    live, fast = drive(seconds, True)
    once, _ = drive(seconds, False)
    print(f"{seconds:2d} s   moved {str(live):16s} moved {str(once):16s} {fast:5.1f} deg/s")

print()
print("The same 5 cm/s, asked near a straight elbow:")
for elbow in (90, 30, 10, 2):
    q = np.radians([0.0, elbow])
    speeds = np.degrees(np.linalg.solve(jacobian(q), wanted))
    print(f"elbow {elbow:2d} deg: shoulder {speeds[0]:8.1f}, elbow {speeds[1]:8.1f} deg/s")
