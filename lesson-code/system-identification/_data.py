"""Recordings from a simulated joint: exact torques, angles read by a 4096-count encoder."""
import numpy as np

TRUE = np.array([0.02, 0.05, 0.03, 0.981])   # J, viscous b, dry friction c, gravity g
DT = 0.005                                    # 200 readings a second
STEP = 2 * np.pi / 4096                       # one encoder count


def motion(name, t):
    """Angle from level, speed and acceleration of each test motion."""
    if name == "turn":                        # round and round at a steady speed
        return t.copy(), np.ones_like(t), np.zeros_like(t)
    hang = -np.pi / 2
    waves = {"slow": [(1.0, 1.0)], "rich": [(0.8, 2.0), (0.4, 7.0)], "new": [(0.6, 3.0), (0.3, 9.0)]}[name]
    q = hang + sum(A * np.sin(k * t) for A, k in waves)
    v = sum(A * k * np.cos(k * t) for A, k in waves)
    a = -sum(A * k * k * np.sin(k * t) for A, k in waves)
    return q, v, a


def table(q, v, a):
    """One row per instant; each column is what one unknown number multiplies."""
    return np.column_stack([a, v, np.sign(v), np.cos(q)])


def record(name, seconds=8.0, w=10):
    """Return the table built from the encoder, and the torques. w is the half-width
    in samples over which speed and acceleration are worked out."""
    n = round(seconds / DT)
    t = np.arange(-w, n + w) * DT
    q, v, a = motion(name, t)
    torque = table(q, v, a) @ TRUE
    counted = np.floor(q / STEP + 0.5) * STEP
    mid = counted[w:-w]
    speed = (counted[2 * w:] - counted[:-2 * w]) / (2 * w * DT)
    accel = (counted[2 * w:] - 2 * mid + counted[:-2 * w]) / (w * DT) ** 2
    return table(mid, speed, accel), torque[w:-w]


def fit(name, w=10):
    A, torque = record(name, w=w)
    return np.linalg.lstsq(A, torque, rcond=None)[0]


def miss(params, name="new", w=10):
    """Root mean square torque error of these numbers on a recording."""
    A, torque = record(name, w=w)
    return np.sqrt(np.mean((A @ params - torque) ** 2))
