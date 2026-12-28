"""A simulated course joint with dry friction. Angles in radians from level."""
import numpy as np

J, b = 0.02, 0.05        # inertia (kg m2), viscous friction (N m per rad/s)
MGL = 0.981              # true holding torque when level (N m)
F = 0.08                 # made-up dry friction in the gears (N m)


def reading(q, direction):
    """Motor torque at which the arm starts to creep: +1 upwards, -1 downwards.
    The last term is a made-up unevenness so that no model fits perfectly."""
    return MGL * np.cos(q) + direction * F + 0.01 * np.sin(3 * q)


def let_go(q, motor, extra_mgl=0.0, seconds=1.0, dt=0.0005):
    """Release the arm at rest. motor(q) is the torque sent; extra_mgl is a payload."""
    w = 0.0
    inertia = J + extra_mgl * 0.2 / 9.81          # payload of m kg at 0.2 m adds m * 0.04
    for _ in range(round(seconds / dt)):
        push = motor(q) - (MGL + extra_mgl) * np.cos(q) - b * w
        if w == 0.0 and abs(push) <= F:
            continue                              # dry friction holds it still
        friction = F * np.sign(w if w != 0.0 else push)
        new = w + (push - friction) / inertia * dt
        if w * new < 0:
            new = 0.0                             # it stopped on the way
        w = new
        q = q + w * dt
    return q
