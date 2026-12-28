import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

# Screen y points down, so it is subtracted. x and y always share one scale.


def at(cx, cy, r, degrees):
    a = math.radians(degrees)
    return cx + r * math.cos(a), cy - r * math.sin(a)


def arc(cx, cy, r, a0, a1):
    n = max(2, int(abs(a1 - a0) / 3))
    return [at(cx, cy, r, a0 + (a1 - a0) * i / n) for i in range(n + 1)]


one = math.degrees(1)
for n, lengths in enumerate([0, 1, 3, 2 * math.pi], 1):
    f = Fig(640, 260)
    f.path(arc(320, 130, 100, 0, 360), "axis")
    f.line(320, 130, 420, 130, "line")
    if n < 4:
        f.text(370, 148, "radius", "dim")
    k = 0
    while k < lengths - 1e-9:
        end = min(k + 1, lengths)
        f.path(arc(320, 130, 100, k * one, end * one), "second" if k % 2 else "accent")
        f.line(320, 130, *at(320, 130, 100, end * one), "line dash")
        k += 1
    f.text(530, 60, ["0 rad", "1 rad = 57.3°", "3 rad = 171.9°", "2π rad = 360°"][n - 1], "t-accent")
    f.save(f"trigonometry/radian-{n}")

L1, S = 0.20, 1600     # metres, and pixels per metre
th = math.radians(40)
f = Fig(640, 260)
ox, oy = 150, 225
ex, ey = ox + S * L1 * math.cos(th), oy - S * L1 * math.sin(th)
f.line(ox, oy, ex, oy, "line"); f.line(ex, oy, ex, ey, "line"); f.line(ox, oy, ex, ey, "accent")
f.path([(ex - 14, oy), (ex - 14, oy - 14), (ex, oy - 14)], "line")
f.path(arc(ox, oy, 42, 0, 40), "line"); f.text(ox + 62, oy - 14, "40°")
f.text((ox + ex) / 2, oy + 24, f"adjacent {L1 * math.cos(th):.3f} m", "dim")
f.text(ex + 14, (oy + ey) / 2, f"opposite {L1 * math.sin(th):.3f} m", "dim", "start")
f.text((ox + ex) / 2 - 20, (oy + ey) / 2 - 16, f"hypotenuse {L1:.2f} m", "t-accent", "end")
f.save("trigonometry/triangle")

for n, deg in enumerate([40, 140, 220, 320], 1):
    f = Fig(640, 280)
    cx, cy, r = 320, 140, 120
    f.path(arc(cx, cy, r, 0, 360), "axis")
    f.line(cx - 150, cy, cx + 150, cy, "axis"); f.line(cx, cy - 134, cx, cy + 134, "axis")
    ex, ey = at(cx, cy, r, deg)
    f.line(cx, cy, ex, cy, "second"); f.line(ex, cy, ex, ey, "line dash")
    f.line(cx, cy, ex, ey, "accent"); f.circle(ex, ey, 6, "fill-accent")
    f.path(arc(cx, cy, 30, 0, deg), "line")
    f.text(40, 50, f"angle {deg}°", "t-accent", "start")
    f.text(40, 76, f"x = {math.cos(math.radians(deg)):+.2f}", "", "start")
    f.text(40, 98, f"y = {math.sin(math.radians(deg)):+.2f}", "", "start")
    f.text(40, 124, "radius 1", "dim", "start")
    f.save(f"trigonometry/circle-{n}")

p = Plot((0, 360), (-1, 1), "angle (degrees)", "", xticks=4)
p.series([(d, math.cos(math.radians(d))) for d in range(0, 361, 4)], "accent")
p.series([(d, math.sin(math.radians(d))) for d in range(0, 361, 4)], "second")
p.label(140, -0.45, "cos", "t-accent")
p.label(135, 0.88, "sin", "t-second")
p.save("trigonometry/waves")

x, y = -0.16, 0.12
S = 800
for n in range(1, 4):
    f = Fig(640, 250)
    cx, cy = 320, 125
    f.line(cx - 180, cy, cx + 180, cy, "axis"); f.line(cx, cy - 110, cx, cy + 110, "axis")
    px, py = cx + S * x, cy - S * y
    f.circle(px, py, 7, "fill-ink"); f.text(px - 12, py - 10, "(-0.16, 0.12)", "", "end")
    if n > 1:
        a = math.atan(y / x) if n == 2 else math.atan2(y, x)
        length = S * math.hypot(x, y) - (0 if n == 2 else 10)
        f.arrow(cx, cy, cx + length * math.cos(a), cy - length * math.sin(a), "accent")
        f.path(arc(cx, cy, 34, 0, math.degrees(a)), "line")
        name = "atan(y / x)" if n == 2 else "atan2(y, x)"
        f.text(560, 40, name, "dim"); f.text(560, 62, f"{math.degrees(a):.1f}°", "t-accent")
    f.save(f"trigonometry/atan2-{n}")
