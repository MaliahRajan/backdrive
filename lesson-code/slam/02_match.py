import math
from _slam import SCANS


def score(a, b, shift):
    """Mean distance from each point of scan b, moved by shift, to the nearest point of scan a."""
    total = 0.0
    for x, y in b:
        total += min(math.dist((x + shift[0], y + shift[1]), p) for p in a)
    return total / len(b)


for i, j in ((3, 23), (5, 16)):
    shifts = [(dx, dy) for dx in range(-60, 61, 5) for dy in range(-60, 61, 5)]
    best = min(shifts, key=lambda s: score(SCANS[i], SCANS[j], s))
    print(f"poses {i} and {j}: best shift {best}, mismatch {score(SCANS[i], SCANS[j], best):.1f} cm")
