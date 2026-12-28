import sys
from math import cos, pi, sin
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from svg import Fig, Plot
from _sim import J, MGL, b, run


def notes(f, x, lines, y=40):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * 22, s, cls, "start")


def hang(f, phi, x=150, y=130, length=100, cls="line", bob="soft"):
    hx, hy = x + length * sin(phi), y + length * cos(phi)
    f.line(x, y, hx, hy, cls).circle(x, y, 8).circle(hx, hy, 14, bob)


# Walk 1: two equilibria and what a nudge does.
for i, (phi, lines) in enumerate([
    (0.0, [("hanging: no torque from gravity", ""), ("nudge it and it comes back", "t-accent"), ("asymptotically stable", "")]),
    (pi, [("upright: no torque from gravity", ""), ("left exactly there, it stays", "")]),
    (pi - 0.45, [("nudge it and it leaves", "t-second"), ("unstable", "")])], 1):
    f = Fig(640, 260)
    hang(f, phi)
    notes(f, 340, lines, 60)
    f.save(f"stability/points-{i}")

# Walk 2: the path of the free arm in the state plane, inside rings of equal energy.
H = 0.001
phi, w, path = np.radians(100), 0.0, []
for k in range(8000):
    path.append((phi, w))
    w += (-b * w - MGL * sin(phi)) / J * H
    phi += w * H
for i, upto in enumerate((180, 900, 8000), 1):
    p = Plot((-2, 2), (-12, 16), "angle from hanging (rad)", "speed (rad/s)", xticks=4, yticks=7)
    for frac in (0.15, 0.45, 1.0):
        E = frac * MGL * (1 - cos(np.radians(100)))
        edge = np.arccos(1 - E / MGL)
        xs = np.linspace(-edge, edge, 90)
        ys = np.sqrt(np.maximum(0, 2 * (E - MGL * (1 - np.cos(xs))) / J))
        p.series(list(zip(xs, ys)) + list(zip(xs[::-1], -ys[::-1])) + [(xs[0], ys[0])], "line dash")
    p.series(path[:upto], "accent")
    p.label(0.0, 13.2, ["just released", "crossing ring after ring", "settling at the bottom"][i - 1], "dim")
    p.save(f"stability/rings-{i}")

# Figure: energy of the free arm against time.
phi, w, pts = np.radians(60), 0.0, []
for k in range(3001):
    pts.append((k * H, 0.5 * J * w**2 + MGL * (1 - cos(phi))))
    w += (-b * w - MGL * sin(phi)) / J * H
    phi += w * H
p = Plot((0, 3), (0, 0.5), "time (s)", "energy (J)", xticks=6, yticks=5)
p.series(pts)
p.label(0.75, 0.2, "flat where the arm stops to turn round", "dim")
p.save("stability/energy")

# Walk 3: the controller as a spring.
for i, (lines, extra) in enumerate([
    ([("target: level", "t-accent"), ("gravity torque is cancelled", ""), ("by the motor", "")], 1),
    ([("Kp acts like a spring", ""), ("pulling towards the target:", ""), ("it stores energy", "t-accent")], 2),
    ([("Kd and friction act like", ""), ("a brake: they only remove", ""), ("energy", "t-second")], 3)], 1):
    f = Fig(640, 260)
    hang(f, pi / 2, 150, 120, 130, "line dash", "box")
    hang(f, 0.5, 150, 120, 130)
    if extra >= 2:
        pts = [(150 + 90 * sin(a), 120 + 90 * cos(a)) for a in np.linspace(0.55, 1.5, 40)]
        f.path([(x + (6 if k % 2 else -6) * sin(0.55 + k / 39 * 0.95), y + (6 if k % 2 else -6) * cos(0.55 + k / 39 * 0.95)) for k, (x, y) in enumerate(pts)], "accent")
    if extra == 3:
        f.arrow(215, 240, 262, 205, "line")
        f.arrow(300, 185, 262, 205, "second")
        f.text(306, 186, "brake", "t-second", "start")
        f.text(268, 228, "motion", "dim", "start")
    notes(f, 390, lines, 60)
    f.save(f"stability/spring-{i}")

# Figure: V with a sound loop and with a slow one.
good, slow = run(2, 0.2, 0.001, seconds=1.5), run(2, 0.6, 0.1, seconds=1.5)
p = Plot((0, 1.5), (0, 5), "time (s)", "V (J)", xticks=3, yticks=5)
p.series([(r[0], r[3]) for r in good], "accent")
p.series([(r[0], r[3]) for r in slow], "second")
p.label(0.45, 0.45, "1 ms loop, Kd 0.2", "t-accent")
p.label(0.62, 4.5, "100 ms loop, Kd 0.6", "t-second")
p.save("stability/sampled")
