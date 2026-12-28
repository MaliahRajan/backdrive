"""Can the crank go all the way round? Compare the rule with trying every angle."""
from math import acos, cos, degrees, hypot, radians, sin


def try_full_turn(crank, coupler, rocker, ground):
    """Turn the crank one degree at a time. Return (stuck angle or None, worst transmission angle)."""
    worst = 90.0
    for angle in range(360):
        ax, ay = crank * cos(radians(angle)), crank * sin(radians(angle))
        gap = hypot(ground - ax, ay)
        if gap > coupler + rocker + 1e-9 or gap < abs(coupler - rocker) - 1e-9:
            return angle, 0.0
        c = (coupler**2 + rocker**2 - gap**2) / (2 * coupler * rocker)
        mu = degrees(acos(max(-1.0, min(1.0, c))))
        worst = min(worst, mu, 180 - mu)
    return None, worst


print("crank coupler rocker ground  shortest+longest  other two   result")
for bars in [(30, 100, 70, 90), (60, 70, 60, 100), (90, 70, 80, 30), (70, 30, 80, 90)]:
    ordered = sorted(bars)
    ends, middle = ordered[0] + ordered[3], ordered[1] + ordered[2]
    stuck, worst = try_full_turn(*bars)
    result = f"stuck at {stuck}°" if stuck is not None else f"full turn, worst angle {worst:.0f}°"
    print(f"{bars[0]:5} {bars[1]:7} {bars[2]:6} {bars[3]:6} {ends:13} {middle:13}   {result}")
