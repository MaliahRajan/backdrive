import sys
from math import atan, cos, degrees, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot


def notes(f, x, lines, y=40):
    for i, (s, cls) in enumerate(lines):
        f.text(x, y + i * 24, s, cls, "start")


# Walk 1: friction matches the push until it cannot.
for step, push in enumerate([0, 5, 9.8, 12], start=1):
    fr = push if push <= 9.81 else 0.3 * 19.62
    f = Fig(640, 240)
    f.line(30, 170, 610, 170, "line")
    x = 250 if push <= 9.81 else 300
    f.rect(x, 110, 80, 60, "box", 4)
    f.text(x + 40, 145, "2 kg")
    if push:
        f.arrow(x - 8 - push * 12, 130, x - 8, 130, "accent")
        f.text(x - 8 - push * 6, 118, f"push {push:g} N", "t-accent")
        f.arrow(x + 40, 184, x + 40 - fr * 12, 184, "second")
        f.text(x + 40 - fr * 6, 206, f"friction {fr:.2f} N", "t-second")
    f.text(30, 30, "at rest" if push <= 9.81 else "sliding, and speeding up", "", "start")
    f.save(f"contact-friction/push-{step}")

# Static: friction against push.
p = Plot((0, 15), (0, 12), "push (N)", "friction (N)", xticks=5, yticks=4)
p.series([(0, 0), (9.81, 9.81)])
p.series([(9.81, 5.886), (15, 5.886)], "second")
p.line(p.X(9.81), p.Y(9.81), p.X(9.81), p.Y(5.886), "line dash")
p.label(1.2, 10.6, "at rest: equals the push")
p.label(10.4, 7, "sliding: fixed", "t-second")
p.save("contact-friction/curve")


# Walk 2: a contact force tipping out of the cone.
for step, angle in enumerate([0, 15, 26.6, 40], start=1):
    f = Fig(640, 260)
    ox, oy, R = 200, 210, 150
    half = atan(0.5)
    f.line(40, oy, 360, oy, "line")
    for s in (-1, 1):
        f.line(ox, oy, ox + s * R * sin(half) * 1.15, oy - R * cos(half) * 1.15, "line dash")
    tx, ty = ox + R * sin(radians(angle)), oy - R * cos(radians(angle))
    f.arrow(ox, oy, tx, ty, "accent")
    state = "inside the cone: holds" if angle < degrees(half) - 0.1 else ("on the edge: about to slip" if angle < degrees(half) + 0.1 else "outside: slips")
    f.text(200, 244, "force from floor on foot", "dim")
    notes(f, 390, [("friction coefficient 0.5", "dim"), (f"edge at {degrees(half):.1f} degrees", "dim"), (f"force at {angle:g} degrees", "t-accent"), (state, "")])
    f.save(f"contact-friction/cone-{step}")

# Static: the cone in three dimensions and the box shortcut seen from above.
f = Fig(640, 270)
ox, oy = 150, 220
f.line(ox, oy, ox - 75, 60, "line").line(ox, oy, ox + 75, 60, "line")
ring = [(ox + 75 * cos(radians(t)), 60 + 22 * sin(radians(t))) for t in range(0, 361, 6)]
f.path(ring, "accent")
f.arrow(ox, oy, ox + 22, 80, "second")
f.line(60, oy, 250, oy, "axis")
f.text(150, 250, "the friction cone")
cx, cy, r = 470, 130, 70
f.circle(cx, cy, r, "soft").rect(cx - r, cy - r, 2 * r, 2 * r, "line dash", 0)
f.circle(cx + 56, cy - 56, 6, "fill-ink")
f.text(cx + 72, cy - 70, "slips", "", "start")
f.text(470, 236, "slice seen from above:").text(470, 254, "circle (cone) and square (box test)", "dim")
f.save("contact-friction/cone3d")

# Walk 3: a block on a tilting floor.
for step, a in enumerate([10, 20, 26.6, 35], start=1):
    f = Fig(640, 260)
    t = radians(a)
    bx, by = 60, 220
    ex, ey = bx + 320 * cos(t), by - 320 * sin(t)
    f.line(bx, by, ex, ey, "line").line(bx, by, 380, by, "axis")
    mx, my = bx + 180 * cos(t), by - 180 * sin(t)
    pts = [(mx + u * cos(t) - v * sin(t), my - u * sin(t) - v * cos(t)) for u, v in [(-25, 0), (25, 0), (25, 36), (-25, 36), (-25, 0)]]
    f.path(pts, "line")
    cx, cy = mx - 18 * sin(t), my - 18 * cos(t)
    f.arrow(cx, cy, cx, cy + 70, "second")
    from math import tan
    state = "holds" if a < 26.5 else ("about to slip" if a < 26.7 else "slides")
    notes(f, 420, [(f"slope {a:g} degrees", ""), (f"tan of slope = {tan(t):.2f}", "t-accent"), ("friction coefficient 0.50", "dim"), (state, "")])
    f.save(f"contact-friction/slope-{step}")

# Static: stopping distance on three floors.
f = Fig(640, 210)
for i, (name, mu) in enumerate([("shoes on ice", 0.1), ("wood on wood", 0.5), ("shoes on wood", 0.9)]):
    d = 100 * 0.5**2 / (2 * mu * 9.81)
    y = 30 + i * 52
    f.text(150, y + 18, name, "", "end")
    f.rect(165, y, d * 30, 26, "soft", 3)
    f.text(175 + d * 30, y + 18, f"{d:.1f} cm", "t-accent", "start")
f.text(165, 198, "shortest stop from 0.5 m/s", "dim", "start")
f.save("contact-friction/stop")
