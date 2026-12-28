"""The same 0.5 kg and the same 0.2 N m of torque, at different distances from the axis."""
from math import pi, sqrt

MASS, TORQUE = 0.5, 0.2

print("distance      J      acceleration  time for a quarter turn")
for r in [0.05, 0.10, 0.20, 0.40]:
    J = MASS * r**2
    alpha = TORQUE / J                     # rad/s^2
    seconds = sqrt(2 * (pi / 2) / alpha)   # from rest: angle = alpha t^2 / 2
    print(f"{r:5.2f} m  {J:.5f} kg m^2  {alpha:6.1f} rad/s^2  {seconds:5.3f} s")
