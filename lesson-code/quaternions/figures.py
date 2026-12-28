import sys
from math import cos, radians, sin, sqrt
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "rotation-3d"))
import _view3
from _view3 import View3


def rot(axis, degrees):
    c, s = cos(radians(degrees)), sin(radians(degrees))
    return np.array({"x": [[1, 0, 0], [0, c, -s], [0, s, c]],
                     "y": [[c, 0, s], [0, 1, 0], [-s, 0, c]],
                     "z": [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axis])


def about(n, degrees):
    """Turn about any axis (Rodrigues' formula), for drawing only."""
    n = np.array(n, float) / np.linalg.norm(n)
    K = np.array([[0, -n[2], n[1]], [n[2], 0, -n[0]], [-n[1], n[0], 0]])
    return np.eye(3) + sin(radians(degrees)) * K + (1 - cos(radians(degrees))) * K @ K


# Walk 1: gimbal lock. With pitch at 90, roll and yaw turn about one line.
frames = [(np.eye(3), "start", ""),
          (rot("y", 90), "pitch 90: nose points down", ""),
          (rot("y", 90) @ rot("x", 30), "then roll 30 first of all", "turns about the nose"),
          (rot("z", -30) @ rot("y", 90), "or yaw -30 instead", "the same pose")]
for i, (R, title, note) in enumerate(frames, 1):
    f = View3(210, 165, 100)
    f.axes(0.6, (-150, 115))
    f.body(R)
    f.notes(400, [(title, ""), (note, "dim"), ("small corner: table axes", "dim")])
    f.save(f"quaternions/lock-{i}")

# Walk 2: one axis and one angle. Seen from a little further round, so the axis is clear of the arrows.
_view3.AZ = radians(8)
n = (1, 1, 1)
for i, angle in enumerate([0, 0, 60, 120], 1):
    f = View3(210, 190, 100)
    f.body(about(n, angle))
    lines = [("start", "")]
    if i >= 2:
        f.curve([(-0.5, -0.5, -0.5), (1.1, 1.1, 1.1)], "line dash")
        f.at3((1.25, 1.25, 1.25), "axis")
        lines = [("pick an axis: (1, 1, 1)", "")]
    if i >= 3:
        lines = [(f"turned {angle} deg about it", "")]
    if i >= 4:
        lines.append(("x is now along the old y", "dim"))
    f.notes(410, lines)
    f.save(f"quaternions/axis-{i}")

# Static: the half angle.
f = View3(0, 0, 1, 640, 230)
for j, angle in enumerate([0, 90, 180, 360]):
    half = angle / 2
    w, v = cos(radians(half)), sin(radians(half))
    cx = 90 + j * 153
    f.text(cx, 40, f"turn {angle} deg")
    f.text(cx, 100, f"w = {w + 0:.3f}", "t-accent")
    f.text(cx, 130, f"sine part = {round(v, 3) + 0:.3f}", "t-second")
    f.text(cx, 170, f"half angle {half:g}", "dim")
f.text(320, 215, "a full turn brings the part back, but w has become -1", "dim")
f.save("quaternions/half")

# Walk 3: two quarter turns are one turn of 120 degrees.
Rx, Rz = rot("x", 90), rot("z", 90)
for i, (R, title, q) in enumerate([(np.eye(3), "start", "(1, 0, 0, 0)"), (Rx, "90 deg about x", "(0.707, 0.707, 0, 0)"),
                                    (Rz @ Rx, "then 90 deg about z", "(0.5, 0.5, 0.5, 0.5)"), (about((1, 1, 1), 120), "one turn: 120 about (1, 1, 1)", "(0.5, 0.5, 0.5, 0.5)")], 1):
    f = View3(210, 180, 100)
    f.body(R)
    if i == 4:
        f.curve([(0, 0, 0), (1.1, 1.1, 1.1)], "line dash")
    f.notes(400, [(title, ""), ("w, x, y, z =", "dim"), (q, "t-accent")])
    f.save(f"quaternions/multiply-{i}")

_view3.AZ = radians(30)
# Static: two quaternions, one pose.
f = View3(0, 0, 80, 640, 300)
f.ox, f.oy = 170, 160
f.body(about((0, 0, 1), 90)).body(about((0, 0, 1), -270), (300, 0))
f.text(170, 270, "90 deg about z").text(470, 270, "-270 deg about z")
f.text(170, 290, "(0.707, 0, 0, 0.707)", "t-accent").text(470, 290, "(-0.707, 0, 0, -0.707)", "t-accent")
f.save("quaternions/twin")

# Walk 4: "no turn" written x, y, z, w, then read in each order.
for i, (R, title, note) in enumerate([(np.eye(3), "meant: no turn", "x, y, z, w = (0, 0, 0, 1)"),
                                      (np.eye(3), "read as x, y, z, w", "no turn, as meant"),
                                      (about((0, 0, 1), 180), "read as w, x, y, z", "a half turn about z")], 1):
    f = View3(210, 180, 100)
    f.axes(0.6, (-150, 100))
    f.body(R)
    f.notes(400, [(title, ""), (note, "dim"), ("small corner: table axes", "dim")])
    f.save(f"quaternions/order-{i}")
