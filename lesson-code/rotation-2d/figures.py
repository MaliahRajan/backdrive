import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
from _view import View, pose


def turn(deg, p):
    c, s = cos(radians(deg)), sin(radians(deg))
    return (c * p[0] - s * p[1], s * p[0] + c * p[1])


def axes(f, r=1.25):
    f.seg((-r, 0), (r, 0), "axis").seg((0, -0.25), (0, r), "axis")
    f.at((r, 0), "x", 12, 4, "dim").at((0, r), "y", -12, 4, "dim")


# Walk 1: where the two unit arrows go. 1 unit = 200 px.
for i in range(1, 5):
    f = View(260, 270, 200)
    axes(f)
    f.vec((0, 0), (1, 0), "line dash" if i > 1 else "accent").vec((0, 0), (0, 1), "line dash" if i > 2 else "second")
    lines = [("start: (1, 0) and (0, 1)", "dim")]
    if i >= 2:
        f.vec((0, 0), turn(30, (1, 0)), "accent").arc((0, 0), 0.3, 0, 30)
        lines.append(("(1, 0) -> (0.866, 0.500)", "t-accent"))
    if i >= 3:
        f.vec((0, 0), turn(30, (0, 1)), "second").arc((0, 0), 0.3, 90, 120)
        lines.append(("(0, 1) -> (-0.500, 0.866)", "t-second"))
    if i >= 4:
        lines.append(("these are the two columns", ""))
    f.notes(420, lines, 30)
    f.save(f"rotation-2d/axes-{i}")

# Walk 2: any point is so much of one arrow plus so much of the other. 1 m = 2000 px.
p = (0.10, 0.05)
for i in range(1, 5):
    f = View(130, 280, 2000)
    f.seg((-0.04, 0), (0.15, 0), "axis").seg((0, -0.01), (0, 0.13), "axis")
    a = 0 if i < 3 else 30
    along = turn(a, (p[0], 0))
    end = turn(a, p)
    f.vec((0, 0), along, "accent")
    if i >= 2:
        f.vec(along, end, "second")
        f.dot(end, 5)
    if i >= 4:
        f.dot(p, 6, "box").arc((0, 0), 0.04, 26.57, 56.57)
    lines = [("point (0.10, 0.05)", "")]
    lines.append(("0.10 along x", "t-accent") if i < 3 else ("0.10 along new x", "t-accent"))
    if i >= 2:
        lines.append(("then 0.05 along y", "t-second") if i < 3 else ("then 0.05 along new y", "t-second"))
    if i >= 3:
        lines.append(("(0.062, 0.093)", ""))
    if i >= 4:
        lines.append(("ring: before turning", "dim"))
    f.notes(440, lines)
    f.save(f"rotation-2d/point-{i}")

# Walk 3: turn and turn back.
for i in range(1, 4):
    f = View(200, 280, 2000)
    f.seg((-0.07, 0), (0.15, 0), "axis").seg((0, -0.01), (0, 0.13), "axis")
    q = turn(30, p)
    f.vec((0, 0), p, "accent" if i == 1 else "line")
    lines = [("p = (0.10, 0.05)", "")]
    if i >= 2:
        f.vec((0, 0), q, "accent" if i == 2 else "line").arc((0, 0), 0.06, 26.57, 56.57)
        lines.append(("q = R p, turned 30 deg", "t-accent" if i == 2 else ""))
    if i >= 3:
        f.arc((0, 0), 0.045, 56.57, 26.57, "second").dot(p, 6, "fill-accent")
        lines.append(("R transposed times q", ""))
        lines.append(("gives p again", "t-accent"))
    f.notes(440, lines)
    f.save(f"rotation-2d/back-{i}")

# Walk 4: body frame to world frame on the lower link.
E, H = pose(30, 60)
mark = (E[0] - 0.05, E[1] + 0.10)
for i in range(1, 5):
    f = View(120, 300, 900)
    f.seg((-0.05, 0), (0.30, 0), "axis").seg((0, -0.02), (0, 0.33), "axis")
    f.arm(30, 60)
    f.dot(mark, 6, "fill-accent")
    f.at(mark, "mark", -12, 4, "dim", "end")
    lines = [("the arm on the table", "dim")]
    if i >= 2:
        f.vec(E, (E[0], E[1] + 0.06), "accent").vec(E, (E[0] - 0.06, E[1]), "second")
        lines += [("link's own x: along it", "t-accent"), ("link's own y: to its left", "t-second")]
    if i >= 3:
        f.seg(E, (E[0], E[1] + 0.10), "line dash").seg((E[0], E[1] + 0.10), mark, "line dash")
        lines.append(("in the link: (0.10, 0.05)", ""))
    if i >= 4:
        f.vec((0, 0), mark, "line")
        lines.append(("on the table: (0.123, 0.200)", "t-accent"))
    f.notes(410, lines)
    f.save(f"rotation-2d/frames-{i}")

# Static: the right matrix and the transposed one at 90 degrees.
f = View(320, 210, 1150)
f.seg((-0.15, 0), (0.15, 0), "axis").seg((0, -0.11), (0, 0.15), "axis")
for p0, cls, label, anchor, dx in [((0.10, 0.05), "line", "start (0.10, 0.05)", "start", 8), (turn(90, (0.10, 0.05)), "accent", "R p", "end", -8), (turn(-90, (0.10, 0.05)), "second", "R transposed p", "start", 8)]:
    f.vec((0, 0), p0, cls)
    f.at(p0, label, dx, -4, "dim", anchor)
f.h = 340
f.save("rotation-2d/swapped")
