"""Length and direction of an arrow, and back again."""
from math import atan2, cos, degrees, hypot, radians, sin

for name, x, y in [("link 1", 0.173, 0.100), ("link 2", 0.000, 0.150),
                   ("hand", 0.173, 0.250), ("hand to cup", -0.080, 0.060)]:
    print(f"{name:12s} length {hypot(x, y):.3f} m   direction {degrees(atan2(y, x)):6.1f} deg")

length, angle = 0.20, radians(30)
print(f"0.20 m at 30 deg is ({length * cos(angle):.3f}, {length * sin(angle):.3f})")
