"""The rotation matrix at 30 degrees: its columns are where the two axes end up."""
import numpy as np


def rot(theta):
    c, s = np.cos(theta), np.sin(theta)
    return np.array([[c, -s], [s, c]])


R = rot(np.radians(30))
np.set_printoptions(precision=3, suppress=True)
print(R)
print("x axis goes to ", R @ np.array([1.0, 0.0]))
print("y axis goes to ", R @ np.array([0.0, 1.0]))
print("(0.2, 0.0) to  ", R @ np.array([0.2, 0.0]))
print("(0.1, 0.05) to ", R @ np.array([0.1, 0.05]))
