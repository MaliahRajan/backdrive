# How far from the wall does the robot really stop?
import math


def stop_gap(speed, period, delay=0.0, stop_at=30, wall=100):
    """Gap left, in cm. `period`: seconds between readings. `delay`: seconds from reading to motors off."""
    step = speed * period                          # cm moved between readings
    moves = math.ceil((wall - stop_at) / step - 1e-9)
    seen = wall - moves * step                     # first reading at or under the limit
    return max(0.0, seen - speed * delay)


if __name__ == "__main__":
    print("read every   stops at   past the mark")
    for period in [0.05, 0.1, 0.5, 1.0, 1.5]:
        gap = stop_gap(40, period)
        print(f"{period:7.2f} s    {gap:5.1f} cm   {30 - gap:5.1f} cm")
