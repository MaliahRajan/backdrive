import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import importlib

from svg import Fig, Plot
from _lip import H, HALF_FOOT, W, capture, clip, move

S = 6.0          # pixels per centimetre
FLOOR = 215


def robot(f, ox, x, p=None, ankle=0.0, label=True):
    """A point mass on a stick over a foot. x, p and ankle are in metres."""
    X = lambda v: ox + 100 * v * S
    top = FLOOR - 100 * H * S
    f.rect(round(X(ankle - HALF_FOOT), 1), FLOOR - 7, round(200 * HALF_FOOT * S, 1), 7, "soft", 2)
    f.line(X(ankle), FLOOR - 4, X(x), top, "line").circle(X(ankle), FLOOR - 4, 4, "fill-ink")
    f.circle(X(x), top, 12, "box")
    f.line(X(x), top + 14, X(x), FLOOR + 10, "axis")
    if p is not None:
        f.arrow(X(p), FLOOR + 30, X(p), FLOOR + 6, "accent")
    return X


def notes(f, x, lines, y=60, gap=24):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * gap, s, cls, "start")


# Walk 1: a 1 cm lean grows.
for step, t in enumerate([0.0, 0.2, 0.4, 0.5], start=1):
    f = Fig(640, 260)
    f.line(20, FLOOR, 340, FLOOR, "axis")
    x, v = move(0.01, 0.0, 0.0, t)
    robot(f, 160, x, p=0.0)
    notes(f, 370, [(f"t = {t:.1f} s", ""), (f"mass {100 * x:.1f} cm ahead", "t-accent"), (f"moving at {100 * v:.1f} cm/s", ""),
                   ("arrow: where the floor pushes", "dim")])
    f.save(f"inverted-pendulum/fall-{step}")

# The forces.
f = Fig(640, 270)
f.line(20, FLOOR, 340, FLOOR, "axis")
X = robot(f, 150, 0.09)
top = FLOOR - 100 * H * S
p = X(0.03)
f.circle(p, FLOOR, 5, "fill-accent")
f.arrow(p, FLOOR, p + (X(0.09) - p) * 0.7, FLOOR + (top - FLOOR) * 0.7, "accent")
f.arrow(X(0.09) + 30, top, X(0.09) + 30, top + 60, "second")
f.text(p, FLOOR + 30, "p", "t-accent").text(X(0.09), FLOOR + 30, "x", "")
notes(f, 370, [("orange: weight, m g", ""), ("blue: push of the floor,", "t-accent"), ("from p towards the mass", "t-accent"),
               ("p stays inside the foot", ""), ("x − p drives the fall", "")])
f.save("inverted-pendulum/forces")

# Growth with the push held at different places.
pl = Plot((0, 0.4), (-4, 8), "time after a 1 cm lean (s)", "mass ahead of ankle (cm)", xticks=4, yticks=4)
for p, cls, name in [(0.0, "accent", "p = 0"), (0.005, "line", "p = 0.5 cm"), (0.01, "line dash", "p = 1 cm"), (0.02, "second", "p = 2 cm")]:
    pts = [(i / 100, 100 * move(0.01, 0, p, i / 100)[0]) for i in range(41)]
    pl.series(pts, cls)
    end = pts[-1][1]
    at = (0.3, -2.6) if p == 0.02 else (0.395, end + 0.35)
    pl.label(*at, name, "t-accent" if cls == "accent" else "dim", "end")
pl.save("inverted-pendulum/growth")

# Walk 2: the capture point.
runs = [("p = 3 cm: short of it", 0.03, "second"), ("p = 5.05 cm: on it", capture(0, 0.3), "accent"), ("p = 7 cm: past it", 0.07, "line dash")]
for step in (1, 2, 3):
    pl = Plot((0, 0.8), (-10, 20), "time after a 0.3 m/s push (s)", "mass ahead of ankle (cm)", xticks=4, yticks=3)
    pl.hline(100 * capture(0, 0.3), "axis")
    for i, (name, p, cls) in enumerate(runs[:step]):
        pts = []
        for k in range(161):
            x = 100 * move(0, 0.3, p, k / 200)[0]
            pts.append((k / 200, x))
            if not -10 <= x <= 20:
                break
        pl.series(pts, cls)
    pl.text(pl.r - 6, 36, runs[step - 1][0], ["t-second", "t-accent", ""][step - 1], "end")
    pl.save(f"inverted-pendulum/capture-{step}")

# LQR inside the foot.
lqr = importlib.import_module("03_lqr")


def trace(v):
    x, out = 0.0, []
    for i in range(101):
        out.append((i * 0.01, 100 * x, 100 * clip(lqr.kx * x + lqr.kv * v)))
        x, v = move(x, v, clip(lqr.kx * x + lqr.kv * v), 0.01)
    return out


pl = Plot((0, 1), (-5, 20), "time (s)", "cm ahead of the ankle", xticks=5, yticks=5)
ok, bad = trace(0.3), trace(0.5)
pl.series([(t, x) for t, x, p in ok], "accent")
pl.series([(t, p) for t, x, p in ok], "line dash")
pl.series([(t, x) for t, x, p in bad if x <= 20], "second")
pl.label(0.97, 1.5, "0.3 m/s: mass", "t-accent", "end")
pl.label(0.02, 12, "0.3 m/s: p, dashed", "dim")
pl.label(0.5, 16, "0.5 m/s: mass, falls", "", "start")
pl.save("inverted-pendulum/lqr")

# Walk 3: one step.
x1, v1 = move(0.0, 0.6, HALF_FOOT, 0.2)
frames = [(0.0, 0.0, 0.0, "pushed to 0.6 m/s", f"capture point {100 * capture(0, 0.6):.1f} cm"),
          (x1, 0.0, HALF_FOOT, "0.2 s later", f"capture point {100 * capture(x1, v1):.1f} cm"),
          (x1, 0.17, 0.17, "the foot lands 17 cm ahead", "the push can reach the dot")]
for step, (x, ankle, p, a, b) in enumerate(frames, start=1):
    f = Fig(640, 260)
    f.line(20, FLOOR, 390, FLOOR, "axis")
    X = robot(f, 100, x, ankle=ankle, p=p if step < 3 else None)
    xi = capture(*((0.0, 0.6) if step == 1 else (x1, v1)))
    f.circle(X(xi), FLOOR, 6, "fill-accent")
    notes(f, 405, [(a, ""), (b, "t-accent"), ("dot: capture point", "dim")])
    f.save(f"inverted-pendulum/step-{step}")
