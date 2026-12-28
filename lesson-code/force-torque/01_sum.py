"""Add up every force on one body: a 1.5 kg camera hung from two cords."""
from math import cos, radians, sin

mass = 1.5
weight = (0.0, -mass * 9.81)


def cord(tension, degrees):
    """The pull of a cord as (x, y). The angle is measured from the x axis."""
    return (tension * cos(radians(degrees)), tension * sin(radians(degrees)))


for tension in [8.0, 14.715, 20.0]:
    forces = [weight, cord(tension, 30), cord(tension, 150)]
    total_x = sum(f[0] for f in forces)
    total_y = sum(f[1] for f in forces)
    total_x = 0.0 if abs(total_x) < 1e-9 else total_x   # rounding dust
    total_y = 0.0 if abs(total_y) < 1e-9 else total_y
    print(f"cord pull {tension:6.3f} N  total ({total_x:.2f}, {total_y:+.2f}) N")
