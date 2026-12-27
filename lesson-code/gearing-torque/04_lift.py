# Lift the arm from level to 1 rad at full voltage, for several ratios.
import math
from importlib import import_module
out = import_module("02_output")
inertia = import_module("03_inertia")

DT = 0.0005


def lift(ratio, eta=out.ETA, goal=1.0, limit=3.0):
    """Seconds to reach `goal` rad from level, or None if it does not within `limit`."""
    stall, free = out.output(ratio, eta)
    total_j = inertia.J_ARM + inertia.reflected(ratio)
    angle = speed = 0.0
    for step in range(int(limit / DT)):
        torque = stall * (1 - speed / free)   # less torque the faster it turns
        speed += (torque - out.HOLD * math.cos(angle)) / total_j * DT
        angle += speed * DT
        if angle >= goal:
            return (step + 1) * DT
        if angle < -0.5:
            return None                       # gravity wins
    return None


if __name__ == "__main__":
    for n in [30, 50, 70, 100, 150, 200, 300, 500]:
        t = lift(n)
        print(f"ratio {n:3d}:", "cannot lift it" if t is None else f"{t:.3f} s")
    best = min((n for n in range(50, 401) if lift(n)), key=lift)
    print(f"fastest to 1 rad: ratio {best}, {lift(best):.3f} s")
