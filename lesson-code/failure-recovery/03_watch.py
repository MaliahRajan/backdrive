"""Catch a move that is not going to plan: a tracking tolerance and a timeout."""


def watch(readings, target, tolerance=5.0, limit=2.0, period=0.1):
    """readings: joint angle (deg) every `period` s. The plan is 30 deg/s up to target."""
    for i, angle in enumerate(readings):
        t = i * period
        planned = min(30 * t, target)
        if abs(planned - angle) > tolerance:
            return f"abort at {t:.1f} s: {abs(planned - angle):.0f} deg behind plan"
        if abs(target - angle) <= 1:
            return f"done at {t:.1f} s"
        if t >= limit:
            return f"abort at {t:.1f} s: out of time"
    return "no more readings"


healthy = [min(3 * i, 45) for i in range(30)]
blocked = [min(3 * i, 12) for i in range(30)]     # something stops the arm at 12 deg
sagging = [min(3 * i, 42) for i in range(30)]     # ends 3 deg short and stays there
for name, readings in [("healthy", healthy), ("blocked", blocked), ("sagging", sagging)]:
    print(f"{name:8} {watch(readings, 45)}")
