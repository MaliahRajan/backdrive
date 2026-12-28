import math
from _flat import CELL, MAP, beam, centre, square


def cells_on_beam(x, y, angle, distance):
    """The squares a beam crosses, in order, without repeats."""
    cells = []
    for k in range(0, distance // 2 + 1):
        cell = square(x + 2 * k * math.cos(angle), y + 2 * k * math.sin(angle))
        if cell not in cells:
            cells.append(cell)
    return cells


x, y = centre(3, 9)
angle = math.radians(178)
distance, hit = beam(MAP, x, y, angle)
cells = cells_on_beam(x, y, angle, distance)
print(f"distance {distance} cm, hit: {hit}")
print("passed through:", cells[:-1])
print("ended in:", cells[-1])
