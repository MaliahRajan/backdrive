# A cable tied on both sides of a hinge: how far apart are the ties as it bends?
import math


def span(h, a, b, angle):
    """Distance in mm between the ties. h: height above the axis; a, b: along each link."""
    t = math.radians(angle)
    x = b * math.cos(t) - h * math.sin(t) + a
    y = b * math.sin(t) + h * math.cos(t) - h
    return math.hypot(x, y)


print("angle   on the axis   20 mm above")
for angle in [-90, -45, 0, 45, 90]:
    print(f"{angle:5}   {span(0, 40, 40, angle):11.1f}   {span(20, 40, 40, angle):11.1f}")
