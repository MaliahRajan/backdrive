"""Draws 3D things on the flat page: the eye is in front of the table, a little right and above."""
import sys
from math import cos, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig

AZ, EL = radians(30), radians(25)
I = ((1, 0, 0), (0, 1, 0), (0, 0, 1))


def project(p):
    x, y, z = p
    return (x * cos(AZ) + y * sin(AZ),
            -x * sin(AZ) * sin(EL) + y * cos(AZ) * sin(EL) + z * cos(EL))


def turn(R, v):
    return tuple(sum(R[i][k] * v[k] for k in range(3)) for i in range(3))


class View3(Fig):
    def __init__(self, ox, oy, s, w=640, h=320):
        super().__init__(w, h)
        self.ox, self.oy, self.s = ox, oy, s

    def P(self, p, shift=(0, 0)):
        u, v = project(p)
        return self.ox + shift[0] + u * self.s, self.oy + shift[1] - v * self.s

    def vec3(self, a, b, cls="line", shift=(0, 0)):
        return self.arrow(*self.P(a, shift), *self.P(b, shift), cls)

    def curve(self, pts, cls="line", shift=(0, 0)):
        return self.path([self.P(p, shift) for p in pts], cls)

    def at3(self, p, s, cls="", shift=(0, 0)):
        x, y = self.P(p, shift)
        return self.text(x, y + 4, s, cls)

    def axes(self, r=1.6, shift=(0, 0)):
        for i, name in enumerate(("x", "y", "z")):
            tip = tuple(r if k == i else 0 for k in range(3))
            self.curve([(0, 0, 0), tip], "axis", shift)
            self.at3(tuple(v * 1.12 for v in tip), name, "dim", shift)

    def body(self, R=I, shift=(0, 0), labels=True):
        """A box 1.6 long, 1 wide and 0.3 high with its own three arrows."""
        c = [turn(R, (0.8 if i & 1 else -0.8, 0.5 if i & 2 else -0.5, 0.15 if i & 4 else -0.15)) for i in range(8)]
        for i in range(8):
            for b in (1, 2, 4):
                if not i & b:
                    self.curve([c[i], c[i | b]], "axis", shift)
        for v, name, cls, tcls in (((1.3, 0, 0), "x", "accent", "t-accent"), ((0, 1.1, 0), "y", "second", "t-second"), ((0, 0, 1), "z", "line", "")):
            tip = turn(R, v)
            self.vec3((0, 0, 0), tip, cls, shift)
            if labels:
                self.at3(tuple(t * 1.2 for t in tip), name, tcls, shift)
        return self

    def notes(self, x, lines, y=40):
        for i, (s, cls) in enumerate(lines):
            self.text(x, y + i * 24, s, cls, "start")
        return self
