from flat import grow
from astar import search

grid = grow(15)
start, goal = (3, 9), (10, 3)

# Charge 2 extra for stepping onto a free square that touches a '+' or '#' square.
extra = {}
for row in range(1, len(grid) - 1):
    for col in range(1, len(grid[row]) - 1):
        around = grid[row - 1][col] + grid[row + 1][col] + grid[row][col - 1] + grid[row][col + 1]
        if grid[row][col] == "." and ("+" in around or "#" in around):
            extra[(col, row)] = 2

for name, charges in (("plain", None), ("wall charge", extra)):
    route, cost, seen = search(grid, start, goal, extra=charges)
    beside = 0
    for square in route:
        if square in extra:
            beside += 1
    print(f"{name:11}: {len(route) - 1} steps, cost {cost}, {beside} route squares beside a wall")
