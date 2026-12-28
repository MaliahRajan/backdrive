"""The same sum for any number of links: add the angle, add the arrow."""
from math import cos, degrees, radians, sin


def chain(lengths, angles):
    x = y = heading = 0.0
    for length, angle in zip(lengths, angles):
        heading += radians(angle)
        x += length * cos(heading)
        y += length * sin(heading)
    return x, y, heading


for lengths, angles in [((0.20, 0.15), (30, 60)), ((0.20, 0.15, 0.05), (30, 60, -90))]:
    x, y, heading = chain(lengths, angles)
    print(f"{len(lengths)} links: ({x:.3f}, {y:.3f}), last link points at {degrees(heading):.0f} deg")
