"""Cut a rod into small pieces, treat each as a point mass, and add up m r^2."""
MASS, LENGTH = 0.3, 0.2


def rod_inertia(pieces, start):
    """start: where the left end of the rod is, measured from the axis."""
    total = 0.0
    for i in range(pieces):
        r = start + (i + 0.5) * LENGTH / pieces   # middle of this piece
        total += MASS / pieces * r**2
    return total


for pieces in [1, 2, 10, 100, 1000]:
    print(f"{pieces:5d} pieces: about the end {rod_inertia(pieces, 0.0):.6f}"
          f"   about the middle {rod_inertia(pieces, -LENGTH / 2):.6f}")
print(f"formulas:     about the end {MASS * LENGTH**2 / 3:.6f}"
      f"   about the middle {MASS * LENGTH**2 / 12:.6f}")
