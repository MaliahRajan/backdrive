from flat import grow
from astar import search

grid = grow(15)
start = (3, 9)

for goal in ((21, 9), (21, 5)):
    print("goal", goal)
    print("  weight  steps  explored")
    for weight in (0, 1, 2, 5):
        _, cost, seen = search(grid, start, goal, weight)
        print(f"  {weight:6}  {cost:5}  {len(seen):8}")
