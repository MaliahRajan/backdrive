"""A two-legged walker as a point on a stick, placing each foot where it wants to be."""
from math import cosh, exp, sinh, sqrt

W = sqrt(9.81 / 0.278)         # omega, from the inverted pendulum lesson
STEP = 0.35                    # seconds on each foot
LENGTH = 0.10                  # the step length we want, metres
OFFSET = LENGTH / (exp(W * STEP) - 1)


def walk(push_at, push, rule, steps=8):
    """Return how far ahead of each new foot the capture point is."""
    foot, x, v = 0.0, -LENGTH / 2, (W * LENGTH / 2) * (cosh(W * STEP) + 1) / sinh(W * STEP)
    history = []
    for n in range(steps):
        if n == push_at:
            v += push
        c, s = cosh(W * STEP), sinh(W * STEP)
        x, v = foot + (x - foot) * c + v / W * s, (x - foot) * W * s + v * c
        xi = x + v / W                          # capture point as the next foot lands
        foot = xi - OFFSET if rule == "capture" else foot + LENGTH
        history.append(xi - foot)
        if abs(x - foot) > 0.3:                 # the leg cannot reach that far
            break
    return history


print(f"offset to keep: {100 * OFFSET:.2f} cm")
for rule in ("fixed", "capture"):
    ahead = walk(push_at=2, push=0.05, rule=rule)
    print(f"{rule:8s}", " ".join(f"{100 * a:6.2f}" for a in ahead))
