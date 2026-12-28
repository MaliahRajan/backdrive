"""How fast does the tip's x move as the angle grows? Measure it with smaller and smaller nudges."""
from math import cos, radians, sin

L = 0.20
angle = radians(30)


def x(theta):
    return L * cos(theta)


print("exact answer:", f"{-L * sin(angle):.6f}", "m per radian")
print(" nudge     one side    both sides")
for h in [0.5, 0.1, 0.01, 0.001]:
    one = (x(angle + h) - x(angle)) / h
    both = (x(angle + h) - x(angle - h)) / (2 * h)
    print(f"{h:6.3f}   {one:9.6f}   {both:9.6f}")

tiny = 1e-17
print("nudge of 1e-17:", (x(angle + tiny) - x(angle)) / tiny)
