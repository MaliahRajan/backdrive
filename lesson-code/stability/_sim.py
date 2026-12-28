"""The course joint moving in a vertical plane. phi is measured from hanging straight down."""
import numpy as np

J, b, MGL = 0.02, 0.05, 0.981
TARGET = np.pi / 2                 # level
H = 0.0005                         # simulation step (s)


def run(kp, kd, period=0.001, share=1.0, seconds=4.0):
    """PD plus a share of the gravity torque, read and held once per loop period.
    Returns (time, phi, speed, V) every 10 ms, starting at rest, hanging."""
    phi, w, u = 0.0, 0.0, 0.0
    hold, keep = round(period / H), round(0.01 / H)
    out = []
    for i in range(round(seconds / H) + 1):
        if i % hold == 0:
            u = share * MGL * np.sin(phi) - kp * (phi - TARGET) - kd * w
        if i % keep == 0:
            V = 0.5 * J * w**2 + 0.5 * kp * (phi - TARGET) ** 2
            out.append((i * H, phi, w, V))
        w += (u - b * w - MGL * np.sin(phi)) / J * H
        phi += w * H
        if abs(w) > 100:              # it has run away: stop before the numbers overflow
            break
    return out


def score(rows):
    """Number of 10 ms steps in which V grew by more than 0.1% of its start,
    and the final miss in degrees (None if it ran away)."""
    V = [r[3] for r in rows]
    rises = sum(1 for a, c in zip(V, V[1:]) if c - a > 0.001 * V[0])
    ran_away = abs(rows[-1][2]) > 50
    return rises, None if ran_away else np.degrees(rows[-1][1] - TARGET)
