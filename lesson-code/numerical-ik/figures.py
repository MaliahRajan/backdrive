import sys
from math import cos, log10, radians, sin
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _view import View
from _arm import hand, jacobian, wrapped
from svg import Plot


def arm(f, q, cls="line"):
    e = (0.2 * cos(q[0]), 0.2 * sin(q[0]))
    h = hand(q)
    f.seg((0, 0), e, cls).seg(e, h, cls)
    f.dot((0, 0), 6, "box").dot(e, 5, "box").dot(h, 4)


def newton(target, start, steps):
    q = np.radians(start)
    out = [q]
    for _ in range(steps):
        q = q + np.linalg.solve(jacobian(q), target - hand(q))
        out.append(q)
    return out


def scene(target, s=600, ox=260, oy=250):
    f = View(ox, oy, s, 640, 420)
    f.seg((-0.36, 0), (0.36, 0), "axis").seg((0, -0.2), (0, 0.36), "axis")
    f.circle(*f.P(target), 7, "box")
    return f


target = np.array([0.10, 0.25])
tries = newton(target, [0.0, 30.0], 7)
for i, n in enumerate((0, 1, 2, 4, 6), 1):
    f = scene(target)
    arm(f, tries[n])
    miss = 1000 * np.linalg.norm(target - hand(tries[n]))
    f.notes(500, [(f"step {n}", ""), (f"miss {miss:.0f} mm" if miss > 1 else f"miss {miss:.1f} mm", "t-accent"), ("ring: target", "dim")])
    f.save(f"numerical-ik/newton-{i}")

# Figure: the miss at each step, on a scale of powers of ten.
p = Plot((0, 7), (-4, 4), "step", "miss, as a power of ten (mm)", xticks=7, yticks=8)
pts = [(n, log10(1000 * np.linalg.norm(target - hand(q)))) for n, q in enumerate(tries)]
p.series(pts)
for x, y in pts:
    p.circle(p.X(x), p.Y(y), 4, "fill-ink")
p.save("numerical-ik/miss")

# Walk 2: two starts, two answers.
for i, start in enumerate(([0.0, 30.0], [90.0, -30.0]), 1):
    f = scene(target)
    arm(f, np.radians(start), "line dash")
    end = newton(target, start, 9)[-1]
    arm(f, end, "accent")
    a = wrapped(end)
    f.notes(500, [("dashed: the guess", "dim"), ("blue: the answer", "t-accent"), (f"elbow {a[1]:.1f} deg", "")])
    f.save(f"numerical-ik/starts-{i}")

# Walk 3: a target out of reach, with damping.
far = np.array([0.40, 0.10])
q = np.radians([30.0, 60.0])
seq = [q]
for _ in range(15):
    J = jacobian(q)
    q = q + J.T @ np.linalg.solve(J @ J.T + 0.01 * np.eye(2), far - hand(q))
    seq.append(q)
for i, n in enumerate((0, 2, 15), 1):
    f = scene(far, 500, 200, 260)
    f.arc((0, 0), 0.35, -30, 110, "line dash")
    arm(f, seq[n], "accent")
    f.notes(460, [(f"step {n}", ""), (f"miss {1000 * np.linalg.norm(far - hand(seq[n])):.1f} mm", "t-accent"), ("dashed: limit of reach", "dim")])
    f.save(f"numerical-ik/far-{i}")

# Figure: how damping shrinks a step in a weak direction.
p = Plot((0, 0.3), (0, 50), "how strongly the joints move the hand that way (m/rad)", "", xticks=6, yticks=5)
p.label(0.1, 45, "up: joint step for each metre of miss", "dim")
p.series([(s / 1000, 1000 / s) for s in range(20, 301, 2)], "line dash")
p.series([(s / 1000, (s / 1000) / ((s / 1000) ** 2 + 0.05 ** 2)) for s in range(0, 301, 2)], "accent")
p.label(0.1, 34, "dashed: plain, 1 / s")
p.label(0.1, 27, "solid: damped by 0.05")
p.save("numerical-ik/damping")
