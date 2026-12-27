import math

CPR = 2000          # counts per turn of the joint
SPEED = 0.5         # true speed, rad/s


def by_counting(period, windows, speed=SPEED, cpr=CPR):
    """Speed estimates: counts that arrived in each period, divided by the period."""
    seen = [math.floor(speed * k * period * cpr / (2 * math.pi)) for k in range(windows + 1)]
    return [(b - a) * 2 * math.pi / (cpr * period) for a, b in zip(seen, seen[1:])]


def by_timing(speed=SPEED, cpr=CPR, clock=1_000_000):
    """Time one count with a clock of `clock` ticks per second."""
    ticks = math.floor(2 * math.pi / cpr / speed * clock)
    return ticks, 2 * math.pi / cpr / (ticks / clock)


if __name__ == "__main__":
    print(f"true speed {SPEED} rad/s")
    for period in [0.001, 0.01, 0.1]:
        values = by_counting(period, 1000)
        step = 2 * math.pi / (CPR * period)
        print(f"period {period * 1000:5.0f} ms: one count = {step:.3f} rad/s, "
              f"readings from {min(values):.3f} to {max(values):.3f}, "
              f"mean {sum(values) / len(values):.3f}")
    ticks, estimate = by_timing()
    print(f"timing one count: {ticks} microseconds, speed {estimate:.4f} rad/s")
