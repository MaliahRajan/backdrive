import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import importlib

import numpy as np

from svg import Fig, Plot, chain
from _body import FOOT, START, com_x, jac, joints, pinv

p2 = importlib.import_module("02_priority")
S = 320          # pixels per metre


def notes(f, x, lines, y=60, gap=24):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * gap, s, cls, "start")


def draw(f, q, ox=110, oy=230, cls="line", mass=True, target=None):
    P = lambda a: (ox + a[0] * S, oy - a[1] * S)
    pts = joints(q)
    f.rect(ox - FOOT * S, oy, 2 * FOOT * S, 8, "soft", 2)
    f.path([P(a) for a in pts], cls)
    for a in pts[:-1]:
        f.circle(*P(a), 4, "box")
    f.circle(*P(pts[-1]), 6, "fill-ink")
    if mass:
        x = com_x(q)
        f.line(ox + x * S, oy - 120, ox + x * S, oy + 20, "second dash")
    if target is not None:
        f.circle(*P(target), 11, "line")
    return P


# The robot and its names.
f = Fig(640, 270)
f.line(20, 238, 330, 238, "axis")
P = draw(f, START)
for i, name in enumerate(["ankle", "knee", "hip", "shoulder"]):
    x, y = P(joints(START)[i])
    f.text(x - (40 if name == "ankle" else 14), y + 4, name, "dim", "end")
x, y = P(joints(START)[-1])
f.text(x + 16, y + 4, "hand", "dim", "start")
notes(f, 370, [("side view, forwards to the right", ""), ("orange dashed: balance point", ""),
               ("shaded bar: the foot, ±7 cm", "dim"), ("four joints, four freedoms", "t-accent")])
f.save("whole-body-control/body")

# Walk 1: the null space.
J = jac(com_x, START)
N = np.eye(4) - pinv(J) @ J
wish = np.radians([0.0, 0.0, 25.0, 25.0])
poses = [(START, "the starting pose", f"centre of mass {100 * com_x(START):.1f} cm"),
         (START + wish, "bend hip and shoulder 25 deg", None),
         (START + N @ wish, "the same wish through N", None)]
for step, (q, title, sub) in enumerate(poses, start=1):
    f = Fig(640, 270)
    f.line(20, 238, 330, 238, "axis")
    if step > 1:
        draw(f, START, cls="line dash", mass=False)
    draw(f, q, cls="accent")
    sub = sub or f"centre of mass {100 * com_x(q):.1f} cm"
    notes(f, 360, [(title, "t-accent"), (sub, ""), ("dashed outline: where it began", "dim")])
    f.save(f"whole-body-control/null-{step}")

# Walk 2: three methods on a far target.
target = np.array([0.45, 0.20])
for step, (method, title) in enumerate([("hand only", "hand only"), ("weighted", "weighted, weight 1"), ("priority", "priority: balance first")], start=1):
    q = p2.solve(target, method)
    f = Fig(640, 270)
    f.line(20, 238, 400, 238, "axis")
    draw(f, q, cls="accent", target=target)
    miss, x = 100 * np.linalg.norm(joints(q)[-1] - target), 100 * com_x(q)
    notes(f, 420, [(title, "t-accent"), (f"hand misses by {miss:.1f} cm", ""), (f"centre of mass {x:.1f} cm", ""),
                   ("tips forward" if x > 7 else "stands", ""), ("ring: target", "dim")])
    f.save(f"whole-body-control/priority-{step}")

# Weighted sum swept over the weight.
pl = Plot((0, 10), (0, 16), "balance weight", "cm", xticks=5, yticks=4)
miss, mass = [], []
for i in range(1, 101):
    w = i / 10
    q = p2.solve(target, "weighted", w)
    miss.append((w, 100 * np.linalg.norm(joints(q)[-1] - target)))
    mass.append((w, 100 * com_x(q)))
pl.series(miss, "accent")
pl.series(mass, "second")
pl.hline(7, "line dash")
pl.label(9.9, 7.5, "toe, 7 cm", "dim", "end")
pl.label(9.9, 13.3, "blue: hand miss", "t-accent", "end")
pl.label(9.9, 1.3, "orange: centre of mass", "", "end")
pl.save("whole-body-control/weights")

# The order of work.
f = Fig(640, 100)
chain(f, 20, [("1. balance", "uses 1 freedom"), ("2. hand", "uses 2 of 3 left"), ("3. posture", "gets the last 1")], hot=(0,))
f.save("whole-body-control/stack")

# Walk 3: floor forces.
fl = importlib.import_module("04_floor")
for step, (x, ax, title) in enumerate([(0.0, 0.0, "standing still, mass over the ankle"), (0.04, 0.0, "mass 4 cm forward"),
                                       (0.0, 1.0, "speeding up forwards at 1 m/s²"), (0.0, 3.0, "asking for 3 m/s²")], start=1):
    cop, heel, toe, along = fl.forces(x, ax)
    f = Fig(640, 260)
    ox, oy, s = 180, 190, 1200
    f.rect(ox - FOOT * s, oy, 2 * FOOT * s, 10, "soft", 2)
    f.circle(ox + x * s, 50, 12, "box")
    f.text(ox + x * s, 28, "centre of mass", "dim")
    for at, val, name in [(-FOOT, heel, "heel"), (FOOT, toe, "toe")]:
        X = ox + at * s
        if val >= 0:
            f.arrow(X, oy, X, oy - 1.6 * val, "accent")
        else:
            f.arrow(X, oy + 12, X, oy + 40, "second")
        f.text(X, oy + 60, f"{name} {val:.0f} N", "")
    if ax:
        f.arrow(ox + x * s + 16, 50, ox + x * s + 16 + 22 * ax, 50, "second")
    notes(f, 350, [(title, "t-accent"), (f"push must act at {100 * cop:.1f} cm", ""),
                   ("possible" if heel >= 0 and toe >= 0 else f"impossible: the {'toe' if toe < 0 else 'heel'} must pull", ""), ("arrows: upward force of the floor", "dim")])
    f.save(f"whole-body-control/floor-{step}")
