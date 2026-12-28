"""The three basic rotation matrices, each turning 90 degrees."""
import numpy as np


def rot(axis, degrees):
    """Rotation matrix about the table's x, y or z axis."""
    c, s = np.cos(np.radians(degrees)), np.sin(np.radians(degrees))
    if axis == "x":
        return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == "y":
        return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def show(v):
    """Round away the dust left by the computer, then print as whole numbers."""
    return (np.round(v) + 0).astype(int)


for axis in "xyz":
    R = rot(axis, 90)
    print(f"turn about {axis}: x arrow -> {show(R[:, 0])}  y arrow -> {show(R[:, 1])}  z arrow -> {show(R[:, 2])}")
