"""The flat of the planning lessons as shapes and points, in cm: x right, y down from the top."""
from math import ceil, sqrt

CELL = 20       # each square of the map is 20 cm by 20 cm
RADIUS = 15     # the round robot, in cm

MAP = [
    "########################",
    "#.......###.#.....######",
    "#...........#.....######",
    "#...........#.....######",
    "#...###.....#..........#",
    "#...###.....#..........#",
    "#...........#..........#",
    "#...............####...#",
    "#..................#...#",
    "#..................#...#",
    "#...........#......#...#",
    "#...........#...####...#",
    "#..#####....#..........#",
    "#..#####....#..........#",
    "#...........#..........#",
    "########################",
]
SOLID = [(c * CELL, r * CELL) for r, line in enumerate(MAP) for c, mark in enumerate(line) if mark == "#"]


def clear(x, y):
    """May the centre of the robot be at this point? Touching counts as a hit."""
    for left, top in SOLID:
        dx = max(left - x, 0, x - (left + CELL))
        dy = max(top - y, 0, y - (top + CELL))
        if dx * dx + dy * dy <= RADIUS * RADIUS:
            return False
    return True


def distance(a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    return sqrt(dx * dx + dy * dy)


def segment_clear(a, b, spacing=5):
    """Test points at most `spacing` cm apart along the straight line from a to b."""
    n = max(1, ceil(distance(a, b) / spacing))
    for i in range(1, n + 1):
        if not clear(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n):
            return False
    return clear(a[0], a[1])


class Random:
    """A small generator that gives the same numbers on every computer, and in the lab."""

    def __init__(self, seed):
        self.state = seed * 1000003 % 2147483647
        for _ in range(5):
            self.next()

    def next(self):
        self.state = self.state * 48271 % 2147483647
        return self.state / 2147483647


if __name__ == "__main__":
    for line in MAP:
        print(line)
    print()
    print("start (70, 190) clear:", clear(70, 190))
    print("goal (430, 190) clear:", clear(430, 190))
    print("straight line between them clear:", segment_clear((70, 190), (430, 190)))
