"""A cart on a rail, a model of it learned from recordings, and a controller to try in both.

The push u is an acceleration asked of the motor, in m/s². The real motor gives at most 3."""
import numpy as np

DT, STEPS, LIMIT, DRAG = 0.05, 60, 3.0, 0.5


def real(x, v, u):
    """One step of the real cart. The model never sees these three lines."""
    a = np.clip(u, -LIMIT, LIMIT) - DRAG * v
    v = v + DT * a
    return x + DT * v, v


def features(u, v):
    """What the model is allowed to combine: the push, the speed, and bends at 3 and -3."""
    u, v = np.ravel(u), np.ravel(v)
    return np.stack([u, v, np.maximum(u - 3, 0), np.maximum(-u - 3, 0)], 1)


def record(size, n=400, seed=0):
    """n random pushes of up to `size`, each from a random speed, with the measured change."""
    rng = np.random.default_rng(seed)
    u, v = rng.uniform(-size, size, n), rng.uniform(-1.5, 1.5, n)
    change = (real(0, v, u)[1] - v) / DT + rng.normal(0, 0.05, n)
    return features(u, v), change


def fit(data):
    """Least squares. A feature that is zero in every recording gets the weight zero."""
    return np.linalg.lstsq(data[0], data[1], rcond=None)[0]


def model(w):
    """A step function like `real`, made from the fitted weights."""
    def step(x, v, u):
        v = v + DT * float(features(u, v)[0] @ w)
        return x + DT * v, v
    return step


def drive(step, kp, kd):
    """Go from 0 to the mark at 1 m with push = kp * (1 - x) - kd * v.

    Returns the positions and the average distance from the mark in metres."""
    x = v = 0.0
    xs = [x]
    for _ in range(STEPS):
        x, v = step(x, v, kp * (1 - x) - kd * v)
        xs.append(float(x))
    return xs, float(np.mean([abs(1 - p) for p in xs[1:]]))


KPS, KDS = [2, 4, 8, 16, 32, 64], [2, 4, 6, 8, 12, 16]


def best(step):
    """Try every pair of gains in the given world and return the best one."""
    return min(((kp, kd) for kp in KPS for kd in KDS), key=lambda g: drive(step, *g)[1])
