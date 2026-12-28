import sys
from math import cos, pi, radians, sin
from pathlib import Path
here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / "vectors"))
sys.path.insert(0, str(here.parent / "_lib"))
sys.path.insert(0, str(here))
from _view import View, pose
from svg import Plot

sys.dont_write_bytecode = True
L = 0.20
curve = [(i / 100, L * cos(i / 100)) for i in range(0, 161)]


def base():
    p = Plot((0, 1.6), (0, 0.24), "angle (radians)", "tip x (m)", xticks=4, yticks=4)
    p.series(curve, "line")
    return p


a = radians(30)
for i, h in enumerate([0.8, 0.4, 0.1], 1):
    p = base()
    y0, y1 = L * cos(a), L * cos(a + h)
    slope = (y1 - y0) / h
    p.series([(a - 0.3, y0 - 0.3 * slope), (a + h + 0.2, y0 + (h + 0.2) * slope)], "accent")
    for x, y in [(a, y0), (a + h, y1)]:
        p.circle(p.X(x), p.Y(y), 5, "fill-ink")
    p.label(0.05, 0.06, f"nudge {h}: slope {slope:.3f}")
    p.save(f"derivatives-jacobians/nudge-{i}")
p = base()
slope = -L * sin(a)
p.series([(a - 0.5, L * cos(a) - 0.5 * slope), (a + 0.8, L * cos(a) + 0.8 * slope)], "second")
p.circle(p.X(a), p.Y(L * cos(a)), 5, "fill-ink")
p.label(0.05, 0.06, f"the limit: slope {slope:.3f}", "t-second")
p.save("derivatives-jacobians/nudge-4")

# The tangent of the unit circle, which gives the rates of sine and cosine.
f = View(220, 280, 220, 640, 320)
f.seg((-0.2, 0), (1.3, 0), "axis").seg((0, -0.1), (0, 1.2), "axis")
f.arc((0, 0), 1, 0, 100, "axis")
P = (cos(a), sin(a))
f.seg((0, 0), P).dot(P, 5)
f.vec(P, (P[0] - 0.5 * sin(a), P[1] + 0.5 * cos(a)), "accent")
f.seg(P, (P[0] - 0.5 * sin(a), P[1]), "line dash").seg((P[0] - 0.5 * sin(a), P[1]), (P[0] - 0.5 * sin(a), P[1] + 0.5 * cos(a)), "line dash")
f.notes(430, [("radius 1, angle 30 deg", "dim"), ("arrow: which way the point", "t-accent"), ("moves as the angle grows", "t-accent"), ("across: -sin", ""), ("up: cos", "")], 60)
f.save("derivatives-jacobians/tangent")

# Arm nudges.
q1, q2, d = 30, 60, 12
E0, H0 = pose(q1, q2)
E1, H1 = pose(q1 + d, q2)
E2, H2 = pose(q1, q2 + d)
for i in range(1, 4):
    f = View(130, 310, 900)
    f.seg((-0.05, 0), (0.28, 0), "axis").seg((0, -0.02), (0, 0.33), "axis")
    f.arm(q1, q2)
    lines = [("t1 = 30 deg, t2 = 60 deg", "dim")]
    if i == 2:
        f.seg((0, 0), E1, "line dash").seg(E1, H1, "line dash").vec(H0, H1, "accent")
        lines += [("nudge only t1:", "t-accent"), ("the whole arm swings", "")]
    if i == 3:
        f.seg(E0, H2, "line dash").vec(H0, H2, "second")
        lines += [("nudge only t2:", "t-second"), ("only the forearm swings", "")]
    f.notes(420, lines)
    f.save(f"derivatives-jacobians/partial-{i}")


def columns(q1, q2):
    t1, t12 = radians(q1), radians(q1 + q2)
    c2 = (-0.15 * sin(t12), 0.15 * cos(t12))
    return (-0.20 * sin(t1) + c2[0], 0.20 * cos(t1) + c2[1]), c2


c1, c2 = columns(q1, q2)
for name, a1, a2 in [("columns", 30, 60), ("straight", 30, 0)]:
    f = View(220, 300, 800, 640, 340)
    f.seg((-0.2, 0), (0.33, 0), "axis").seg((0, -0.02), (0, 0.33), "axis")
    _, H = f.arm(a1, a2)
    k = 0.3
    c1, c2 = columns(a1, a2)
    f.vec(H, (H[0] + k * c1[0], H[1] + k * c1[1]), "accent")
    f.vec(H, (H[0] + k * c2[0], H[1] + k * c2[1]), "second")
    f.notes(460, [("column 1: from joint 1", "t-accent"), ("column 2: from joint 2", "t-second")] + ([("same line: no motion", ""), ("along the arm", "")] if name == "straight" else []), 60)
    f.save(f"derivatives-jacobians/{name}")

# Walk: predict with J, compare with the truth.
step = 25
c1, c2 = columns(q1, q2)
d_ = radians(step)
guess = (H0[0] + (c1[0] + c2[0]) * d_, H0[1] + (c1[1] + c2[1]) * d_)
_, true = pose(q1 + step, q2 + step)
for i in range(1, 4):
    f = View(220, 300, 800, 640, 340)
    f.seg((-0.2, 0), (0.33, 0), "axis").seg((0, -0.02), (0, 0.33), "axis")
    f.arm(q1, q2)
    lines = [("both joints +25 deg", "dim")]
    if i >= 2:
        f.vec(H0, guess, "accent").dot(guess, 6, "fill-accent")
        lines.append(("guess: J times the step", "t-accent"))
    if i >= 3:
        e, h = pose(q1 + step, q2 + step)
        f.seg((0, 0), e, "line dash").seg(e, h, "line dash").dot(true, 6, "box")
        lines += [("ring and dashed: the truth", ""), ("the arm moved on a curve", "dim")]
    f.notes(440, lines, 60)
    f.save(f"derivatives-jacobians/predict-{i}")
