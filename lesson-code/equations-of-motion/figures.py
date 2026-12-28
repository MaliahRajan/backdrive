import sys
from math import cos, radians, sin
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from svg import Fig, Plot
from _arm2 import mass_matrix

S = 700  # pixels per metre


def arm(f, q1, q2, x0=130, y0=200):
    ex, ey = x0 + S * 0.2 * cos(q1), y0 - S * 0.2 * sin(q1)
    hx, hy = ex + S * 0.15 * cos(q1 + q2), ey - S * 0.15 * sin(q1 + q2)
    f.line(x0, y0, ex, ey).line(ex, ey, hx, hy)
    f.circle(x0, y0, 8).circle(ex, ey, 6).circle(hx, hy, 5, "fill-ink")
    return (x0, y0), (ex, ey), (hx, hy)


def notes(f, x, lines, y=40):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * 22, s, cls, "start")


# Walk 1: the one-link equation, one term at a time.
for i, lines in enumerate([
    [("held still, level", ""), ("gravity: 0.981 N m", "t-second"), ("motor supplies it", "t-accent")],
    [("turning steadily at 2 rad/s", ""), ("gravity: 0.981 N m", "t-second"), ("friction: 0.05 x 2 = 0.10", "dim"), ("motor: 1.08 N m", "t-accent")],
    [("speeding up at 10 rad/s2", ""), ("gravity: 0.981 N m", "t-second"), ("friction: 0.10", "dim"), ("inertia: 0.02 x 10 = 0.20", "dim"), ("motor: 1.28 N m", "t-accent")]], 1):
    f = Fig(640, 260)
    f.line(80, 140, 250, 140).circle(80, 140, 10).circle(250, 140, 16, "soft")
    f.arrow(250, 158, 250, 220, "second")
    f.path([(80 + 40 * cos(a), 140 - 40 * sin(a)) for a in np.linspace(-0.3, 1.8, 30)], "accent")
    f.arrow(80 + 40 * cos(1.6), 140 - 40 * sin(1.6), 80 + 40 * cos(1.85), 140 - 40 * sin(1.85), "accent")
    notes(f, 370, lines)
    f.save(f"equations-of-motion/onelink-{i}")

# Figure: the two-link arm and its angles.
f = Fig(640, 280)
s, e, h = arm(f, radians(30), radians(60), 170, 230)
f.line(s[0], s[1], s[0] + 120, s[1], "axis")
f.line(e[0], e[1], e[0] + 70 * cos(radians(30)), e[1] - 70 * sin(radians(30)), "line dash")
f.path([(s[0] + 55 * cos(a), s[1] - 55 * sin(a)) for a in np.linspace(0, radians(30), 12)], "accent")
f.path([(e[0] + 40 * cos(a), e[1] - 40 * sin(a)) for a in np.linspace(radians(30), radians(90), 16)], "accent")
f.text(s[0] + 70, s[1] - 12, "q1", "t-accent", "start").text(e[0] + 24, e[1] - 42, "q2", "t-accent", "start")
notes(f, 400, [("link 1: 0.20 m, 0.3 kg", ""), ("link 2: 0.15 m, 0.2 kg", ""), ("uniform rods", "dim"), ("shoulder angle q1", "dim"), ("is measured from level", "dim"), ("elbow bend q2", "dim"), ("from the first link", "dim")])
f.save("equations-of-motion/arm")

# Walk 2: the columns of the mass matrix.
M = mass_matrix(radians(90))
for i, (title, tau, hot) in enumerate([
    ("shoulder alone: 10 rad/s2", M @ [10, 0], (1,)),
    ("elbow alone: 10 rad/s2", M @ [0, 10], (2,)),
    ("both together", M @ [10, 10], (1, 2))], 1):
    f = Fig(640, 280)
    s, e, hand = arm(f, 0, radians(90), 90, 210)
    for j, (cx, cy) in enumerate((s, e), 1):
        if j in hot:
            f.path([(cx + 30 * cos(a), cy - 30 * sin(a)) for a in np.linspace(3.4, 5.4, 20)], "accent")
            f.arrow(cx + 30 * cos(5.2), cy - 30 * sin(5.2), cx + 30 * cos(5.5), cy - 30 * sin(5.5), "accent")
    notes(f, 370, [(title, "t-accent"), (f"shoulder torque {tau[0]:.3f} N m", ""), (f"elbow torque {tau[1]:.3f} N m", ""), ("elbow bent 90 degrees,", "dim"), ("at rest, no gravity", "dim")])
    f.save(f"equations-of-motion/column-{i}")

# Walk 3: the torque that speed alone asks for.
for i, lines in enumerate([
    [("the shoulder turns steadily", ""), ("the elbow is locked at 90", ""), ("speed of turning: 6 rad/s", "dim")],
    [("the middle of link 2 runs", ""), ("on a circle, so something must", ""), ("pull it inwards all the time", "t-second")],
    [("that pull misses the elbow,", ""), ("so the elbow motor must", ""), ("resist a twist: 0.108 N m", "t-accent")]], 1):
    f = Fig(640, 300)
    s, e, hand = arm(f, 0, radians(90), 100, 230)
    mx, my = e[0], e[1] - S * 0.075
    r = ((mx - s[0]) ** 2 + (my - s[1]) ** 2) ** 0.5
    base = np.arctan2(s[1] - my, mx - s[0])
    f.circle(mx, my, 5, "fill-accent")
    f.path([(s[0] + r * cos(a), s[1] - r * sin(a)) for a in np.linspace(base - 0.3, base + 0.45, 30)], "line dash")
    if i >= 2:
        f.arrow(mx, my, mx - 0.55 * (mx - s[0]), my + 0.55 * (s[1] - my), "second")
    if i == 3:
        f.path([(e[0] + 30 * cos(a), e[1] - 30 * sin(a)) for a in np.linspace(3.6, 5.6, 20)], "accent")
        f.arrow(e[0] + 30 * cos(5.4), e[1] - 30 * sin(5.4), e[0] + 30 * cos(5.7), e[1] - 30 * sin(5.7), "accent")
    notes(f, 370, lines)
    f.save(f"equations-of-motion/spin-{i}")

# Figure: the entries of M against elbow bend.
p = Plot((0, 180), (-0.005, 0.025), "elbow bend (degrees)", "kg m2", xticks=4, yticks=6)
for (i, j), cls, name, at in [((0, 0), "accent", "M11", 30), ((0, 1), "second", "M12", 45), ((1, 1), "line dash", "M22", 160)]:
    p.series([(d, mass_matrix(radians(d))[i, j]) for d in range(0, 181, 3)], cls)
    y = mass_matrix(radians(at))[i, j]
    p.label(at, y + 0.0012, name, "t-second" if cls == "second" else "t-accent" if cls == "accent" else "dim")
p.save("equations-of-motion/entries")
