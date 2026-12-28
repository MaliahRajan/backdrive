import sys
from math import cos, radians, sin
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from svg import Fig, Plot
from _joint import F, MGL, let_go, reading


def notes(f, x, lines, y=40):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * 22, s, cls, "start")


def twist(f, cx, cy, r=38, cls="accent"):
    f.path([(cx + r * cos(a), cy - r * sin(a)) for a in np.linspace(-0.3, 1.8, 30)], cls)
    f.arrow(cx + r * cos(1.6), cy - r * sin(1.6), cx + r * cos(1.85), cy - r * sin(1.85), cls)


def joint(f, angle=0.0, x=90, y=150, length=170):
    hx, hy = x + length * cos(angle), y - length * sin(angle)
    f.line(x, y, hx, hy).circle(x, y, 10).circle(hx, hy, 15, "soft")
    return hx, hy


# Walk 1: cancelling the weight.
for i, lines in enumerate([
    [("no motor torque:", ""), ("gravity turns the arm down", "t-second")],
    [("motor adds 0.981 N m,", "t-accent"), ("equal and opposite:", ""), ("the arm stays where it is", "")],
    [("push the weight gently:", ""), ("it moves as if weightless,", ""), ("resisted by inertia", ""), ("and friction", "")]], 1):
    f = Fig(640, 270)
    hx, hy = joint(f)
    f.arrow(hx, hy + 17, hx, hy + 85, "second")
    if i >= 2:
        twist(f, 90, 150)
    if i == 3:
        f.arrow(hx, hy - 75, hx, hy - 19, "line")
        f.text(hx + 10, hy - 55, "push", "dim", "start")
    notes(f, 370, lines)
    f.save(f"gravity-compensation/cancel-{i}")

# Walk 2: creeping both ways.
up, down = reading(0, 1), reading(0, -1)
for i, (lines, show) in enumerate([
    ([("raise the torque slowly", ""), ("until the arm creeps up:", ""), (f"{up:.3f} N m", "t-accent")], (True, False, False)),
    ([("lower it slowly", ""), ("until the arm creeps down:", ""), (f"{down:.3f} N m", "t-second")], (True, True, False)),
    ([("half way between the two:", ""), (f"{(up + down) / 2:.3f} N m", ""), ("friction has cancelled out", "dim")], (True, True, True))], 1):
    f = Fig(640, 260)
    Y = lambda t: 230 - (t - 0.8) * 650
    f.line(120, 30, 120, 230)
    for t in (0.8, 0.9, 1.0, 1.1):
        f.line(115, Y(t), 120, Y(t)).text(108, Y(t) + 4, f"{t:.1f}", "dim", "end")
    f.text(128, 24, "motor torque (N m)", "dim", "start")
    f.rect(140, Y(up), 90, Y(down) - Y(up), "soft", 4)
    f.text(185, Y(down) - 14, "stays put", "dim")
    if show[0]:
        f.line(130, Y(up), 260, Y(up), "accent")
    if show[1]:
        f.line(130, Y(down), 260, Y(down), "second")
    if show[2]:
        f.line(130, Y((up + down) / 2), 300, Y((up + down) / 2), "line dash")
    notes(f, 370, lines, 70)
    f.save(f"gravity-compensation/creep-{i}")

# Walk 3: letting go.
for i, (share, extra, title) in enumerate([(1.0, 0.0, "estimate 100%: it stays"), (1.2, 0.0, "estimate 120%: it rises"), (1.0, 0.1962, "100 g payload: it falls")], 1):
    end = let_go(0.0, lambda q: share * MGL * np.cos(q), extra_mgl=extra)
    f = Fig(640, 390)
    f.line(90, 195, 90 + 170, 195, "line dash")
    hx, hy = joint(f, end, 90, 195)
    notes(f, 370, [(title, ""), (f"after 1 s: {np.degrees(end) + 0.0:.0f} degrees", "t-accent"), ("dashed: where it started", "dim")])
    f.save(f"gravity-compensation/letgo-{i}")

# Figure: readings against angle, with the curve fitted to both directions.
p = Plot((-60, 60), (0.4, 1.2), "angle from level (degrees)", "N m")
p.series([(d, MGL * cos(radians(d))) for d in range(-60, 61, 3)], "line dash")
for d in (-45, -30, -15, 0, 15, 30, 45):
    p.circle(p.X(d), p.Y(reading(radians(d), 1)), 4, "fill-ink")
    p.circle(p.X(d), p.Y(reading(radians(d), -1)), 4, "box")
p.label(-58, 1.1, "dot: creeping up, ring: creeping down", "dim")
p.label(-12, 0.55, "dashed: true gravity torque", "dim")
p.save("gravity-compensation/readings")

# Figure: final angle against the share of the estimate.
p = Plot((80, 120), (-90, 90), "compensation sent (% of the true value)", "degrees after 1 s")
p.series([(s, np.degrees(let_go(0.0, lambda q, s=s: s / 100 * MGL * np.cos(q)))) for s in range(80, 121)])
p.label(93.5, 14, "friction holds it", "dim")
p.save("gravity-compensation/deadband")
