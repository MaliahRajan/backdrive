import math, sys, runpy, contextlib, io
from pathlib import Path
import numpy as np
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
from svg import Fig, Plot, chain

with contextlib.redirect_stdout(io.StringIO()):
    m = runpy.run_path(str(HERE / "02_filter.py"))
F, Q, H = m["F"], m["Q"], m["H"]


def ellipse(f, x, P, cls):
    """All the (position, speed) pairs one standard deviation from x."""
    L = np.linalg.cholesky(P)
    pts = [x + L @ np.array([math.cos(t), math.sin(t)]) for t in np.linspace(0, 2 * math.pi, 120)]
    f.path([(f.X(p), f.Y(v)) for p, v in pts], cls)


def plane():
    return Plot((-10, 25), (-4, 24), "position, cm", "speed, cm/s", xticks=7, yticks=7)


x0, P0 = np.array([0.0, 10.0]), np.diag([16.0, 25.0])
x1, P1 = F @ x0, F @ P0 @ F.T
K = P1 @ H.T / (P1[0, 0] + 16)
z = 8.0
x2 = x1 + K[:, 0] * (z - x1[0])
P2 = (np.eye(2) - K @ H) @ P1

frames = [
    ([(x0, P0, "second")], "start: the two doubts are unrelated"),
    ([(x0, P0, "line dash"), (x1, P1, "second")], "predict: it leans, linking position and speed"),
    ([(x1, P1, "second")], "reading 8 cm: further on than the 5 expected"),
    ([(x1, P1, "line dash"), (x2, P2, "accent")], "update: smaller, and speed has gone up too"),
]
for k, (items, words) in enumerate(frames, 1):
    f = plane()
    for x, P, cls in items:
        ellipse(f, x, P, cls)
        f.circle(f.X(x[0]), f.Y(x[1]), 3, "fill-ink")
    if k == 3:
        f.line(f.X(z), f.Y(2), f.X(z), f.Y(21), "accent")
    f.label(-9, -2.5, words, "dim")
    f.save(f"kalman/ellipse-{k}")

# Covariance pictures: unrelated, rising together, one against the other
for k, (cov, words) in enumerate([(0.0, "covariance 0: a round cloud"), (0.8, "positive: both errors tend the same way"),
                                  (-0.8, "negative: one high goes with the other low")], 1):
    f = Fig(640, 250)
    L = np.linalg.cholesky(np.array([[1, cov], [cov, 1]]))
    pts = [L @ np.array([math.cos(t), math.sin(t)]) for t in np.linspace(0, 2 * math.pi, 80)]
    f.line(220, 115, 420, 115, "axis"); f.line(320, 20, 320, 210, "axis")
    f.path([(320 + q[0] * 75, 115 - q[1] * 75) for q in pts])
    f.text(428, 119, "position error", "dim", "start"); f.text(330, 24, "speed error", "dim", "start")
    f.text(320, 238, words)
    f.save(f"kalman/cov-{k}")

f = Fig(640, 190)
chain(f, 20, [("state x", "predict"), ("doubt P", "grow"), ("gain K", "weigh")], x0=60, width=520)
chain(f, 112, [("correct P", "shrink"), ("correct x", "lean to reading")], x0=150, width=340)
f.arrow(540, 78, 480, 108)
f.save("kalman/five")


def cruise(accel_sd):
    """The braking run of the text, one noise set, returning true and estimated speed."""
    rng = np.random.default_rng(1)
    q = accel_sd**2 * np.array([[0.5**4 / 4, 0.5**3 / 2], [0.5**3 / 2, 0.25]])
    x, P = np.zeros(2), np.diag([16.0, 100.0])
    truth, out, speeds, raw, last = 0.0, [(0, 0.0)], [(0, 10.0)], [], 0.0
    for i in range(1, 41):
        speed = 10.0 if i <= 20 else 0.0
        truth += speed * 0.5
        z = truth + rng.normal(0, 4.0)
        x, P = F @ x, F @ P @ F.T + q
        k = P[:, 0] / (P[0, 0] + 16)
        x, P = x + k * (z - x[0]), P - np.outer(k, P[0])
        out.append((i / 2, x[1])); speeds.append((i / 2, speed)); raw.append((i / 2, (z - last) / 0.5))
        last = z
    return out, speeds, raw


def speed_plot(name, series, words):
    f = Plot((0, 20), (-20, 40), "seconds", "cm/s", xticks=4, yticks=6)
    for pts, cls in series:
        f.series(pts, cls)
    f.label(4, 34, words, "t-accent")
    f.save(f"kalman/{name}")


est, true, raw = cruise(2.0)
speed_plot("speed", [(raw, "second"), (true, "line dash"), (est, "accent")], "filter (blue) against two readings (orange)")
for k, (a, words) in enumerate([(0.5, "expects 0.5: smooth, slow to notice"), (8.0, "expects 8: quicker, rougher"), (32.0, "expects 32: quickest, very rough")], 1):
    est, true, raw = cruise(a)
    speed_plot(f"brake-{k}", [(true, "line dash"), (est, "accent")], words)


def side_robot(f, x, floor, cls="soft"):
    f.rect(x - 34, floor - 50, 68, 34, cls)
    f.circle(x - 18, floor - 11, 11)
    f.circle(x + 18, floor - 11, 11)

f = Fig(640, 220)
f.line(20, 170, 620, 170, "axis")
for x, cls in [(110, "box"), (210, "box"), (320, "soft")]:
    side_robot(f, x, 170, cls)
    f.circle(x, 188, 4, "fill-ink")
f.arrow(362, 145, 470, 145, "accent")
f.text(420, 134, "speed?", "t-accent")
f.text(215, 100, "positions, half a second apart", "dim")
f.text(320, 212, "the sensor reports where the robot is, never how fast", "dim")
f.save("kalman/robot")
