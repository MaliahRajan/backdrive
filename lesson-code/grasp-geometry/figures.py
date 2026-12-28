import sys
from math import atan, cos, radians, sin, tan
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot


def block(f, taper, cx=320, cy=130, s=3):
    t = tan(radians(taper))
    w = lambda h: (20 - h * t) * s
    f.path([(cx - w(-35), cy + 35 * s), (cx - w(35), cy - 35 * s), (cx + w(35), cy - 35 * s), (cx + w(-35), cy + 35 * s), (cx - w(-35), cy + 35 * s)], "line")


def grasp(f, taper, hl, hr, mu, cx=320, cy=130, s=3, line="accent", cones=True):
    block(f, taper, cx, cy, s)
    t = tan(radians(taper))
    pts = [(cx - (20 - hl * t) * s, cy - hl * s), (cx + (20 - hr * t) * s, cy - hr * s)]
    half = atan(mu)
    if cones:
        for i, (x, y) in enumerate(pts):
            n = -radians(taper) if i == 0 else radians(180 + taper)
            for d in (-half, half):
                f.line(x, y, x + 26 * s * cos(n + d), y - 26 * s * sin(n + d), "line dash")
    f.line(*pts[0], *pts[1], line)
    for x, y in pts:
        f.circle(x, y, 6, "fill-ink")


f = Fig(640, 270)
grasp(f, 0, 0, 0, 0.5)
f.text(150, 136, "finger 1"); f.text(490, 136, "finger 2")
f.text(320, 262, "dashed: the two friction cones", "dim")
f.save("grasp-geometry/cones")

for i, (h, words) in enumerate([(0, "level: the line is 0° from both normals"), (8, "18 mm apart: 24° from the normals, inside 26.6°"),
                                (10, "20 mm apart: exactly on the edge of the cones"), (18, "36 mm apart: outside, so the pads slide")], 1):
    hl, hr = (0, 0) if i == 1 else (-9, 9) if i == 2 else (-10, 10) if i == 3 else (-18, 18)
    f = Fig(640, 270)
    grasp(f, 0, hl, hr, 0.5, line="second" if i >= 3 else "accent")
    f.text(320, 262, words, "dim")
    f.save(f"grasp-geometry/heights-{i}")

f = Fig(640, 270)
grasp(f, 20, 0, 0, 0.3, cx=170, s=3, line="second")
grasp(f, 20, 0, 0, 0.6, cx=470, s=3)
f.text(170, 262, "μ = 0.3: line outside", "dim"); f.text(470, 262, "μ = 0.6: line inside", "dim")
f.save("grasp-geometry/taper")

# Walk: pushes on a held box, seen along the line between the fingers.
for i, (side, words) in enumerate([(0, "weight alone: 2.0 N, well inside 6 N"), (4.5, "with a 4.5 N side push: 4.9 N in all"), (7, "with a 7 N side push: 7.3 N, more than 6 N")], 1):
    f = Fig(640, 280)
    cx, cy, k = 320, 130, 15
    f.rect(cx - 60, cy - 50, 120, 100, "soft", 4)
    f.circle(cx, cy, 6 * k, "line dash")
    end = (cx + side * k, cy + 0.2 * 9.81 * k)
    f.arrow(cx, cy, *end, "second" if i == 3 else "accent")
    f.circle(cx, cy, 3, "fill-ink")
    f.text(320, 20, "dashed circle: what friction can answer at 5 N squeeze", "dim")
    f.text(320, 250, words, "dim"); f.text(320, 270, "the arrow is the total load on the two pads", "dim")
    f.save(f"grasp-geometry/push-{i}")

f = Fig(640, 250)
for cx, title in [(170, "form closure"), (470, "force closure")]:
    f.rect(cx - 55, 60, 110, 110, "soft", 2)
    f.text(cx, 230, title)
for x, y in [(135, 54), (205, 176), (109, 150), (231, 80)]:
    f.circle(x, y, 6, "fill-ink")
for x in (409, 531):
    f.circle(x, 115, 6, "fill-ink")
f.line(415, 115, 525, 115, "accent")
f.text(170, 25, "four points, no friction needed", "dim"); f.text(470, 25, "two points, friction needed", "dim")
f.save("grasp-geometry/closure")

# Walk: grip away from the middle.
for i, (off, angle, words) in enumerate([(0, 0, "pads at the middle: no twist"), (30, 0, "pads 3 cm off: the weight tries to twist"), (30, 28, "too much torque: the box swings")], 1):
    f = Fig(640, 270)
    px, py = 320 - off * 3, 100
    a = radians(angle)
    pts = []
    for dx, dy in [(-120, -40), (120, -40), (120, 40), (-120, 40)]:
        x, y = dx + off * 3, dy
        pts.append((px + x * cos(a) - y * sin(a), py + x * sin(a) + y * cos(a)))
    f.path(pts + [pts[0]], "line")
    mx, my = px + off * 3 * cos(a), py + off * 3 * sin(a)
    f.circle(mx, my, 4, "fill-accent")
    f.arrow(mx, my, mx, my + 70, "second")
    f.circle(px, py, 12, "soft")
    f.text(px, 40, "pad", "dim")
    f.text(320, 262, words, "dim")
    f.save(f"grasp-geometry/swing-{i}")

p = Plot((0, 6), (0, 0.12), "distance of grip from the middle (cm)", "torque (N·m)", xticks=6, yticks=4)
p.series([(d / 10, 0.2 * 9.81 * d / 1000) for d in range(61)])
p.hline(0.05)
p.label(0.3, 0.056, "limit of two pads at 5 N", "dim")
p.label(2.5, 0.075, "weight × distance")
p.save("grasp-geometry/torque")
