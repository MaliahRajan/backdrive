import importlib
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig, Plot
from room import MAP, segment_clear

prm = importlib.import_module("01_roadmap")
tree = importlib.import_module("02_rrt")
odds_shortcut = None
K, OX, OY = 1.0, 80, 6          # pixels per cm, and the corner of the map


def P(p):
    return (OX + p[0] * K, OY + p[1] * K)


def flat(f):
    for r, line in enumerate(MAP):
        for c, m in enumerate(line):
            if m == "#":
                f.rect(OX + c * 20, OY + r * 20, 20, 20, "fill-ink", 0)


def robot(f, x, y, r):
    """The robot from above: a disc with a nose, facing right."""
    f.circle(x, y, r, "soft")
    f.circle(x + 0.45 * r, y, round(0.28 * r, 1), "fill-accent")


def ends(f):
    for p, t in ((tree.START, "S"), (tree.GOAL, "G")):
        if t == "S":
            robot(f, *P(p), 15 * K)
        else:
            f.circle(*P(p), 10)
            f.text(P(p)[0], P(p)[1] + 4, t)


def scene(words):
    f = Fig(640, 350)
    flat(f)
    f.text(320, 344, words, "dim")
    return f


# Roadmap, step by step (80 points, 8 nearest).
points, links = prm.roadmap(80, 8, seed=3)
route, length = prm.shortest(points, links)
for i, words in enumerate(("80 random points where the robot fits",
                           "each joined to near points it can reach in a straight line",
                           f"the shortest way through the links: {length:.0f} cm"), 1):
    f = scene(words)
    if i >= 2:
        for a, near in enumerate(links):
            for b in near:
                if a < b:
                    f.line(*P(points[a]), *P(points[b]), "axis")
    if i == 3:
        f.path([P(p) for p in route], "accent")
    for p in points[2:]:
        f.circle(*P(p), 2.5, "fill-ink")
    ends(f)
    f.save(f"sampling-planners/roadmap-{i}")

# How big a grid gets.
f = Fig(640, 250)
f.text(320, 24, "Squares in a grid with 36 steps along each joint (10 degrees each)", "dim")
for i, (joints, note) in enumerate(((2, "an arm on a table"), (4, "four joints"), (6, "a common arm"))):
    y = 60 + i * 62
    f.text(130, y + 4, f"{joints} joints", "", "end")
    bar = 40 + i * 150
    f.rect(145, y - 14, bar, 26, "soft", 4)
    f.text(155 + bar, y + 4, f"{36 ** joints:,}", "", "start")
    f.text(145, y + 30, note, "dim", "start")
f.text(320, 244, "Bar lengths are not to scale: each row is 1,296 times the one above", "dim")
f.save("sampling-planners/grid-size")

# One step of the tree.
nodes = [(120, 230), (190, 200), (250, 225), (200, 130)]
parents = [None, 0, 1, 1]
sample = (480, 70)
near = nodes[3]
import math
d = math.dist(near, sample)
new = (near[0] + (sample[0] - near[0]) * 90 / d, near[1] + (sample[1] - near[1]) * 90 / d)
for i, words in enumerate(("throw a random point", "find the nearest point already in the tree",
                           "take one step towards the throw", "clear of obstacles: keep the new point and its link"), 1):
    f = Fig(640, 280)
    for n, parent in enumerate(parents):
        if parent is not None:
            f.line(*nodes[parent], *nodes[n])
    f.rect(330, 165, 120, 70, "fill-ink", 0)
    f.circle(*sample, 7, "soft")
    f.text(sample[0], sample[1] - 16, "random point", "dim")
    if i >= 2:
        f.line(*near, *sample, "line dash")
        f.circle(*near, 11, "box")
        f.text(near[0] - 18, near[1] - 6, "nearest", "dim", "end")
    if i >= 3:
        f.line(*near, *new, "accent" if i == 4 else "second")
        f.circle(*new, 6, "fill-accent")
        f.text(new[0] + 6, new[1] + 22, "new", "dim", "start")
    for n in nodes:
        f.circle(*n, 5, "fill-ink")
    f.text(nodes[0][0], nodes[0][1] + 22, "start", "dim")
    f.text(320, 270, words, "dim")
    f.save(f"sampling-planners/step-{i}")

# A whole tree from the real program.
grown, parent, route, used = tree.rrt(3)
f = scene(f"seed 3: route found on try {used}, with {len(grown)} points in the tree")
for n, p in enumerate(parent):
    if p is not None:
        f.line(*P(grown[p]), *P(grown[n]))
f.path([P(p) for p in route], "accent")
ends(f)
f.save("sampling-planners/tree")

# Shortcuts.
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()):
    odds = importlib.import_module("03_odds")
short = odds.shortcut(route)
for i, (line, words) in enumerate(((route, f"as grown: {tree.length(route):.0f} cm"),
                                   (short, f"after shortcuts: {tree.length(short):.0f} cm (dashed: before)")), 1):
    f = scene(words)
    if i == 2:
        f.path([P(p) for p in route], "line dash")
    f.path([P(p) for p in line], "accent")
    for p in line:
        f.circle(*P(p), 3, "fill-ink")
    ends(f)
    f.save(f"sampling-planners/shortcut-{i}")

# Testing a segment too coarsely: the dividing wall, grown to 50 cm across.
f = Fig(640, 260)
f.text(320, 18, "A link that crosses a wall, tested at points along it", "dim")
for x0, start, step, title in ((10, 80, 60, "every 60 cm: all clear"), (340, 20, 20, "every 20 cm: hit")):
    f.rect(x0 + 90, 40, 100, 170, "soft", 0)
    f.rect(x0 + 120, 40, 40, 170, "fill-ink", 0)
    a, b = x0 + start, x0 + start + 240    # a 120 cm link, drawn at 2 pixels per cm
    f.line(a, 125, b, 125, "accent")
    for k in range(0, 240 + 1, step * 2):
        hit = x0 + 90 <= a + k <= x0 + 190
        f.circle(a + k, 125, 6, "fill-accent" if hit else "box")
    f.text(x0 + 140, 232, title)
f.text(320, 254, "black: wall 20 cm thick. Shaded: where the centre of a 30 cm robot may not go", "dim")
f.save("sampling-planners/spacing")

# Success against effort.
counts = [(t, sum(1 for s in range(1, 41) if tree.rrt(s, tries=t)[2])) for t in (50, 100, 200, 400, 800)]
p = Plot((0, 800), (0, 40), "tries allowed", "runs out of 40 that got through", xticks=4, yticks=4)
p.series(counts)
for x, y in counts:
    p.circle(p.X(x), p.Y(y), 4, "fill-accent")
p.save("sampling-planners/odds")
