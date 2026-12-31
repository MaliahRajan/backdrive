import sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig
from flat import grow
from astar import search

# 1. Dijkstra on a four node graph with edge costs.
AT = {"S": (110, 130), "A": (320, 40), "B": (320, 210), "G": (530, 130)}
EDGES = [("S", "A", 4, -22, -6), ("S", "B", 1, -22, 18), ("B", "A", 2, 16, 4), ("A", "G", 1, 22, -6), ("B", "G", 6, 22, 18)]
STEPS = [("S", {"S": 0, "A": 4, "B": 1, "G": "?"}, "S"), ("SB", {"S": 0, "A": 3, "B": 1, "G": 7}, "B"),
         ("SBA", {"S": 0, "A": 3, "B": 1, "G": 4}, "A"), ("SBAG", {"S": 0, "A": 3, "B": 1, "G": 4}, "G")]
for i, (done, costs, now) in enumerate(STEPS, 1):
    f = Fig(640, 270)
    for a, b, c, dx, dy in EDGES:
        on = i == 4 and (a, b) in (("S", "B"), ("B", "A"), ("A", "G"))
        f.line(*AT[a], *AT[b], "accent" if on else "line")
        f.text((AT[a][0] + AT[b][0]) / 2 + dx, (AT[a][1] + AT[b][1]) / 2 + dy, c, "t-second")
    for n, (x, y) in AT.items():
        f.circle(x, y, 24, "soft" if n in done else "box")
        f.text(x, y - 1, n)
        f.text(x, y + 14, costs[n], "dim")
    f.text(320, 262, f"taken now: {now}. Under each letter, the cheapest cost found so far", "dim")
    f.save(f"a-star/dijkstra-{i}")


def robot(f, x, y, r):
    """The robot from above: a disc with a nose, facing right."""
    f.circle(x, y, r, "soft")
    f.circle(x + 0.45 * r, y, round(0.28 * r, 1), "fill-accent")


def flat(f, grid, seen=(), route=None, marks=()):
    for r, line in enumerate(grid):
        for c, m in enumerate(line):
            if m == "#":
                f.rect(80 + c * 20, 8 + r * 20, 20, 20, "fill-ink", 0)
            elif (c, r) in seen:
                f.rect(80 + c * 20 + 1, 8 + r * 20 + 1, 18, 18, "soft", 0)
    if route:
        f.path([(90 + c * 20, 18 + r * 20) for c, r in route], "accent")
    for (c, r), t in marks:
        if t == "S":
            robot(f, 90 + c * 20, 18 + r * 20, 15)
        else:
            f.circle(90 + c * 20, 18 + r * 20, 9)
            f.text(90 + c * 20, 22 + r * 20, t)


grid = grow(15)
S, G = (3, 9), (21, 9)

# 2. Manhattan distance.
f = Fig(640, 260)
for i in range(7):
    f.line(160 + i * 50, 30, 160 + i * 50, 230, "axis")
for i in range(5):
    f.line(160, 30 + i * 50, 460, 30 + i * 50, "axis")
a, b = (210, 180), (410, 80)
f.path([a, (b[0], a[1]), b], "accent")
f.path([a, (a[0], 130), (260, 130), (260, b[1]), b], "second")
f.line(*a, *b, "line dash")
f.circle(*a, 9); f.circle(*b, 9)
f.text(188, 200, "here", "dim"); f.text(435, 72, "goal", "dim")
f.text(320, 244, "6 moves by either coloured way: 4 across and 2 up", "dim")
f.text(320, 258, "the dashed line is shorter but is not an allowed move", "dim")
f.save("a-star/manhattan")

# 3. Dijkstra against A* on the flat.
for i, (w, words) in enumerate([(0, "no hint"), (1, "Manhattan hint")], 1):
    route, cost, seen = search(grid, S, G, w)
    f = Fig(640, 360)
    flat(f, grid, seen, route, ((S, "S"), (G, "G")))
    f.text(320, 350, f"{words}: {cost} steps, {len(seen)} squares explored", "dim")
    f.save(f"a-star/compare-{i}")

# 4. A weighted hint.
G2 = (21, 5)
for i, w in enumerate((0, 1, 2, 5), 1):
    route, cost, seen = search(grid, S, G2, w)
    f = Fig(640, 360)
    flat(f, grid, seen, route, ((S, "S"), (G2, "G")))
    f.text(320, 350, f"weight {w}: {cost} steps, {len(seen)} squares explored", "dim")
    f.save(f"a-star/weight-{i}")

# 5. A charge beside walls.
extra = {}
for r in range(1, 15):
    for c in range(1, 23):
        around = grid[r - 1][c] + grid[r + 1][c] + grid[r][c - 1] + grid[r][c + 1]
        if grid[r][c] == "." and ("+" in around or "#" in around):
            extra[(c, r)] = 2
goal = (10, 3)
plain, *_ = search(grid, S, goal)
charged, *_ = search(grid, S, goal, extra=extra)
f = Fig(640, 360)
flat(f, grid, marks=())
for (c, r) in extra:
    f.circle(90 + c * 20, 18 + r * 20, 2, "fill-ink")
f.path([(90 + c * 20, 18 + r * 20) for c, r in plain], "second")
f.path([(90 + c * 20, 18 + r * 20) for c, r in charged], "accent")
for (c, r), t in ((S, "S"), (goal, "G")):
    f.circle(90 + c * 20, 18 + r * 20, 9)
    f.text(90 + c * 20, 22 + r * 20, t)
f.text(320, 350, "orange: plain. Blue: with a charge on the dotted squares. Both are 13 steps", "dim")
f.save("a-star/walls")
