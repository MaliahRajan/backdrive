import math
from importlib import import_module

arm = import_module("01_measures")


def swings(kp):
    """P only, joint lying flat so gravity is out of the way."""
    return arm.simulate(kp, seconds=8.0, gravity=False)


def grows(kp):
    trace = swings(kp)
    early = max(abs(a - 30) for t, a in trace if 2 < t <= 4)
    late = max(abs(a - 30) for t, a in trace if 6 < t <= 8)
    return late > early


def period_of(trace):
    """Time between upward crossings of the target, averaged."""
    ups = [t for (_, a0), (t, a) in zip(trace, trace[1:]) if a0 < 30 <= a and t > 1]
    return (ups[-1] - ups[0]) / (len(ups) - 1)


def ultimate():
    low, high = 1.0, 20.0
    for _ in range(20):
        mid = (low + high) / 2
        low, high = (low, mid) if grows(mid) else (mid, high)
    return low, period_of(swings(low))


if __name__ == "__main__":
    ku, tu = ultimate()
    print(f"simulated: Ku = {ku:.2f} N·m/rad, Tu = {tu:.3f} s")
    b, j, lag = arm.FRICTION, arm.INERTIA, arm.LAG
    formula_ku = b / lag + b * b / j
    formula_tu = 2 * math.pi / math.sqrt(b / (j * lag))
    print(f"formula:   Ku = {formula_ku:.2f} N·m/rad, Tu = {formula_tu:.3f} s")
