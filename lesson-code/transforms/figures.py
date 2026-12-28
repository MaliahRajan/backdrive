import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
from _view import View, pose

E_, H_ = pose(30, 60)
mark = (0.10, 0.05)


def turn(deg, p):
    c, s = cos(radians(deg)), sin(radians(deg))
    return (c * p[0] - s * p[1], s * p[0] + c * p[1])


def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def table(f, x1=0.30, y1=0.30):
    f.seg((-0.04, 0), (x1, 0), "axis").seg((0, -0.02), (0, y1), "axis")


def frame(f, o, deg, size=0.06):
    f.vec(o, add(o, turn(deg, (size, 0))), "accent").vec(o, add(o, turn(deg, (0, size))), "second")


# Walk: turn, then shift.
turned = turn(90, mark)
world = add(E_, turned)
for i in range(1, 5):
    f = View(130, 300, 900)
    table(f)
    lines = [("mark in the link: (0.10, 0.05)", "")]
    f.dot(mark, 6, "fill-accent" if i == 1 else "box")
    if i == 1:
        f.vec((0, 0), mark, "accent")
    if i >= 2:
        f.dot(turned, 6, "fill-accent" if i == 2 else "box")
        f.vec((0, 0), turned, "accent" if i == 2 else "line")
        lines.append(("turned 90 deg: (-0.05, 0.10)", "t-accent" if i == 2 else ""))
    if i >= 3:
        f.vec(turned, world, "second").dot(world, 6, "fill-accent")
        lines.append(("shifted by (0.173, 0.100)", "t-second"))
        lines.append(("lands at (0.123, 0.200)", ""))
    if i >= 4:
        f.seg((0, 0), E_, "line").seg(E_, H_, "line").dot(E_, 5, "box")
        lines.append(("the elbow and link fit the shift", "dim"))
    f.notes(370, lines)
    f.save(f"transforms/augment-{i}")

# Static: what the nine numbers are.
f = View(0, 0, 1, 640, 240)
cells = [["cos", "-sin", "x"], ["sin", "cos", "y"], ["0", "0", "1"]]
for r in range(3):
    for c in range(3):
        cls = "soft" if r < 2 and c < 2 else "box"
        f.box(150 + c * 74, 40 + r * 54, 68, 48, cells[r][c], "", cls)
f.text(223, 28, "R: the turn", "t-accent").text(332, 28, "t: the shift", "t-second")
f.text(400, 180, "bottom row: always 0 0 1", "dim", "start")
f.save("transforms/blocks")

# Walk: chain of frames.
for i in range(1, 5):
    f = View(140, 310, 900)
    table(f)
    f.arm(30, 60)
    lines = [("table frame", "dim")]
    frame(f, (0, 0), 0)
    if i >= 2:
        frame(f, E_, 30)
        lines.append(("frame at the elbow, before", ""))
        lines.append(("the elbow turns: 30 deg", ""))
    if i >= 3:
        frame(f, H_, 90)
        lines.append(("hand frame: 90 deg", ""))
        lines.append(("at (0.173, 0.250)", ""))
    if i >= 4:
        f.vec((0, 0), H_, "line dash")
        lines.append(("one matrix, table to hand", "t-accent"))
    f.notes(420, lines)
    f.save(f"transforms/chain-{i}")

# Static: the two orders.
f = View(130, 270, 1600, 640, 310)
table(f, 0.26, 0.15)
right = turn(30, (0.20, 0))
f.vec((0, 0), right, "accent").dot(right, 6, "fill-accent")
f.seg((0, 0), (0.20, 0), "line dash").dot((0.20, 0), 6, "box")
f.at(right, "turn yourself, then walk", 0, -14, "t-accent")
f.at((0.20, 0), "walk, then turn on the spot: stays on x", 0, 24, "dim")
f.save("transforms/order")

# Static: camera above the table, seen from the side (x across, z up).
f = View(140, 270, 500, 640, 310)
f.seg((-0.1, 0), (0.45, 0), "line").vec((0, 0), (0, 0.12), "second").vec((0, 0), (0.12, 0), "accent")
cam = (0.10, 0.50)
f.rect(*[v - 14 for v in f.P(cam)], 28, 28, "box", 5)
f.vec(cam, (0.22, 0.50), "accent").vec(cam, (0.10, 0.38), "second")
f.dot((0.15, 0.05), 7, "soft")
f.seg(cam, (0.15, 0.05), "line dash")
f.at((0.22, 0.50), "camera x", 36, 4, "t-accent").at((0.10, 0.38), "camera z: down", -52, 4, "t-second")
f.at((0.12, 0), "table x", 6, 20, "t-accent").at((0, 0.12), "table z", -30, 4, "t-second")
f.at((0.15, 0.05), "cup", 24, 4, "dim")
f.at((0.45, 0.30), "camera is 0.50 m up", 0, 0, "dim")
f.save("transforms/camera")

# Walk: undo a transform on the mark.
for i in range(1, 4):
    f = View(130, 300, 900)
    table(f)
    lines = [("start on the table: (0.123, 0.200)", "")]
    f.dot(world, 6, "fill-accent" if i == 1 else "box")
    if i >= 2:
        f.vec(world, turned, "second").dot(turned, 6, "fill-accent" if i == 2 else "box")
        lines.append(("take off the shift", "t-second"))
        lines.append(("(-0.05, 0.10)", ""))
    if i >= 3:
        f.arc((0, 0), 0.1118, 116.57, 26.57, "accent").dot(mark, 6, "fill-accent")
        lines.append(("turn back 90 deg", "t-accent"))
        lines.append(("(0.10, 0.05): in the link", ""))
    f.notes(370, lines)
    f.save(f"transforms/back-{i}")
