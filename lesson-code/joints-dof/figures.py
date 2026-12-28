import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
from _view import View

# Walk 1: three joint types, each in its own frame.
f = View(0, 0, 1, 640, 240)
f.line(150, 170, 320, 170, "line").line(320, 170, 430, 80, "accent").circle(320, 170, 10, "box")
f.line(150, 170, 150, 185, "axis").line(320, 170, 440, 170, "line dash")
f.path([(320 + 60 * cos(radians(k)), 170 - 60 * sin(radians(k))) for k in range(0, 33, 4)], "second").arrow(372, 140, 367, 133, "second")
f.text(320, 215, "hinge (revolute): one angle", "t-accent")
f.save("joints-dof/types-1")
f = View(0, 0, 1, 640, 240)
f.rect(130, 110, 210, 46).rect(300, 120, 200, 26, "soft")
f.arrow(380, 90, 500, 90, "second").arrow(500, 90, 380, 90, "second")
f.text(320, 215, "slider (prismatic): one distance", "t-accent")
f.save("joints-dof/types-2")
f = View(0, 0, 1, 640, 240)
f.circle(260, 140, 34, "box").circle(260, 140, 22, "soft").line(150, 185, 236, 156, "line").line(276, 125, 420, 50, "accent")
f.path([(330, 130), (345, 100), (325, 74)], "second").arrow(335, 86, 314, 68, "second")
f.text(320, 215, "ball (spherical): turns about three axes", "t-accent")
f.save("joints-dof/types-3")

# Walk 2: the three numbers that place a flat shape.
for i in range(1, 4):
    f = View(0, 0, 1, 640, 260)
    f.line(60, 220, 420, 220, "axis").line(60, 220, 60, 20, "axis")
    x, y, a = 220, 110, radians(25 if i >= 3 else 0)
    corners = [(-60, -25), (60, -25), (60, 25), (-60, 25), (-60, -25)]
    f.path([(x + u * cos(a) + v * sin(a), y - u * sin(a) + v * cos(a)) for u, v in corners], "line")
    f.circle(x, y, 5, "fill-ink")
    f.arrow(60, 232, x, 232, "accent")
    lines = [("1: how far across", "t-accent")]
    if i >= 2:
        f.arrow(46, 220, 46, y, "second")
        lines.append(("2: how far up", "t-second"))
    if i >= 3:
        f.line(x, y, x + 90, y, "line dash").arrow(x, y, x + 90 * cos(a), y - 90 * sin(a), "line")
        lines.append(("3: which way it faces", ""))
    for j, (s, c) in enumerate(lines):
        f.text(450, 60 + 24 * j, s, c, "start")
    f.save(f"joints-dof/place-{i}")

# Figure: open chain against closed loop.
f = View(0, 0, 1, 640, 260)
for ox, closed in ((60, False), (380, True)):
    pts = [(ox, 200), (ox + 30, 90), (ox + 150, 60), (ox + 190, 170)]
    f.path(pts + ([pts[0]] if closed else []), "accent")
    for p in pts:
        f.circle(*p, 7, "box")
    f.line(ox - 20, 212, ox + 20, 212, "line")
    if closed:
        f.line(ox + 170, 182, ox + 210, 182, "line")
f.text(150, 240, "open chain: a free end")
f.text(475, 240, "closed chain: a loop")
f.save("joints-dof/chains")

# Figure: two joints, two very different workspaces.
f = View(0, 0, 1, 640, 300)
cx, cy = 160, 150
f.circle(cx, cy, 100, "soft").circle(cx, cy, 20, "box")
f.text(cx, 280, "two hinges: a flat ring")
for x0 in (400, 470, 540):
    f.line(x0, 90, x0, 190, "axis")
f.rect(400, 90, 140, 100, "soft", 0)
f.text(470, 280, "two sliders at right angles: a rectangle")
f.arrow(400, 215, 540, 215, "accent").arrow(380, 190, 380, 90, "second")
f.save("joints-dof/shapes")

# Walk 3: one hand position, many poses of a three-hinge arm.
L = [0.14, 0.12, 0.08]
target = (0.20, 0.12)


def pose(phi):
    """Two links reach the wrist, and the third points in direction phi."""
    from math import acos, atan2, degrees
    wx, wy = target[0] - L[2] * cos(radians(phi)), target[1] - L[2] * sin(radians(phi))
    c = (wx * wx + wy * wy - L[0] ** 2 - L[1] ** 2) / (2 * L[0] * L[1])
    t2 = acos(c)
    t1 = atan2(wy, wx) - atan2(L[1] * sin(t2), L[0] + L[1] * cos(t2))
    a, b = t1, t1 + t2
    p1 = (L[0] * cos(a), L[0] * sin(a))
    return [(0, 0), p1, (wx, wy), target]


for i, phi in enumerate((0, -60, 45), 1):
    f = View(120, 210, 900, 640, 300)
    f.seg((-0.08, 0), (0.30, 0), "axis")
    pts = pose(phi)
    for a, b in zip(pts, pts[1:]):
        f.seg(a, b, "accent")
    for p in pts[:-1]:
        f.dot(p, 6, "box")
    f.dot(target, 5)
    f.notes(420, [("hand at the same spot", ""), (f"last link points at {phi} deg", "t-accent")])
    f.save(f"joints-dof/spare-{i}")
