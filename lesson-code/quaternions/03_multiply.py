"""Combine two turns and rotate a point, with nothing but dot and cross."""
import numpy as np


def multiply(a, b):
    """Quaternions as w, x, y, z. About fixed axes, b happens first."""
    w = a[0] * b[0] - np.dot(a[1:], b[1:])
    v = a[0] * b[1:] + b[0] * a[1:] + np.cross(a[1:], b[1:])
    return np.concatenate(([w], v))


def conjugate(q):
    return q * np.array([1, -1, -1, -1])


def rotate(q, point):
    p = np.concatenate(([0], point))
    return multiply(multiply(q, p), conjugate(q))[1:]


h = np.sqrt(0.5)
qx = np.array([h, h, 0, 0])      # 90 degrees about x
qz = np.array([h, 0, 0, h])      # 90 degrees about z

both = multiply(qz, qx)          # x first, then z
print("x then z:", np.round(both, 3))
print("z then x:", np.round(multiply(qx, qz), 3))
print("nose goes to", np.round(rotate(both, np.array([1, 0, 0])), 3) + 0)
angle = 2 * np.degrees(np.arccos(both[0]))
axis = both[1:] / np.linalg.norm(both[1:])
print(f"one turn does it: {angle:.0f} degrees about", np.round(axis, 3))
