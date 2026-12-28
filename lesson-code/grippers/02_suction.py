"""The most a suction cup can hold: pressure difference times area."""
from math import pi

for diameter_mm in [10, 20, 40]:
    area = pi * (diameter_mm / 2000) ** 2          # radius in metres
    for kpa in [20, 50, 101.3]:
        force = kpa * 1000 * area
        print(f"cup {diameter_mm:2d} mm, difference {kpa:5.1f} kPa: {force:6.1f} N")

weight = 0.2 * 9.81
area = pi * 0.01 ** 2
print(f"cup on top of the box needs {weight / area / 1000:.1f} kPa")
print(f"cup on its side (friction 0.5) needs {weight / (0.5 * area) / 1000:.1f} kPa")
