import sys
from math import acos, atan2, cos, degrees, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from _view import L1, L2, View, pose
from svg import Plot


def columns(t2, t1=30):
    """The two columns of J: hand velocity for 1 rad/s at one joint."""
    a, b = radians(t1), radians(t1 + t2)
    return ((-L1 * sin(a) - L2 * sin(b), L1 * cos(a) + L2 * cos(b)), (-L2 * sin(b), L2 * cos(b)))


# Walk 1: the columns swing into one line.
for i, t2 in enumerate((90, 30, 0), 1):
    f = View(220, 310, 800)
    f.seg((-0.1, 0), (0.3, 0), "axis")
    _, h = f.arm(30, t2)
    c1, c2 = columns(t2)
    for c, cls in ((c1, "accent"), (c2, "second")):
        f.vec(h, (h[0] + c[0] * 0.45, h[1] + c[1] * 0.45), cls)
    det = L1 * L2 * sin(radians(t2))
    f.notes(440, [(f"elbow = {t2} deg", ""), ("shoulder column", "t-accent"), ("elbow column", "t-second"), (f"det J = {det:.3f}", "dim")])
    f.save(f"singularities/columns-{i}")

# Figure: the demand near straight.
p = Plot((0, 40), (0, 40), "elbow angle (degrees)", "rad/s", xticks=4, yticks=4)
speed = []
for i in range(5, 401):
    t2 = i / 10
    hand = pose(30, t2)[1]
    r = (hand[0] ** 2 + hand[1] ** 2) ** 0.5
    v = (-0.1 * hand[0] / r, -0.1 * hand[1] / r)
    c1, c2 = columns(t2)
    det = c1[0] * c2[1] - c2[0] * c1[1]
    q2 = (-c1[1] * v[0] + c1[0] * v[1]) / det
    speed.append((t2, abs(q2)))
p.series([s for s in speed if s[1] <= 40], "accent")
p.label(8, 24, "elbow speed needed to pull in at 0.1 m/s", "t-accent")
p.hline(3)
p.label(39, 4.2, "a 3 rad/s motor limit", "dim", "end")
p.save("singularities/demand")

# Walk 2: pulling the hand in from full stretch.
for i, mm in enumerate((350, 348, 342), 1):
    r = mm / 1000
    t2 = degrees(acos(min(1.0, (r * r - L1**2 - L2**2) / (2 * L1 * L2))))
    # Turn the shoulder so that the hand stays on the line at 20 degrees.
    t1 = 20 - degrees(atan2(L2 * sin(radians(t2)), L1 + L2 * cos(radians(t2))))
    f = View(60, 250, 1300, 640, 300)
    f.seg((0, 0), (0.37 * cos(radians(20)), 0.37 * sin(radians(20))), "line dash")
    f.arm(t1, t2, "accent")
    f.notes(60, [(f"hand {mm} mm from the shoulder", ""), (f"elbow {t2:.1f} deg", "t-accent")], 40)
    f.save(f"singularities/pull-{i}")

# Walk 3: damping. Numbers from 03_damped.py.
for i, (lam, q1, q2, got) in enumerate((("0", -9.55, 22.28, 0.100), ("0.005", -3.87, 9.02, 0.040), ("0.02", -0.39, 0.91, 0.004)), 1):
    f = View(50, 290, 1000, 640, 320)
    _, h = f.arm(30, 3)
    u = (h[0] / 0.3498, h[1] / 0.3498)
    for length, cls, side in ((0.100, "line dash", 0.022), (got, "accent", -0.022)):
        s = (h[0] - u[1] * side, h[1] + u[0] * side)
        f.vec(s, (s[0] - u[0] * length, s[1] - u[1] * length), cls)
    f.notes(450, [(f"lambda = {lam}", ""), ("asked for (dashed)", "dim"), (f"got {got:.3f} m/s", "t-accent"), (f"shoulder {q1:.2f} rad/s", ""), (f"elbow {q2:.2f} rad/s", "")], 180)
    f.save(f"singularities/damped-{i}")

# Figure: a load along a straight arm needs no torque.
f = View(150, 270, 650, 640, 340)
f.seg((-0.08, 0), (0.08, 0), "axis")
f.arm(90, 0)
f.vec((0, 0.41), (0, 0.357), "accent")
f.at((0, 0.39), "weight", 14, 0, "t-accent", "start")
f.at((0, 0), "straight: no torque", 0, 30, "dim")
g = View(420, 270, 650, 640, 340)
g.seg((-0.08, 0), (0.08, 0), "axis")
e, h = g.arm(45, 90)
g.vec((h[0], h[1] + 0.07), (h[0], h[1] + 0.008), "accent")
g.seg(e, (h[0], e[1]), "line dash")
g.at(((e[0] + h[0]) / 2, e[1]), "lever arm", 0, 18, "dim")
g.at((0, 0), "bent: the elbow motor must push", 0, 30, "dim")
f.items += g.items
f.save("singularities/force")

# Figure: where the singular hand positions are.
f = View(320, 195, 430, 640, 390)
for r, cls in ((L1 + L2, "accent"), (L1 - L2, "second")):
    f.arc((0, 0), r, 0, 360, cls)
f.arm(20, 0)
f.at((0, 0.35), "elbow 0: outer edge", 0, -12, "t-accent")
f.at((0, -0.05), "elbow 180: inner edge", 0, 24, "t-second")
f.save("singularities/edges")
