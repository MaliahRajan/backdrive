import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from svg import Fig
from _dh import chain, dh, rot_x, shift


class Space(Fig):
    """Three dimensions drawn flat: x to the right, z up, y running away up and to the right."""

    def __init__(self, ox, oy, s, w=640, h=320):
        super().__init__(w, h)
        self.ox, self.oy, self.s = ox, oy, s

    def P(self, p):
        return self.ox + (p[0] + 0.5 * p[1]) * self.s, self.oy - (p[2] + 0.5 * p[1]) * self.s

    def seg(self, a, b, cls="line"):
        return self.line(*self.P(a), *self.P(b), cls)

    def vec(self, a, b, cls="line"):
        return self.arrow(*self.P(a), *self.P(b), cls)

    def at(self, p, s, cls="", dx=0, dy=0, anchor="middle"):
        x, y = self.P(p)
        return self.text(x + dx, y + dy, s, cls, anchor)

    def frame(self, T, size, name="", cls="line", which="xyz"):
        o = T[:3, 3]
        for i, letter in enumerate("xyz"):
            if letter in which:
                tip = o + size * T[:3, i]
                self.vec(o, tip, cls)
                self.at(o + 1.3 * size * T[:3, i], letter + name, "dim", 0, 4)
        return self.circle(*self.P(o), 3, "fill-ink")


def notes(f, lines, x=410, y=40):
    for i, (s, c) in enumerate(lines):
        f.text(x, y + 24 * i, s, c, "start")


# Walk 1: two joint axes, their common perpendicular, then the frame.
for i in range(1, 5):
    f = Space(120, 260, 700)
    f.seg((0, 0, -0.05), (0, 0, 0.25), "accent").at((0, 0, 0.25), "axis of joint 1", "t-accent", 0, -8)
    f.seg((0.22, 0, 0.05), (0.22, 0.13, 0.22), "second").at((0.22, 0.13, 0.22), "axis of joint 2", "t-second", 0, -8)
    lines = [("two joint axes in space", "")]
    if i >= 2:
        f.seg((0, 0, 0.05), (0.22, 0, 0.05), "line dash")
        lines.append(("shortest line between them", ""))
        lines.append(("meets both at a right angle", "dim"))
    if i >= 3:
        f.vec((0, 0, 0.05), (0.09, 0, 0.05), "line").at((0.09, 0, 0.05), "x", "", 0, 16)
        lines.append(("x runs along it", ""))
    if i >= 4:
        f.vec((0, 0, 0.05), (0, 0, 0.14), "line").at((0, 0, 0.14), "z", "", -10, 4)
        lines.append(("z runs along the joint axis", ""))
    notes(f, lines, 420, 190)
    f.save(f"dh-parameters/axes-{i}")

# Walk 2: the four moves, one at a time. alpha = 60, a = 0.2, d = 0.1, theta = 40.
steps = [dh(60, 0, 0, 0), dh(60, 0.2, 0, 0), dh(60, 0.2, 0.1, 0), dh(60, 0.2, 0.1, 40)]
words = ["1: turn about x by alpha", "2: slide along x by a", "3: slide along the new z by d", "4: turn about z by theta"]
import numpy as np
for i, T in enumerate(steps, 1):
    f = Space(150, 250, 800)
    f.frame(np.eye(4), 0.06, "", "axis", "xyz" if i == 1 else "yz")
    if i >= 2:
        f.seg((0, 0, 0), steps[1][:3, 3], "line dash")
    if i >= 3:
        f.seg(steps[1][:3, 3], steps[2][:3, 3], "line dash")
    f.frame(T, 0.09, "'", "accent")
    notes(f, [("grey: the old frame", "dim"), ("blue: where we are", "t-accent"), (words[i - 1], "")], 420, 40)
    f.save(f"dh-parameters/moves-{i}")

# Figure: the waist arm with its frames, at (0, 30, 60).
rows = [(0, 0, 0.10, 0), (90, 0, 0, 30), (0, 0.20, 0, 60), (0, 0.15, 0, 0)]
f = Space(150, 300, 650, 640, 360)
f.seg((-0.08, 0, 0), (0.34, 0, 0), "axis")
pts = [(0, 0, 0)] + [chain(rows[:k])[:3, 3] for k in range(1, 5)]
for a, b in zip(pts, pts[1:]):
    f.seg(a, b, "line")
for k, name in ((2, "2"), (3, "3")):
    f.frame(chain(rows[:k]), 0.06, name, "accent", "z")
f.circle(*f.P(pts[-1]), 5, "fill-ink")
f.at(pts[1], "shoulder", "dim", 12, 16, "start").at(pts[3], "elbow", "dim", -14, 0, "end").at(pts[4], "hand", "", 0, -10)
notes(f, [("waist turns about the upright", ""), ("shoulder and elbow lift", ""), ("blue: axes of joints 2 and 3", "t-accent")], 420, 40)
f.save("dh-parameters/waist")

# Figure: the frame the table of one row describes.
f = Space(150, 200, 800)
f.frame(np.eye(4), 0.06, "", "axis", "yz")
T = dh(90, 0.20, 0.10, 0)
f.seg((0, 0, 0), (0.2, 0, 0), "line dash").seg((0.2, 0, 0), T[:3, 3], "line dash")
f.frame(T, 0.08, "'", "accent")
f.at((0.1, 0, 0), "a = 0.20", "", 0, -8).at((0.2, -0.05, 0), "d = 0.10", "", 48, 4)
notes(f, [("alpha = 90 deg", ""), ("new z points back along -y", "t-accent"), ("so d goes that way", "")], 420, 40)
f.save("dh-parameters/row")

# Walk 3: two axes meant to be parallel, leaning more and more.
for i, lean in enumerate((0, 8, 16), 1):
    f = Fig(640, 300)
    f.line(160, 270, 160, 20, "accent")
    top = 160 + 250 * np.tan(radians(lean))
    f.line(300, 270, 300 - 250 * np.tan(radians(lean)), 20, "second")
    f.line(160, 270, 300, 270, "line dash")
    if lean:
        h = 140 / np.tan(radians(lean))
        lines = [(f"lean {lean} deg", ""), (f"they cross {h / 140 * 0.2:.1f} m up", "t-second"), ("(off the page)" if h > 250 else "at the dot", "dim")]
        if h <= 250:
            f.circle(160, 270 - h, 5, "fill-ink")
    else:
        lines = [("parallel", ""), ("any level line will do", "dim")]
    f.text(160, 292, "axis 1", "t-accent").text(300, 292, "axis 2, 0.2 m away", "t-second")
    notes(f, lines, 420, 60)
    f.save(f"dh-parameters/lean-{i}")
