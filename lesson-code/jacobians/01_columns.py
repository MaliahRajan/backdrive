"""Build the columns from the picture and check them by nudging."""
import numpy as np

from _arm import jacobian, points

links = [0.20, 0.15, 0.05]
q = np.radians([30, 60, -90])

J = jacobian(q, links)
h = 1e-6
nudged = np.array([(points(q + h * e, links)[-1] - points(q - h * e, links)[-1]) / (2 * h) for e in np.eye(3)]).T
print("from the picture, metres per radian:")
print(np.round(J, 3))
print("agrees with nudging:", np.allclose(J, nudged))

speeds = np.radians([10, -20, 30])            # joint speeds, rad/s
print("hand velocity (cm/s):", np.round(100 * J @ speeds, 2))
print("tool turning rate (deg/s):", round(float(np.degrees(speeds.sum())), 1))
