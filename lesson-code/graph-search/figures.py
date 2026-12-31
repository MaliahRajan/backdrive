import sys
from collections import deque
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig
from flat import grow

SMALL = [".....", ".##..", "...#.", ".#..."]
S, OX, OY = 56, 180, 16


def robot(f, x, y, r):
    """The robot from above: a disc with a nose, facing right."""
    f.circle(x, y, r, "soft")
    f.circle(x + 0.45 * r, y, round(0.28 * r, 1), "fill-accent")


def centre(c, r):
    return OX + c * S + S / 2, OY + r * S + S / 2


def small(f, lit=(), labels=None):
    for r, line in enumerate(SMALL):
        for c, m in enumerate(line):
            cls = "fill-ink" if m == "#" else ("soft" if (c, r) in lit else "box")
            f.rect(OX + c * S, OY + r * S, S, S, cls, 0)
    for (c, r), v in (labels or {}).items():
        x, y = centre(c, r)
        f.text(x, y + 5, v)


def nbrs(c, r):
    for x, y in ((c, r - 1), (c + 1, r), (c, r + 1), (c - 1, r)):
        if 0 <= y < 4 and 0 <= x < 5 and SMALL[y][x] == ".":
            yield x, y


# 1. From grid to graph.
for i, words in enumerate(["a grid: black squares are blocked", "one dot, a graph node, in each free square", "an edge between free squares that share a side"], 1):
    f = Fig(640, 270)
    small(f)
    free = [(c, r) for r in range(4) for c in range(5) if SMALL[r][c] == "."]
    if i >= 3:
        for a in free:
            for b in nbrs(*a):
                f.line(*centre(*a), *centre(*b), "accent")
    if i >= 2:
        for a in free:
            f.circle(*centre(*a), 7, "box")
    f.text(320, 262, words, "dim")
    f.save(f"graph-search/graph-{i}")

# 2. Breadth-first waves and the walk back.
dist, came = {(0, 0): 0}, {(0, 0): None}
q = deque([(0, 0)])
while q:
    a = q.popleft()
    for b in nbrs(*a):
        if b not in dist:
            dist[b], came[b] = dist[a] + 1, a
            q.append(b)
for i, limit in enumerate((0, 1, 2, 4, max(dist.values())), 1):
    f = Fig(640, 270)
    shown = {k: str(v) for k, v in dist.items() if v <= limit}
    small(f, [k for k, v in dist.items() if v == limit], shown)
    f.text(320, 262, f"all squares within {limit} step{'' if limit == 1 else 's'} of the top left corner", "dim")
    f.save(f"graph-search/wave-{i}")

route = [(4, 3)]
while came[route[-1]]:
    route.append(came[route[-1]])
for i, n in enumerate((2, 4, len(route)), 1):
    f = Fig(640, 270)
    small(f, route[:n], {k: str(v) for k, v in dist.items()})
    f.text(320, 262, "from the goal, follow each square back to the one that found it", "dim")
    f.save(f"graph-search/back-{i}")


# 3. The flat: oldest first against newest first.
def run(newest):
    grid = grow(15)
    start, goal = (3, 9), (8, 9)
    came, waiting, seen = {start: None}, [start], []
    while waiting:
        a = waiting.pop() if newest else waiting.pop(0)
        seen.append(a)
        if a == goal:
            break
        c, r = a
        for b in ((c, r - 1), (c + 1, r), (c, r + 1), (c - 1, r)):
            if grid[b[1]][b[0]] == "." and b not in came:
                came[b] = a
                waiting.append(b)
    path = [goal]
    while came[path[-1]]:
        path.append(came[path[-1]])
    return grid, seen, path


for i, newest in enumerate((False, True), 1):
    grid, seen, path = run(newest)
    f = Fig(640, 360)
    for r, line in enumerate(grid):
        for c, m in enumerate(line):
            if m == "#":
                f.rect(80 + c * 20, 8 + r * 20, 20, 20, "fill-ink", 0)
            elif (c, r) in seen:
                f.rect(80 + c * 20 + 1, 8 + r * 20 + 1, 18, 18, "soft", 0)
    f.path([(90 + c * 20, 18 + r * 20) for c, r in path], "accent")
    for (c, r), t in (((3, 9), "S"), ((8, 9), "G")):
        if t == "S":
            robot(f, 90 + c * 20, 18 + r * 20, 15)
        else:
            f.circle(90 + c * 20, 18 + r * 20, 9)
            f.text(90 + c * 20, 22 + r * 20, t)
    f.text(320, 350, f"{'newest' if newest else 'oldest'} first: {len(path) - 1} steps, {len(seen)} squares explored", "dim")
    f.save(f"graph-search/order-{i}")

# 4. Fewest edges is not least distance.
f = Fig(640, 230)
a, b, c = (140, 170), (320, 40), (500, 170)
mids = [(230, 170), (320, 170), (410, 170)]
f.line(*a, *b, "second"); f.line(*b, *c, "second")
f.line(*a, *c, "accent")
for p in [a, b, c] + mids:
    f.circle(*p, 9)
f.text(200, 90, "5 m", "t-second"); f.text(440, 90, "5 m", "t-second")
f.text(320, 200, "four short edges, 6 m in all", "t-accent")
f.text(110, 195, "start", "dim"); f.text(530, 195, "goal", "dim")
f.text(320, 18, "two long edges, 10 m in all", "t-second")
f.save("graph-search/unequal")

# 5. Newest first on the small map: squares numbered in the order they are explored.
came, stack, order = {(0, 0): None}, [(0, 0)], []
while stack:
    a = stack.pop()
    order.append(a)
    if a == (4, 3):
        break
    for b in nbrs(*a):
        if b not in came:
            came[b] = a
            stack.append(b)
for i, n in enumerate((2, 4, 6, len(order)), 1):
    f = Fig(640, 270)
    seen = order[:n]
    small(f, [seen[-1]], {k: str(j + 1) for j, k in enumerate(seen)})
    f.text(320, 262, "newest first: numbers show the order of exploring", "dim")
    f.save(f"graph-search/stack-{i}")
print([(n, order[n - 1]) for n in (2, 4, 6, len(order))], order)
