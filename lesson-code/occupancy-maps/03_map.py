import math
from _flat import CELL, MAP, beam, centre, square

HIT = math.log(0.7 / 0.3)
MISS = math.log(0.4 / 0.6)
SPOTS = {"A": (3, 9), "B": (9, 3), "C": (15, 6), "D": (20, 12)}


def scan(world, grid, spot, shift=0, limit=3.5):
    """Add one scan to the grid. The robot believes it is `shift` squares to the right of the truth."""
    x, y = centre(*SPOTS[spot])
    passed, ends = set(), set()
    for i in range(90):
        angle = math.radians(4 * i + 2)
        distance, hit = beam(world, x, y, angle)
        for k in range(0, distance // 2):
            col, row = square(x + shift * CELL + 2 * k * math.cos(angle), y + 2 * k * math.sin(angle))
            passed.add((col, row))
        if hit:
            ends.add(square(x + shift * CELL + distance * math.cos(angle), y + distance * math.sin(angle)))
    for cell in passed | ends:
        col, row = cell
        if 0 <= row < len(MAP) and 0 <= col < len(MAP[0]):
            l = grid.get(cell, 0.0) + (HIT if cell in ends else MISS)
            grid[cell] = max(-limit, min(limit, l))


def mark(grid, col, row):
    p = 1 - 1 / (1 + math.exp(grid.get((col, row), 0.0)))
    return "#" if p >= 0.65 else "." if p <= 0.25 else "?"


def count(grid):
    """(cells known and right, cells known and wrong)"""
    right = wrong = 0
    for row, line in enumerate(MAP):
        for col, truth in enumerate(line):
            m = mark(grid, col, row)
            if m != "?":
                right += m == truth
                wrong += m != truth
    return right, wrong


def show(grid):
    for row in range(len(MAP)):
        print("".join(mark(grid, col, row) for col in range(len(MAP[0]))))


if __name__ == "__main__":
    for spots, shift in (("AAA", 0), ("AAABBBCCCDDD", 0), ("AAABBBCCCDDD", 2)):
        grid = {}
        for i, spot in enumerate(spots):
            # with shift, the robot's position is only wrong at B and D
            scan(MAP, grid, spot, shift if spot in "BD" else 0)
        right, wrong = count(grid)
        print(f"scans {spots}, error {shift} squares: right {right}, wrong {wrong}")
    grid = {}
    for spot in "AAABBBCCCDDD":
        scan(MAP, grid, spot)
    show(grid)
