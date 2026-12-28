import sys
from importlib import import_module
from math import cos, radians, sin
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
from svg import Fig

m = import_module("01_score")
nudged = import_module("02_robust").nudged
score, SHAPES = m.score, m.SHAPES


def X(v, ox=190): return ox + v * 2.6
def Y(v): return 270 - v * 2.6


def scene(f, ox=190):
    for s in SHAPES.values():
        f.path([(X(x, ox), Y(y)) for x, y in s + s[:1]], "line")


def grasp(f, x, y, angle, width=40, cls="accent", ox=190):
    hx, hy = cos(radians(angle)) * width / 2, sin(radians(angle)) * width / 2
    f.line(X(x - hx, ox), Y(y - hy), X(x + hx, ox), Y(y + hy), cls)
    for s in (-1, 1):
        f.circle(X(x + s * hx, ox), Y(y + s * hy), 5, "fill-ink")


# What one candidate is made of.
f = Fig(640, 290)
scene(f)
grasp(f, 30, 65, 0)
f.circle(X(30), Y(65), 3, "fill-accent")
f.line(X(30), Y(65), 150, 40, "line dash"); f.text(145, 34, "centre (x, y)", "dim", "end")
f.line(X(10), Y(65), 150, 150, "line dash"); f.text(145, 158, "open finger", "dim", "end")
f.line(X(45), Y(65), 420, 148, "line dash"); f.text(426, 152, "closing direction", "dim", "start")
f.text(320, 285, "width is the distance between the two open fingers", "dim")
f.save("grasp-detection/candidate")

# Walk: the checks in order.
for i, (g, words) in enumerate([((50, 30, 0, 20), "a finger would come down on the part: rejected"), ((65, 75, 0, 10), "a finger starts inside the block: rejected"),
                                ((30, 65, 40, 40), "the faces are 40° from the line: it slips"), ((30, 65, 0, 40), "clear fingers, straight faces: it holds")], 1):
    if i == 2:
        g = (70, 95, 0, 20)
        words = "the fingers meet nothing between them: rejected"
    verdict, total, _ = score(*g)
    f = Fig(640, 310)
    scene(f)
    grasp(f, *g, cls="accent" if verdict == "holds" else "second")
    f.text(320, 290, words, "dim")
    f.text(320, 306, f"verdict: {verdict}" + (f", score {total:.2f}" if total else ""), "dim")
    f.save(f"grasp-detection/checks-{i}")

# Walk: propose, filter, rank, pick.
good = []
for x in range(5, 106, 5):
    for y in range(5, 106, 5):
        for angle in range(0, 180, 15):
            v, t, name = score(x, y, angle, 40)
            if v == "holds":
                good.append((t, x, y, angle, nudged(x, y, angle)))
good.sort(key=lambda g: (-g[4], -round(g[0], 6)))
kept = []
for g in good:
    if all(((g[1] - k[1]) ** 2 + (g[2] - k[2]) ** 2) ** 0.5 >= 20 for k in kept):
        kept.append(g)
for i, words in enumerate(["5292 candidates: every centre and angle on a grid", "98 of them hold with room to spare", "rank by nudges, then keep those 20 mm or more apart", "try the most robust one first"], 1):
    f = Fig(640, 300)
    scene(f)
    if i == 1:
        for x in range(5, 106, 10):
            for y in range(5, 101, 10):
                f.circle(X(x), Y(y), 2, "fill-ink")
    elif i == 2:
        for t, x, y, a, _ in good:
            hx, hy = cos(radians(a)) * 6, sin(radians(a)) * 6
            f.line(X(x - hx), Y(y - hy), X(x + hx), Y(y + hy), "axis")
            f.circle(X(x), Y(y), 2, "fill-accent")
    else:
        for n, (t, x, y, a, _) in enumerate(kept[: 4 if i == 3 else 1], 1):
            grasp(f, x, y, a)
            f.text(X(x), Y(y) - 8, str(n))
    f.text(320, 294, words, "dim")
    f.save(f"grasp-detection/pipeline-{i}")

# Occlusion: what the camera cannot see.
f = Fig(640, 250)
f.rect(290, 16, 60, 26, "box", 4); f.text(365, 34, "camera", "dim", "start")
f.rect(280, 120, 80, 80, "soft", 2)
f.line(60, 200, 580, 200, "line")
for x, fx in ((280, 221), (360, 419)):
    f.line(320, 42, x, 120, "line dash"); f.line(x, 120, fx, 235 if False else 200, "line dash")
f.text(130, 150, "table hidden", "dim"); f.text(510, 150, "table hidden", "dim")
f.path([(280, 120), (360, 120)], "accent")
f.text(320, 108, "seen", "t-accent")
f.text(320, 232, "the camera sees the top, not the sides it must grip", "dim")
f.save("grasp-detection/hidden")

# Error: robust and fragile grasps.
f = Fig(640, 300)
for ox, g, title in [(20, (30, 65, 0), "27 of 27 nearby grasps hold"), (340, (30, 65, 20), "18 of 27 nearby grasps hold")]:
    for dx in (-6, 0, 6):
        for dy in (-6, 0, 6):
            for da in (-10, 0, 10):
                ok = score(g[0] + dx, g[1] + dy, g[2] + da, 40, clear=0.1)[0] == "holds"
                a = radians(g[2] + da)
                f.line(X(g[0] + dx - 20 * cos(a), ox), Y(g[1] + dy - 20 * sin(a)), X(g[0] + dx + 20 * cos(a), ox), Y(g[1] + dy + 20 * sin(a)), "axis" if ok else "second")
    scene(f, ox)
    f.text(ox + 140, 292, title, "dim")
f.save("grasp-detection/nearby")

# Walk: from a depth picture to a grasp.
def covered(x, y):
    return any(m.inside((x, y), s) for s in SHAPES.values())


cells = [(x, y) for x in range(5, 106, 5) for y in range(5, 101, 5)]
for i, words in enumerate(["each pixel holds a distance: the parts are closer to the camera", "points at the table's distance are removed",
                           "what is left is grouped and outlined", "candidates are tried against the outlines"], 1):
    f = Fig(640, 300)
    for x, y in cells:
        if covered(x, y):
            f.circle(X(x), Y(y), 4, "fill-accent")
        elif i == 1:
            f.circle(X(x), Y(y), 2, "fill-ink")
    if i >= 3:
        scene(f)
    if i == 4:
        grasp(f, 30, 65, 0)
    f.text(320, 294, words, "dim")
    f.save(f"grasp-detection/camera-{i}")
