import math
import sys
from importlib import import_module
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig, Plot
from _flat import MAP, beam, centre

mapping = import_module("03_map")


def draw(f, cell, size, ox, oy):
    """cell(col, row) returns '#', '.' or '?'."""
    for r, line in enumerate(MAP):
        for c in range(len(line)):
            m = cell(c, r)
            if m == "#":
                f.rect(ox + c * size, oy + r * size, size, size, "fill-ink", 0)
            elif m == "?":
                f.rect(ox + c * size + 1, oy + r * size + 1, size - 2, size - 2, "soft", 0)
    f.rect(ox, oy, 24 * size, 16 * size, "line", 0)


# 1. The truth, then the empty grid.
f = Fig(640, 360)
draw(f, lambda c, r: MAP[r][c], 20, 80, 8)
f.text(320, 350, "the flat: each square is 20 cm", "dim")
f.save("occupancy-maps/flat")

# 2. One beam: passed squares and the end.
for n, words in enumerate(["before the scan: nothing is known", "the beam passes through three squares", "and ends in the wall square"], 1):
    f = Fig(640, 190)
    for i in range(6):
        x = 80 + i * 80
        p = 0.5
        if i == 0 and n == 3:
            p = 0.7
        if 1 <= i <= 3 and n >= 2:
            p = 0.4
        if i == 4 and n >= 2:
            p = 0.4
        f.rect(x, 60, 80, 80, "fill-ink" if i == 0 else "box", 0)
        f.text(x + 40, 162, f"{p:.1f}" if i < 4 else "", "")
    f.text(40, 162, "p", "dim")
    if n >= 2:
        f.arrow(410, 100, 165, 100, "accent")
    f.circle(430, 100, 14, "soft")
    f.text(430, 48, "robot", "dim")
    f.text(120, 48, "wall", "dim")
    f.text(320, 184, words, "dim")
    f.save(f"occupancy-maps/beam-{n}")

# 3. Probability against log odds.
p = Plot((-4, 4), (0, 1), "log odds", "probability", h=300, xticks=8, yticks=4)
p.series([(l / 10, 1 - 1 / (1 + math.exp(l / 10))) for l in range(-40, 41)])
p.hline(0.65)
p.hline(0.25)
p.label(-3.8, 0.68, "occupied above 0.65", "dim")
p.label(1.2, 0.18, "free below 0.25", "dim")
p.save("occupancy-maps/logodds")

# 4. The map growing.
grid = {}
for n, (spot, words) in enumerate([("A", "after 3 sweeps from A"), ("B", "and 3 from B"), ("C", "and 3 from C"), ("D", "and 3 from D")], 1):
    for _ in range(3):
        mapping.scan(MAP, grid, spot)
    f = Fig(640, 360)
    draw(f, lambda c, r: mapping.mark(grid, c, r), 20, 80, 8)
    x, y = centre(*mapping.SPOTS[spot])
    f.circle(80 + x, 8 + y, 7, "fill-accent")
    f.text(320, 350, words, "dim")
    f.save(f"occupancy-maps/grow-{n}")

# 5. The same scans with a wrong position at B and D.
bad = {}
for spot in "AAABBBCCCDDD":
    mapping.scan(MAP, bad, spot, 2 if spot in "BD" else 0)
f = Fig(640, 360)
draw(f, lambda c, r: mapping.mark(bad, c, r), 20, 80, 8)
f.text(320, 350, "position wrong by 40 cm at B and D: walls double and vanish", "dim")
f.save("occupancy-maps/smear")

# 6. A box is there for 20 sweeps, then gone.
for n, shown in enumerate([(20, 20), (70, 20), (70, 70)], 1):
    plot = Plot((0, 70), (0, 1.25), "sweeps", "probability of the box square", h=300, xticks=7, yticks=5)
    for limit, cls, upto in ((100, "second", shown[1]), (3.5, "accent", shown[0])):
        l, pts = 0.0, [(0, 0.5)]
        for k in range(1, upto + 1):
            l = max(-limit, min(limit, l + (mapping.HIT if k <= 20 else mapping.MISS)))
            pts.append((k, 1 - 1 / (1 + math.exp(l))))
        plot.series(pts, cls)
    plot.hline(0.25)
    plot.line(plot.X(20), plot.t, plot.X(20), plot.b, "line dash")
    plot.label(21, 1.12, "box removed", "dim")
    if n > 1:
        plot.label(24, 0.42, "limited", "t-accent")
    if n > 2:
        plot.label(46, 0.72, "no limit", "t-second")
    plot.save(f"occupancy-maps/forget-{n}")

# 7. Adding evidence, one hit at a time, on the curve.
for n in range(1, 4):
    p = Plot((-4, 4), (0, 1.25), "log odds", "probability", h=300, xticks=8, yticks=5)
    p.series([(l / 10, 1 - 1 / (1 + math.exp(l / 10))) for l in range(-40, 41)])
    for k in range(n):
        l = k * mapping.HIT
        p.circle(p.X(l), p.Y(1 - 1 / (1 + math.exp(l))), 5, "fill-accent")
    l = (n - 1) * mapping.HIT
    p.label(-3.8, 1.0, f"log odds {l:.3f}, probability {1 - 1 / (1 + math.exp(l)):.2f}", "")
    p.save(f"occupancy-maps/add-{n}")
