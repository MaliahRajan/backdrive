# From a point back to its angle.
import math

print("     x      y     atan(y/x)    atan2(y, x)")
for x, y in [(0.16, 0.12), (-0.16, 0.12), (-0.16, -0.12), (0.16, -0.12)]:
    plain = math.degrees(math.atan(y / x))
    full = math.degrees(math.atan2(y, x))
    print(f"{x:6.2f} {y:6.2f}   {plain:9.1f}    {full:9.1f}")

print(f"straight up: {math.degrees(math.atan2(0.2, 0.0)):.1f}")
