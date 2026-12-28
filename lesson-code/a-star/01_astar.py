from flat import grow
from astar import search

grid = grow(15)
start = (3, 9)

print("goal      steps   explored by Dijkstra   explored by A*")
for goal in ((8, 9), (17, 9), (16, 2), (21, 9)):
    _, cost_d, seen_d = search(grid, start, goal, weight=0)
    _, cost_a, seen_a = search(grid, start, goal, weight=1)
    assert cost_d == cost_a
    print(f"{str(goal):9} {cost_a:5} {len(seen_d):22} {len(seen_a):16}")
