"""The distance to the target fixes the elbow, up to its sign."""
from math import acos, degrees

L1, L2 = 0.20, 0.15

for x, y in [(0.173, 0.250), (0.200, 0.150), (0.050, 0.000), (0.300, 0.300), (0.020, 0.010)]:
    c = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    if abs(c) > 1 + 1e-9:
        print(f"({x:.3f}, {y:.3f})  cos(t2) = {c:6.3f}  no angle has this cosine")
    else:
        t2 = degrees(acos(max(-1.0, min(1.0, c))))
        print(f"({x:.3f}, {y:.3f})  cos(t2) = {round(c, 3) + 0.0:6.3f}  t2 = +{t2:.1f} or -{t2:.1f}")
