from collections import deque

from flat import grow

START = (3, 9)    # (column, row), in the left room
GOAL = (21, 9)    # in the right room


def neighbours(grid, square):
    col, row = square
    found = []
    for c, r in ((col, row - 1), (col + 1, row), (col, row + 1), (col - 1, row)):
        if grid[r][c] == ".":
            found.append((c, r))
    return found


def breadth_first(grid, start, goal):
    """Return the route as a list of squares (or None) and how many squares were explored."""
    came_from = {start: None}
    queue = deque([start])
    explored = 0
    while queue:
        square = queue.popleft()          # the one that has waited longest
        explored += 1
        if square == goal:
            route = []
            while square is not None:     # walk back to the start
                route.append(square)
                square = came_from[square]
            route.reverse()
            return route, explored
        for step in neighbours(grid, square):
            if step not in came_from:
                came_from[step] = square
                queue.append(step)
    return None, explored


grid = grow(15)
route, explored = breadth_first(grid, START, GOAL)

for row, line in enumerate(grid):
    text = ""
    for col, mark in enumerate(line):
        if (col, row) == START:
            text += "S"
        elif (col, row) == GOAL:
            text += "G"
        elif (col, row) in route:
            text += "o"
        else:
            text += mark
    print(text)

print()
print(f"explored {explored} squares")
print(f"route: {len(route) - 1} steps, {(len(route) - 1) * 20} cm")
