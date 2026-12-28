"""Figures for the linkages lesson. Every position is solved, not drawn by eye."""
import sys
from math import acos, atan2, cos, degrees, hypot, pi, radians, sin, sqrt
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot


def solve(a, b, c, d, deg):
    ax, ay = a * cos(radians(deg)), a * sin(radians(deg))
    gap = hypot(d - ax, ay)
    if gap > b + c + 1e-9 or gap < abs(b - c) - 1e-9:
        return None
    bend = acos(max(-1, min(1, (b * b + gap * gap - c * c) / (2 * b * gap))))
    aim = atan2(-ay, d - ax) + bend
    return (ax, ay), (ax + b * cos(aim), ay + b * sin(aim))


def draw(f, bars, deg, ox, oy, s, names=False, trail=False):
    """One linkage pose with its crank pivot at (ox, oy), s pixels per mm."""
    d = bars[3]
    P = lambda p: (ox + p[0] * s, oy - p[1] * s)
    (ax, ay), (bx, by) = solve(*bars, deg)
    o, a, b, q = P((0, 0)), P((ax, ay)), P((bx, by)), P((d, 0))
    f.line(o[0], o[1], q[0], q[1], "line dash")
    f.line(*o, *a, "accent")
    f.line(*a, *b, "line")
    f.line(*b, *q, "second")
    for p in (o, q):
        f.rect(round(p[0] - 9, 1), round(p[1] + 7, 1), 18, 8, "fill-ink", 1)
        f.circle(*p, 6)
    for p in (a, b):
        f.circle(*p, 5)
    return o, a, b, q


BARS = (30, 100, 70, 90)

f = Fig(640, 300)
o, a, b, q = draw(f, BARS, 70, 170, 220, 2.2)
f.text(o[0] - 40, (o[1] + a[1]) / 2, "crank", "t-accent")
f.text((a[0] + b[0]) / 2 - 20, (a[1] + b[1]) / 2 - 14, "coupler")
f.text((b[0] + q[0]) / 2 + 40, (b[1] + q[1]) / 2, "rocker", "t-second")
f.text((o[0] + q[0]) / 2, o[1] + 34, "ground: the frame that does not move", "dim")
f.text(o[0] - 26, o[1] + 4, "O", "dim"); f.text(q[0] + 26, q[1] + 4, "Q", "dim")
f.text(a[0] - 16, a[1] - 6, "A", "dim"); f.text(b[0] + 14, b[1] - 8, "B", "dim")
f.save("linkages/parts")

for i, deg in enumerate([0, 90, 180, 270], 1):
    f = Fig(640, 300)
    draw(f, BARS, deg, 180, 200, 2.2)
    rocker = degrees(atan2(solve(*BARS, deg)[1][1], solve(*BARS, deg)[1][0] - BARS[3]))
    f.text(500, 60, f"crank {deg}°", "t-accent", "start")
    f.text(500, 82, f"rocker {rocker:.0f}°", "t-second", "start")
    f.save(f"linkages/turn-{i}")

# Jam: the non-Grashof linkage (60, 70, 60, 100).
JAM = (60, 70, 60, 100)
for i, deg in enumerate([30, 75, 106 - 1], 1):
    f = Fig(640, 260)
    draw(f, JAM, deg, 180, 190, 2.0)
    f.text(440, 60, f"crank {deg}°", "t-accent", "start")
    f.text(440, 82, ["bars form an open shape", "coupler and rocker open out", "nearly in line: about to jam"][i - 1], "dim", "start")
    f.save(f"linkages/jam-{i}")

# Transmission angle, good and poor.
f = Fig(640, 250)
for ox, deg, note in [(60, 90, "90° crank"), (370, 0, "0° crank")]:
    o, a, b, q = draw(f, BARS, deg, ox, 190, 1.7)
    v1 = (a[0] - b[0], a[1] - b[1]); v2 = (q[0] - b[0], q[1] - b[1])
    mu = degrees(acos((v1[0] * v2[0] + v1[1] * v2[1]) / hypot(*v1) / hypot(*v2)))
    f.text(ox + 80, 226, f"{note}: angle at B is {mu:.0f}°", "dim")
    f.text(b[0], b[1] - 14, "B", "dim")
f.save("linkages/transmission")

# Slider-crank frames.
for i, deg in enumerate([0, 60, 120, 180], 1):
    f = Fig(640, 250)
    s, ox, oy = 3.4, 140, 132
    ax, ay = 30 * cos(radians(deg)), 30 * sin(radians(deg))
    x = ax + sqrt(90**2 - ay**2)
    f.line(ox + 40 * s, oy + 18, ox + 134 * s, oy + 18, "axis")
    f.circle(ox, oy, 30 * s, "axis")
    f.line(ox, oy, ox + ax * s, oy - ay * s, "accent")
    f.line(ox + ax * s, oy - ay * s, ox + x * s, oy, "line")
    f.rect(round(ox + x * s - 18, 1), oy - 17, 36, 34, "soft", 3)
    for p in [(ox, oy), (ox + ax * s, oy - ay * s), (ox + x * s, oy)]:
        f.circle(*p, 5)
    f.text(430, 24, f"crank {deg}°, slider {x:.0f} mm from the pivot", "dim")
    f.save(f"linkages/slider-{i}")


def pos(deg):
    t = radians(deg)
    return 30 * cos(t) + sqrt(90**2 - (30 * sin(t))**2)


p = Plot((0, 180), (0, 0.8), "crank angle in degrees", "motor torque, N·m", w=640, h=300, xticks=6)
p.series([(d, 20 * abs(pos(d + .01) - pos(d - .01)) / (0.02 * pi / 180) / 1000) for d in range(0, 181)])
p.label(70, 0.72, "torque to hold back 20 N at the slider")
p.save("linkages/torque")

# The three kinds.
f = Fig(640, 230)
for x, bars, title, note, deg in [(50, (30, 100, 70, 90), "crank-rocker", "shortest is the crank", 60),
                                  (290, (90, 70, 80, 30), "double-crank", "shortest is the ground", 60),
                                  (470, (60, 70, 60, 100), "non-Grashof", "no bar goes round", 40)]:
    draw(f, bars, deg, x, 140, 1.0)
    f.text(x + 45, 194, title); f.text(x + 45, 212, note, "dim")
f.save("linkages/kinds")
