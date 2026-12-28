"""A robot seen from the side: shank, thigh, trunk and arm, with the ankle at (0, 0).

x is forwards and z is up, in metres. q holds four joint angles in radians:
ankle, knee, hip and shoulder. The first is measured from the floor ahead,
each of the others from the link before it.
"""
import numpy as np

LENGTHS = np.array([0.15, 0.15, 0.20, 0.20])
MASSES = np.array([1.0, 1.0, 3.0, 0.5])        # each at the middle of its link
FOOT = 0.07                                    # the foot reaches this far each way
START = np.radians([80.0, 20.0, -15.0, -145.0])


def joints(q):
    """Ankle, knee, hip, shoulder and hand positions, one per row."""
    a = np.cumsum(q)
    steps = np.column_stack((LENGTHS * np.cos(a), LENGTHS * np.sin(a)))
    return np.vstack(([0.0, 0.0], np.cumsum(steps, axis=0)))


def hand(q):
    return joints(q)[-1]


def com_x(q):
    p = joints(q)
    return MASSES @ ((p[:-1, 0] + p[1:, 0]) / 2) / MASSES.sum()


def jac(f, q, h=1e-6):
    """Jacobian of f at q by central differences, one column per joint."""
    cols = [(np.atleast_1d(f(q + d)) - np.atleast_1d(f(q - d))) / (2 * h) for d in np.eye(4) * h]
    return np.column_stack(cols)


def pinv(J, damping=0.0):
    """Damped least squares: Jt (J Jt + lambda^2 I)^-1."""
    return J.T @ np.linalg.inv(J @ J.T + damping**2 * np.eye(len(J)))
