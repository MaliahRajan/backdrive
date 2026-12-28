import sys
from math import cos, degrees, radians, sin
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _view import View
from _arm import jacobian, points
from svg import Plot

links = [0.20, 0.15, 0.05]
q = np.radians([30, 60, -90])


def draw(f, pts, cls="line"):
    for a, b in zip(pts, pts[1:]):
        f.seg(a, b, cls)
    for p in pts[:-1]:
        f.dot(p, 5, "box")
    f.dot(pts[-1], 5)


# Walk 1: one column for each joint of a three-joint arm.
pts = points(q, links)
J = jacobian(q, links)
for i in range(3):
    f = View(130, 290, 800)
    f.seg((-0.08, 0), (0.30, 0), "axis")
    draw(f, pts)
    f.seg(pts[i], pts[-1], "line dash")
    tip = pts[-1] + 0.35 * J[:, i]
    f.vec(pts[-1], tip, "accent")
    r = np.linalg.norm(pts[-1] - pts[i])
    f.notes(420, [(f"only joint {i + 1} turns", ""), (f"hand is {100 * r:.1f} cm from it", "dim"), ("hand moves at right", "t-accent"), ("angles to the dashed line", "t-accent")])
    f.save(f"jacobians/column-{i + 1}")

# Figure: the two parts add.
q2 = np.radians([30, 60])
pts = points(q2)
J = jacobian(q2)
w = np.radians([30, 30])
a, b = J[:, 0] * w[0], J[:, 1] * w[1]
f = View(230, 290, 800)
f.seg((-0.08, 0), (0.30, 0), "axis")
draw(f, pts)
h = pts[-1]
f.vec(h, h + a, "accent").vec(h + a, h + a + b, "second").vec(h, h + a + b, "line dash")
f.notes(420, [("blue: shoulder part", "t-accent"), ("orange: elbow part", "t-second"), ("dashed: hand velocity", ""), ("both joints at 30 deg/s", "dim")])
f.save("jacobians/sum")


def path(recompute, seconds=4, dt=0.01):
    q = np.radians([60.0, 90.0])
    wanted = np.array([0.05, 0.0])
    first = np.linalg.solve(jacobian(q), wanted)
    trail, poses = [points(q)[-1]], [q]
    for _ in range(round(seconds / dt)):
        speeds = np.linalg.solve(jacobian(q), wanted) if recompute else first
        q = q + speeds * dt
        trail.append(points(q)[-1])
        poses.append(q)
    return trail, poses


live, live_q = path(True)
once, _ = path(False)
for i, n in enumerate((0, 200, 400), 1):
    f = View(180, 300, 700)
    f.seg((-0.16, 0), (0.26, 0), "axis")
    draw(f, points(live_q[n]))
    if n:
        f.path([f.P(p) for p in live[: n + 1]], "accent")
        f.path([f.P(p) for p in once[: n + 1]], "second")
    f.notes(430, [(f"after {n // 100} s", ""), ("blue: speeds updated", "t-accent"), ("orange: worked out once", "t-second")])
    f.save(f"jacobians/line-{i}")

# Figure: elbow speed needed for 5 cm/s, against the elbow angle.
p = Plot((10, 90), (0, 200), "elbow angle (deg), shoulder at 0", "elbow speed needed (deg/s)", xticks=8)
pts = []
for e in range(10, 91, 2):
    s = np.linalg.solve(jacobian(np.radians([0.0, e])), [0.05, 0.0])
    pts.append((e, abs(degrees(s[1]))))
p.series(pts)
p.label(45, 80, "for 5 cm/s along x")
p.save("jacobians/speeds")

# Walk 3: the levers that a weight uses.
for i, elbow in enumerate((0, 90, 150), 1):
    f = View(130, 180, 800, 640, 320)
    pts = points(np.radians([0.0, elbow]))
    draw(f, pts)
    hand = pts[-1]
    f.vec(hand, hand + np.array([0, -0.06]), "second")
    f.seg((0, -0.09), (hand[0], -0.09), "accent").seg((0, -0.07), (0, -0.11), "accent").seg((hand[0], -0.07), (hand[0], -0.11), "accent")
    torque = jacobian(np.radians([0.0, elbow])).T @ np.array([0, 0.5 * 9.81])
    f.notes(440, [(f"elbow {elbow} deg", ""), ("orange: the weight", "t-second"), (f"blue: lever {100 * hand[0]:.1f} cm", "t-accent"), (f"shoulder {torque[0]:.2f} N m", ""), (f"elbow {torque[1] + 0.0:.2f} N m", "")])
    f.save(f"jacobians/lever-{i}")
