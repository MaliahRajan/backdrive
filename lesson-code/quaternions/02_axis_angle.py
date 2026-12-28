"""A quaternion from an axis and an angle, written w, x, y, z."""
import numpy as np


def from_axis_angle(axis, degrees):
    axis = np.array(axis, dtype=float)
    axis = axis / np.linalg.norm(axis)          # the axis must have length 1
    half = np.radians(degrees) / 2
    return np.concatenate(([np.cos(half)], np.sin(half) * axis))


for name, axis, angle in [("no turn       ", [0, 0, 1], 0),
                          ("90 about z    ", [0, 0, 1], 90),
                          ("180 about x   ", [1, 0, 0], 180),
                          ("120 about diag", [1, 1, 1], 120)]:
    q = from_axis_angle(axis, angle)
    text = "  ".join(f"{v:.3f}" for v in np.round(q, 3) + 0)
    print(f"{name}  {text}   length {np.linalg.norm(q):.3f}")
