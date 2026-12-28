"""Is a contact force inside the friction cone? z is straight out of the floor."""
from math import atan, degrees, hypot

MU = 0.5


def inside_cone(fx, fy, fz):
    return fz >= 0 and hypot(fx, fy) <= MU * fz


def inside_box(fx, fy, fz):
    """A tempting shortcut that tests x and y one at a time."""
    return fz >= 0 and abs(fx) <= MU * fz and abs(fy) <= MU * fz


print(f"half angle of the cone: {degrees(atan(MU)):.1f} degrees")
for force in [(3, 0, 10), (6, 0, 10), (3, 4, 10), (4, 4, 10), (0, 0, -1)]:
    side = hypot(force[0], force[1])
    print(f"{str(force):12} sideways {side:4.2f} N  cone {inside_cone(*force)!s:5}"
          f"  box {inside_box(*force)}")
