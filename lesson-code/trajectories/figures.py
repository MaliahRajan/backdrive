import sys
from math import acos, atan2, cos, pi, sin, sqrt
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from _view import L1, L2, View
from svg import Fig, Plot

D, T = 90.0, 1.5


def cubic(u):
    return 3 * u**2 - 2 * u**3, 6 * u - 6 * u**2, 6 - 12 * u


def quintic(u):
    return 10 * u**3 - 15 * u**4 + 6 * u**5, 30 * u**2 - 60 * u**3 + 30 * u**4, 60 * u - 180 * u**2 + 120 * u**3


def curve(fn, n=150):
    return [(T * i / n, fn(i / n)) for i in range(n + 1)]


# Walk 1: ways of commanding the move (angle against time).
frames = [
    ("jump", [(0, 0), (0.02, 90), (1.5, 90)], "send the target at once"),
    ("constant", [(0, 0), (1.5, 90)], "constant speed, sharp corners"),
    ("smooth", [(t, D * s[0]) for t, s in curve(quintic)], "smooth at both ends"),
]
for i, (_, pts, words) in enumerate(frames, 1):
    p = Plot((0, 2), (0, 100), "seconds", "target angle (deg)", xticks=4, yticks=4)
    p.series(pts + [(2, 90)], "accent")
    p.label(0.7, 20, words, "t-accent")
    p.save(f"trajectories/ways-{i}")

# Walk 2: the quintic: angle, speed, acceleration.
for i, (idx, scale, lim, unit) in enumerate(((0, D, (0, 100), "angle (deg)"), (1, D / T, (0, 120), "speed (deg/s)"), (2, D / T**2, (-300, 300), "acceleration (deg/s2)")), 1):
    p = Plot((0, 1.5), lim, "seconds", unit, xticks=3, yticks=4)
    p.series([(t, scale * s[idx]) for t, s in curve(quintic)], "accent")
    if idx == 2:
        p.hline(0, "axis")
    p.save(f"trajectories/quintic-{i}")

# Figure: cubic against quintic acceleration.
p = Plot((-0.25, 1.75), (-300, 300), "seconds", "acceleration (deg/s2)", xticks=4, yticks=4)
for fn, cls in ((cubic, "second"), (quintic, "accent")):
    p.series([(-0.25, 0), (0, 0)] + [(t, D / T**2 * s[2]) for t, s in curve(fn)] + [(1.5, 0), (1.75, 0)], cls)
p.label(0.55, 255, "cubic: jumps at the ends", "t-second")
p.label(0.2, -260, "quintic: starts and ends at zero")
p.save("trajectories/accel")

# Walk 3: trapezoid speed profiles.
VM, AM = 120, 360
for i, d in enumerate((90, 40, 10), 1):
    top = min(VM, sqrt(AM * d))
    ramp = top / AM
    total = 2 * ramp + (d - top * ramp) / top
    p = Plot((0, 1.2), (0, 160), "seconds", "speed (deg/s)", xticks=4, yticks=4)
    p.hline(VM)
    p.label(1.19, 127, "speed limit", "dim", "end")
    p.series([(0, 0), (ramp, top), (total - ramp, top), (total, 0)], "accent")
    p.label(0.62, 148, f"{d} degrees in {total:.3f} s", "t-accent", "start")
    p.save(f"trajectories/trapezoid-{i}")


def angles(x, y):
    t2 = acos((x * x + y * y - L1**2 - L2**2) / (2 * L1 * L2))
    return atan2(y, x) - atan2(L2 * sin(t2), L1 + L2 * cos(t2)), t2


# Figure: the two hand paths.
f = View(260, 300, 850, 640, 340)
start, end = (0.25, 0.05), (-0.05, 0.25)
q0, q1 = angles(*start), angles(*end)
pts = []
for i in range(41):
    a, b = (q0[k] + i / 40 * (q1[k] - q0[k]) for k in (0, 1))
    pts.append((L1 * cos(a) + L2 * cos(a + b), L1 * sin(a) + L2 * sin(a + b)))
f.path([f.P(p) for p in pts], "accent")
f.seg(start, end, "line dash")
for p in (start, end):
    f.dot(p, 6)
f.dot((0, 0), 7, "box")
f.at((0, 0), "shoulder", 0, 26, "dim")
f.at(start, "start", 16, 4, "", "start")
f.at(end, "end", -14, 0, "", "end")
f.notes(380, [("blue: straight in the joints", "t-accent"), ("dashed: straight hand", "")])
f.save("trajectories/paths")

# Figure: one joint seen from the side, drawn at equal steps of time along the quintic.
f = Fig(640, 320)
px, py, length = 160, 270, 220
f.rect(px - 30, py + 8, 60, 34, "soft")
for k in range(5):
    a = D * quintic(k / 4)[0] * pi / 180
    x, y = px + length * cos(a), py - length * sin(a)
    f.line(px, py, x, y, "accent" if k in (0, 4) else "line")
    f.circle(x, y, 7, "fill-ink")
f.circle(px, py, 10, "box")
f.text(420, 130, "one arm at five instants,", "", "start")
f.text(420, 150, "0.375 s apart", "", "start")
f.text(420, 176, "close together at the ends,", "t-accent", "start")
f.text(420, 196, "far apart in the middle", "t-accent", "start")
f.save("trajectories/arm")
