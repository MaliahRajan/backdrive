"""The two-link arm used by the next two programs. Angles in radians, lengths in metres."""
import numpy as np

L1, L2 = 0.20, 0.15


def hand(q):
    t1, t2 = q
    return np.array([L1 * np.cos(t1) + L2 * np.cos(t1 + t2),
                     L1 * np.sin(t1) + L2 * np.sin(t1 + t2)])


def jacobian(q):
    t1, t2 = q
    s1, c1 = np.sin(t1), np.cos(t1)
    s12, c12 = np.sin(t1 + t2), np.cos(t1 + t2)
    return np.array([[-L1 * s1 - L2 * s12, -L2 * s12],
                     [L1 * c1 + L2 * c12, L2 * c12]])


def numerical(f, q, h=1e-5):
    """Nudge one input at a time; each nudge fills one column."""
    columns = []
    for i in range(len(q)):
        step = np.zeros(len(q))
        step[i] = h
        columns.append((f(q + step) - f(q - step)) / (2 * h))
    return np.array(columns).T
