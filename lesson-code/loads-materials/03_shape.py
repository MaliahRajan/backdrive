"""The same cross-section area, arranged four ways."""
FORCE, LENGTH, YOUNG = 4.905, 0.200, 3.4e9      # N, m, Pa

# name: (outer width, outer depth, hole width, hole depth) in mm
SHAPES = {
    "flat 20 x 5": (20, 5, 0, 0),
    "square 10 x 10": (10, 10, 0, 0),
    "on edge 5 x 20": (5, 20, 0, 0),
    "tube 15 x 15": (15, 15, 11.18, 11.18),
}

print("shape             area    I, mm⁴    sag     stress")
for name, (b, h, bi, hi) in SHAPES.items():
    area = b * h - bi * hi
    i_mm = (b * h**3 - bi * hi**3) / 12
    sag = FORCE * LENGTH**3 / (3 * YOUNG * i_mm * 1e-12)
    stress = FORCE * LENGTH * (h / 2000) / (i_mm * 1e-12)
    print(f"{name:15} {area:5.0f} mm² {i_mm:7.0f} {sag * 1000:6.2f} mm {stress / 1e6:5.1f} MPa")
