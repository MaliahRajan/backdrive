import sys
from math import atan2, cos, degrees, hypot, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
from _view import View, pose

E, H = pose(30, 60)
CUP = (0.093, 0.310)


def axes(f):
    f.seg((-0.06, 0), (0.30, 0), "axis").seg((0, -0.03), (0, 0.34), "axis")
    f.at((0.30, 0), "x", 12, 4, "dim").at((0, 0.34), "y", -12, 8, "dim")


# Walk 1: two arrows from one point, the products of their parts, and the angle.
a, b = E, (0.0, 0.15)
dot = a[0] * b[0] + a[1] * b[1]
angle = degrees(atan2(b[1], b[0]) - atan2(a[1], a[0]))
for i in range(1, 5):
    f = View(130, 300, 1200)
    f.seg((-0.04, 0), (0.22, 0), "axis").seg((0, -0.01), (0, 0.19), "axis")
    f.vec((0, 0), a, "accent").vec((0, 0), b, "second")
    f.at(a, "a", 14, 0, "t-accent").at(b, "b", -14, 4, "t-second")
    lines = [(f"a = ({a[0]:.3f}, {a[1]:.3f})", "t-accent"), (f"b = ({b[0]:.3f}, {b[1]:.3f})", "t-second")]
    if i >= 2:
        lines.append((f"x parts: {a[0]:.3f} x {b[0]:.3f} = {a[0] * b[0]:.4f}", ""))
    if i >= 3:
        lines.append((f"y parts: {a[1]:.3f} x {b[1]:.3f} = {a[1] * b[1]:.4f}", ""))
        lines.append((f"sum: a . b = {dot:.4f}", ""))
    if i >= 4:
        f.arc((0, 0), 0.05, 30, 90)
        lines.append((f"angle between: {angle:.0f} deg", ""))
    f.notes(370, lines)
    f.save(f"dot-cross/dot-{i}")

# Walk 2: the part of elbow-to-cup that runs along the lower link.
rel = (CUP[0] - E[0], CUP[1] - E[1])
foot = (E[0], E[1] + rel[1])
for i in range(1, 5):
    f = View(150, 310, 850)
    axes(f)
    f.arm(30, 60)
    f.dot(CUP, 8, "box").at(CUP, "cup", -18, 4, "dim", "end")
    lines = [("the lower link points up the table", "dim")]
    if i >= 2:
        f.vec(E, CUP, "line")
        lines.append(("elbow to cup: (-0.080, 0.210)", ""))
    if i >= 3:
        f.vec(E, foot, "accent")
        lines.append((f"along the link: {rel[1]:.3f} m", "t-accent"))
    if i >= 4:
        f.vec(foot, CUP, "second")
        lines.append((f"across it: {-rel[0]:.3f} m to the left", "t-second"))
    f.notes(380, lines)
    f.save(f"dot-cross/shadow-{i}")

# Static: the sign of the dot product.
f = View(0, 0, 1, 640, 200)
for cx, deg, title, sign in [(110, 40, "less than 90 deg", "dot product positive"), (320, 90, "exactly 90 deg", "dot product zero"), (500, 140, "more than 90 deg", "dot product negative")]:
    y = 140
    f.arrow(cx, y, cx + 80, y, "line")
    f.arrow(cx, y, cx + 80 * cos(radians(deg)), y - 80 * sin(radians(deg)), "accent")
    f.text(cx + 15, 172, title)
    f.text(cx + 15, 192, sign, "dim")
f.save("dot-cross/sign")

# Walk 3: the right-hand rule, seen in a slanted view of the table.
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "rotation-3d"))
from _view3 import View3
for i in range(1, 5):
    f = View3(220, 210, 110)
    f.axes()
    f.vec3((0, 0, 0), (1.2, 0, 0), "accent").at3((1.35, 0, 0), "a", "t-accent")
    f.vec3((0, 0, 0), (0.5, 1.0, 0), "second").at3((0.58, 1.16, 0), "b", "t-second")
    lines = [("a and b lie flat on the table", "dim")]
    if i >= 2:
        f.curve([(0.45 * cos(radians(t)), 0.45 * sin(radians(t)), 0) for t in range(0, 64, 4)], "line")
        lines.append(("curl from a towards b", ""))
    if i >= 3:
        f.vec3((0, 0, 0), (0, 0, 1.2), "line").at3((0, 0, 1.38), "a x b")
        lines.append(("thumb: straight up", ""))
    if i >= 4:
        f.vec3((0, 0, 0), (0, 0, -0.8), "line dash").at3((0.3, 0, -0.8), "b x a")
        lines.append(("swap the order: straight down", ""))
    f.notes(410, lines)
    f.save(f"dot-cross/hand-{i}")

# Walk 4: torque on the hand, seen from above.
r = H
F = (-3.0, 2.0)
tau = r[0] * F[1] - r[1] * F[0]
for i in range(1, 5):
    f = View(170, 310, 850)
    axes(f)
    f.arm(30, 60)
    f.vec((0, 0), H, "accent")
    lines = [("r: shoulder to hand", "t-accent")]
    if i >= 2:
        f.vec(H, (H[0] + F[0] * 0.035, H[1] + F[1] * 0.035), "second")
        lines.append(("F = (-3, 2) N", "t-second"))
    if i >= 3:
        lines.append((f"rx Fy = {r[0]:.3f} x 2 = {r[0] * 2:.3f}", ""))
        lines.append((f"ry Fx = {r[1]:.3f} x -3 = {r[1] * -3:.3f}", ""))
    if i >= 4:
        f.arc((0, 0), 0.07, 0, 100)
        f.vec((0.07 * cos(radians(96)), 0.07 * sin(radians(96))), (0.07 * cos(radians(102)), 0.07 * sin(radians(102))), "line")
        lines.append((f"torque = {tau:.3f} N m, anticlockwise", ""))
    f.notes(380, lines)
    f.save(f"dot-cross/torque-{i}")
