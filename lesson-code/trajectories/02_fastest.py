"""The shortest time each shape allows, given a speed limit and an acceleration limit."""
from math import sqrt

VMAX, AMAX = 120.0, 360.0      # deg/s and deg/s2 (made-up joint limits)


def cubic_time(d):
    return max(1.5 * d / VMAX, sqrt(6 * d / AMAX))


def quintic_time(d):
    return max(15 / 8 * d / VMAX, sqrt(10 / sqrt(3) * d / AMAX))


def trapezoid_time(d):
    if d >= VMAX**2 / AMAX:            # long enough to reach top speed
        return d / VMAX + VMAX / AMAX
    return 2 * sqrt(d / AMAX)          # speed up, then straight away slow down


print("move    cubic  quintic  trapezoid")
for d in (5, 20, 40, 90, 180):
    print(f"{d:4d}   {cubic_time(d):6.3f}  {quintic_time(d):7.3f}  {trapezoid_time(d):9.3f}")

# Two joints together: the slowest one sets the time for both.
moves = {"shoulder": 90.0, "elbow": 30.0}
T = max(quintic_time(d) for d in moves.values())
print(f"\nboth joints take {T:.3f} s")
for name, d in moves.items():
    print(f"  {name}: peak speed {15 / 8 * d / T:.1f} deg/s")
