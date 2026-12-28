"""Draws the arm and its arrows to true scale: one scale for x and y. Used by the four arm lessons."""
import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig

L1, L2 = 0.20, 0.15


def pose(t1, t2):
    """Elbow and hand, in metres, for angles in degrees."""
    a, b = radians(t1), radians(t1 + t2)
    e = (L1 * cos(a), L1 * sin(a))
    return e, (e[0] + L2 * cos(b), e[1] + L2 * sin(b))


class View(Fig):
    """(ox, oy) is where the shoulder sits in the picture; s is pixels per metre."""

    def __init__(self, ox, oy, s, w=640, h=340):
        super().__init__(w, h)
        self.ox, self.oy, self.s = ox, oy, s

    def P(self, p):
        return self.ox + p[0] * self.s, self.oy - p[1] * self.s

    def seg(self, a, b, cls="line"):
        return self.line(*self.P(a), *self.P(b), cls)

    def vec(self, a, b, cls="line"):
        return self.arrow(*self.P(a), *self.P(b), cls)

    def dot(self, p, r=5, cls="fill-ink"):
        return self.circle(*self.P(p), r, cls)

    def at(self, p, s, dx=0, dy=0, cls="", anchor="middle"):
        x, y = self.P(p)
        return self.text(x + dx, y + dy, s, cls, anchor)

    def arc(self, centre, radius, a0, a1, cls="line"):
        """An arc from angle a0 to a1 in degrees, anticlockwise positive."""
        n = 40
        pts = [(centre[0] + radius * cos(radians(a0 + (a1 - a0) * i / n)), centre[1] + radius * sin(radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
        return self.path([self.P(p) for p in pts], cls)

    def arm(self, t1, t2, cls="line"):
        e, h = pose(t1, t2)
        self.seg((0, 0), e, cls).seg(e, h, cls)
        self.dot((0, 0), 6, "box").dot(e, 5, "box").dot(h, 5)
        return e, h

    def notes(self, x, lines, y=40):
        for i, (s, cls) in enumerate(lines):
            self.text(x, y + i * 24, s, cls, "start")
        return self
