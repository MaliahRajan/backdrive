"""The flat used in the planning lessons: two rooms and one doorway, seen from above."""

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


def too_close(col, row, radius_cm):
    """Is any wall or furniture square within radius_cm of the centre of this square?"""
    x = col * CELL + CELL // 2
    y = row * CELL + CELL // 2
    for r, line in enumerate(MAP):
        for c, mark in enumerate(line):
            if mark == "#":
                dx = max(c * CELL - x, 0, x - (c + 1) * CELL)
                dy = max(r * CELL - y, 0, y - (r + 1) * CELL)
                if dx * dx + dy * dy <= radius_cm * radius_cm:
                    return True
    return False


def grow(radius_cm):
    """The map for a round robot: '#' is solid, '+' is too close for its centre, '.' is free."""
    grown = []
    for row, line in enumerate(MAP):
        new_line = ""
        for col, mark in enumerate(line):
            if mark == "#":
                new_line += "#"
            elif too_close(col, row, radius_cm):
                new_line += "+"
            else:
                new_line += "."
        grown.append(new_line)
    return grown


if __name__ == "__main__":
    for line in MAP:
        print(line)
