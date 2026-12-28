"""Fixed axes multiply on the left. The part's own axes multiply on the right."""
import numpy as np


def rot(axis, degrees):
    c, s = np.cos(np.radians(degrees)), np.sin(np.radians(degrees))
    if axis == "x":
        return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == "y":
        return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


roll, pitch, yaw = 10, 20, 30
R = rot("z", yaw) @ rot("y", pitch) @ rot("x", roll)
np.set_printoptions(precision=3, suppress=True)
print("R from roll 10, pitch 20, yaw 30:")
print(R)

sensor = np.array([0.10, 0.0, 0.0])     # 10 cm ahead, as the part sees it
print("10 cm ahead, on the table:", R @ sensor)
print("R.T @ R is the identity:", np.allclose(R.T @ R, np.eye(3)))
print("x cross y is z:         ", np.allclose(np.cross(R[:, 0], R[:, 1]), R[:, 2]))
