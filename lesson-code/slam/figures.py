import sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig, chain
from _flat import CELL, MAP
import _slam as s


def robot(f, x, y, r):
    """The robot from above: a disc with a nose, facing right."""
    f.circle(x, y, r, "soft")
    f.circle(x + 0.45 * r, y, round(0.28 * r, 1), "fill-accent")


def scene(poses, words, upto=26, links=()):
    f = Fig(640, 404)
    ox, oy = 80, 20
    for r, line in enumerate(MAP):
        for c, m in enumerate(line):
            if m == "#":
                f.rect(ox + c * CELL, oy + r * CELL, CELL, CELL, "box", 0)
    at = [(ox + x, oy + y) for x, y in poses[:upto + 1]]
    if len(at) > 1:
        f.path(at, "line")
    for (x, y), pts in zip(at, s.SCANS):
        for dx, dy in pts:
            f.circle(x + dx, y + dy, 2.2, "fill-accent")
    for x, y in at:
        f.circle(x, y, 3, "fill-ink")
    robot(f, *at[-1], 15)
    for i, j in links:
        f.line(at[i][0], at[i][1], at[j][0], at[j][1], "second")
    f.text(320, 398, words, "dim")
    return f


for n, k in enumerate((8, 17, 26), 1):
    scene(s.dead_reckon(), f"poses driven: {k}; wall points drawn from odometry", k).save(f"slam/drift-{n}")
scene(s.TRUTH, "drawn from the true poses: the points lie on the walls").save("slam/truth")
scene(s.dead_reckon(), "two matches found: these poses are the same places", links=s.TRUE_CLOSURES).save("slam/close-1")
scene(s.optimise(s.TRUE_CLOSURES), "after optimising, the walls line up").save("slam/close-2")
scene(s.optimise(s.TRUE_CLOSURES + [s.FALSE_CLOSURE]), "one false match bends the whole map", links=[s.FALSE_CLOSURE]).save("slam/false")


def graph(n, words):
    f = Fig(640, 210)
    xs = [(80, 150), (230, 60), (400, 60), (560, 150)]
    for a, b in zip(xs, xs[1:]):
        f.line(*a, *b, "line")
    if n >= 2:
        f.line(*xs[0], *xs[3], "second")
        f.text(320, 170, "match: same place", "t-second")
    for k, (x, y) in enumerate(xs):
        f.circle(x, y, 18, "soft" if n == 3 and k else "box")
        f.text(x, y + 4, f"p{k}")
    f.text(130, 92, "odometry", "dim")
    f.text(320, 200, words, "dim")
    return f


for n, words in enumerate(["poses joined by what odometry measured", "a match adds an edge between far-apart poses", "the disagreement is shared out; p0 stays put"], 1):
    graph(n, words).save(f"slam/graph-{n}")

# A one-dimensional example: out and back.
f = Fig(640, 230)
for y, pts, words in ((60, (0, 105, 10), "odometry: out 105 cm, back 95 cm"), (160, (0, 100, 0), "told the ends match: 100 and back 100")):
    X = lambda v: 100 + v * 4
    f.line(80, y, 560, y, "axis")
    for k, v in enumerate(pts):
        f.circle(X(v), y - 14 + 14 * (k == 2), 7, "fill-accent" if k < 2 else "fill-ink")
        f.text(X(v), y - 28 if k < 2 else y + 26, f"p{k} = {v}", "")
    f.text(320, y + 50, words, "dim")
f.save("slam/line")

# Scan matching: one scan over another.
for n, (shift, words) in enumerate([((40, -30), "a wrong shift: points miss each other"), ((15, -10), "closer"), ((0, 0), "best shift: the two scans coincide")], 1):
    f = Fig(640, 300)
    a, b = s.SCANS[3], s.SCANS[23]
    K, ox, oy = 0.9, 262, 130
    for x, y in a:
        f.circle(ox + x * K, oy + y * K, 6, "box")
    for x, y in b:
        f.circle(ox + (x + shift[0]) * K, oy + (y + shift[1]) * K, 3, "fill-accent")
    f.text(320, 290, words, "dim")
    f.save(f"slam/match-{n}")

f = Fig(640, 140)
chain(f, 40, [("odometry", "moves"), ("scan match", "finds matches"), ("pose graph", "holds them"), ("optimise", "moves poses"), ("map", "redrawn")], hot=(2,))
f.save("slam/pipeline")
