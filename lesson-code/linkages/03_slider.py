"""A slider-crank: a turning crank pushes a block back and forth along a straight line."""
from math import cos, pi, radians, sin, sqrt

CRANK, ROD = 30, 90       # mm
FORCE = 20.0              # N pushing back on the slider


def slider(angle_deg):
    """Distance of the slider from the crank's pivot, in mm."""
    t = radians(angle_deg)
    return CRANK * cos(t) + sqrt(ROD**2 - (CRANK * sin(t))**2)


print("crank   slider   mm per radian   motor torque for 20 N")
for angle in range(0, 181, 30):
    step = 0.001                                       # degrees
    rate = (slider(angle + step) - slider(angle - step)) / (2 * step * pi / 180)
    torque = FORCE * abs(rate) / 1000                  # N·m, ignoring friction
    print(f"{angle:4}°   {slider(angle):6.1f}   {abs(rate):10.1f}   {torque:14.3f} N·m")

print(f"stroke: {slider(0) - slider(180):.0f} mm")
