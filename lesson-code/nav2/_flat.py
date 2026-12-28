"""The flat from the planning lessons, and a model of one laser-like beam."""
import math

CELL = 20  # each square is 20 cm by 20 cm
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


def centre(col, row):
    return (col * CELL + CELL / 2, row * CELL + CELL / 2)


def square(x, y):
    return (int(x // CELL), int(y // CELL))


def beam(world, x, y, angle, reach=250):
    """Walk out from (x, y) in 2 cm steps. Returns (distance, hit)."""
    for k in range(1, reach // 2 + 1):
        d = 2 * k
        col, row = square(x + d * math.cos(angle), y + d * math.sin(angle))
        if world[row][col] == "#":
            return d, True
    return reach, False
