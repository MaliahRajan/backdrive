"""How far a small heading error moves the box, as the robot sees it."""
from math import radians, sin

for heading in (1, 3, 10):
    for distance in (0.3, 1.0):
        moved = 2 * distance * sin(radians(heading) / 2)
        print(f"heading {heading:2} deg, box {distance:.1f} m away: moves {moved * 1000:5.1f} mm")
