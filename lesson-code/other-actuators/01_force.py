"""Pressure times area: the same small cylinder on shop air and on hydraulic oil."""
from math import pi

BORE = 0.020              # m, inside diameter of the cylinder
LEVER = 0.030             # m, from the joint to where the rod pushes

area = pi * BORE**2 / 4
print(f"piston area: {area * 1e6:.0f} mm²")
print("supply            force    torque on a 30 mm lever")
for name, bar in [("air at 6 bar", 6), ("oil at 100 bar", 100)]:
    force = bar * 1e5 * area          # 1 bar is 100 000 Pa
    print(f"{name:15} {force:6.0f} N   {force * LEVER:6.1f} N·m")
print("the course joint needs 0.981 N·m to hold level")
