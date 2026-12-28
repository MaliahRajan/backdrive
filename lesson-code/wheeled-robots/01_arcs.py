"""Forward speed, turn rate and turning radius for pairs of wheel speeds."""
from math import degrees, pi

W = 0.16      # distance between the wheels (m)
r = 0.03      # wheel radius (m)

print("left  right   forward  turn     radius   wheels")
print(" m/s    m/s       m/s  deg/s         m   rpm")
for left, right in [(0.20, 0.20), (0.15, 0.25), (0.00, 0.20), (-0.10, 0.10), (0.20, 0.10)]:
    v = (right + left) / 2
    w = (right - left) / W
    radius = "straight" if w == 0 else f"{v / w + 0.0:8.3f}"
    rpm = [speed / r * 60 / (2 * pi) for speed in (left, right)]
    print(f"{left:5.2f}  {right:5.2f}  {v:8.3f}  {degrees(w):5.1f}  {radius:>8}  {rpm[0]:4.0f} {rpm[1]:4.0f}")
