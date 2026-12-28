import contextlib
import io
import runpy
import sys
from pathlib import Path
import numpy as np
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig, Plot

sys.dont_write_bytecode = True
with contextlib.redirect_stdout(io.StringIO()):
    lab = runpy.run_path(str(here / "03_search.py"))
    chain = runpy.run_path(str(here / "04_chain.py"))
matches, misses, estimate = lab["matches"], lab["misses"], lab["estimate"]


def arrows(f, one, two, orange=()):
    P = lambda p: (320 + p[0] * 0.7, 165 + p[1] * 0.7)
    for i, (a, b) in enumerate(zip(one, two)):
        cls = "second" if i in orange else "accent"
        f.circle(*P(a), 2.5, "fill-ink")
        f.line(*P(a), *P(b), cls)


# Walk: three motions
for i, (turn, dist, way, note) in enumerate([(5, 0, 0, "turning right: every point slides left, near or far"),
                                             (0, 0.45, 90, "stepping right: near points slide far, distant ones little"),
                                             (0, 0.6, 0, "driving forward: points spread out from one spot")], 1):
    one, two = matches(turn, dist, way)
    f = Fig(640, 320)
    arrows(f, one, two)
    f.text(320, 22, note, "t-accent")
    f.text(320, 312, "dots: first picture. lines: to the second", "dim")
    f.save(f"visual-odometry/flow-{i}")

# Walk: the epipolar line
for i, note in enumerate(["a point seen in picture 1 lies somewhere along one ray",
                          "seen from camera 2, that whole ray is a line in the picture",
                          "so the matching point must be on that line"], 1):
    f = Fig(640, 340)
    c1, c2 = (140, 290), (500, 290)
    f.circle(*c1, 6, "fill-ink")
    f.text(c1[0], 318, "camera 1", "dim")
    f.line(*c1, 300, 50, "accent")
    for t in (0.4, 0.65, 0.9):
        p = (c1[0] + (300 - c1[0]) * t, c1[1] + (50 - c1[1]) * t)
        f.circle(*p, 6, "soft")
        if i >= 2:
            f.line(*c2, *p, "axis")
    if i >= 2:
        f.circle(*c2, 6, "fill-ink")
        f.text(c2[0], 318, "camera 2", "dim")
        f.line(360, 190, 470, 190, "line")
        f.text(478, 194, "its picture", "dim", "start")
        hits = []
        for t in (0.4, 0.65, 0.9):
            p = (c1[0] + (300 - c1[0]) * t, c1[1] + (50 - c1[1]) * t)
            x = c2[0] + (p[0] - c2[0]) * (290 - 190) / (290 - p[1])
            hits.append(x)
            f.circle(x, 190, 4, "fill-accent")
        f.line(min(hits), 190, max(hits), 190, "second")
    if i >= 3:
        f.circle(sum(hits) / 3, 190, 9, "second")
    f.text(320, 26, note, "t-accent")
    f.save(f"visual-odometry/line-{i}")

# Scale
f = Fig(640, 300)
cam = (80, 250)
for k, cls in [(1, "accent"), (2.2, "second")]:
    f.circle(cam[0], cam[1], 6, "fill-ink")
    move = (cam[0] + 90 * k, cam[1])
    point = (cam[0] + 110 * k, cam[1] - 90 * k)
    f.circle(*move, 6, "fill-ink")
    f.line(*cam, *point, cls)
    f.line(*move, *point, cls)
    f.circle(*point, 7, "soft")
f.text(cam[0], 280, "start", "dim")
f.text(170, 280, "short step", "t-accent")
f.text(278, 280, "long step", "t-second")
f.text(500, 90, "a small near world and a large far one", "dim")
f.text(500, 110, "give the same angles", "dim")
f.save("visual-odometry/scale")

# Walk: scoring with a moving box
one, two = matches(4, 0.45, 30, box=True)
P = lambda p: (320 + p[0] * 0.7, 175 + p[1] * 0.7)
for i, rule in enumerate([None, "all", "count"], 1):
    f = Fig(640, 340)
    if rule is None:
        arrows_note = "22 points stand still. 14 sit on a box that moves (orange)"
        for k, (a, b) in enumerate(zip(one, two)):
            f.circle(*P(a), 2.5, "fill-ink")
            f.line(*P(a), *P(b), "second" if k >= 22 else "accent")
    else:
        turn, way, agree = estimate(one, two, rule)
        d = np.abs(misses(one, two, turn, way))
        for k, (a, b) in enumerate(zip(one, two)):
            f.circle(*P(b), 4 if d[k] < 1 else 6, "fill-accent" if d[k] < 1 else "second")
        arrows_note = (f"{'all misses' if rule == 'all' else 'most agreement'}: turn {turn:.0f}, direction {way}, "
                       f"{agree} agree (truth 4 and 30)")
    f.text(320, 22, arrows_note, "t-accent")
    if rule:
        f.text(320, 330, "blue: matches within 1 pixel of their line. orange rings: the rest", "dim")
    f.save(f"visual-odometry/score-{i}")

# Walk: drift
kinds = [(0, 0, 0.02, "line dash", "a length error grows in step with the distance"),
         (0, 0.2, 0, "accent", "a random turn error grows faster, and unevenly"),
         (0.1, 0, 0, "second", "a steady turn error grows fastest")]
for i in range(1, 4):
    p = Plot((0, 40), (0, 16), "distance driven (m)", "", xticks=4, yticks=4)
    for bias, noise, length, cls, note in kinds[:i]:
        pts = []
        for n in range(0, 401, 10):
            x, y, _ = chain["walk"](n, bias, noise, length, seed=5)
            pts.append((n / 10, float(np.hypot(x - 0.1 * n, y))))
        p.series(pts, cls)
    p.label(2, 14.5, kinds[i - 1][4])
    p.text(p.l - 40, p.t - 4, "metres out", "dim", "start")
    p.save(f"visual-odometry/drift-{i}")
