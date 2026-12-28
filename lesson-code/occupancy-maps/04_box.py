import math
from _flat import MAP
from importlib import import_module

mapping = import_module("03_map")
BOX = (6, 9)
world = [line if r != BOX[1] else line[:BOX[0]] + "#" + line[BOX[0] + 1:] for r, line in enumerate(MAP)]

for limit in (3.5, 100):
    grid = {}
    for _ in range(20):
        mapping.scan(world, grid, "A", limit=limit)   # the box is there
    after = 0
    while mapping.mark(grid, *BOX) != ".":
        mapping.scan(MAP, grid, "A", limit=limit)     # the box has gone
        after += 1
    print(f"limit {limit:5.1f}: {after} scans before the square reads free again")
