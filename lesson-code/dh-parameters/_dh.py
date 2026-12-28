"""One Denavit-Hartenberg step, in the order Lynch and Park use. Angles in degrees, lengths in metres."""
import numpy as np


def rot_x(deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1]])


def rot_z(deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]])


def shift(x=0.0, z=0.0):
    T = np.eye(4)
    T[0, 3], T[2, 3] = x, z
    return T


def dh(alpha, a, d, theta):
    """Turn about x, slide along x, slide along z, turn about z."""
    return rot_x(alpha) @ shift(x=a) @ shift(z=d) @ rot_z(theta)


def chain(rows):
    T = np.eye(4)
    for row in rows:
        T = T @ dh(*row)
    return T


def show(v):
    return "(" + ", ".join(f"{n + 0.0:6.3f}" for n in np.round(v, 3)) + ")"
