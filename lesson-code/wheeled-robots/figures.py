import sys
from math import cos, degrees, pi, radians, sin
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vectors"))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from _view import View

W = 0.16


def arc(x, y, h, left, right, t):
    v, w = (right + left) / 2, (right - left) / W
    if abs(w) < 1e-9:
        return x + v * t * cos(h), y + v * t * sin(h), h
    n = h + w * t
    return x + v / w * (sin(n) - sin(h)), y - v / w * (cos(n) - cos(h)), n


def path(x, y, h, left, right, t, n=40):
    return [arc(x, y, h, left, right, t * i / n)[:2] for i in range(n + 1)]


def robot(f, x, y, h, cls="soft"):
    """A round body seen from above, with two wheels and a mark for the front."""
    f.circle(*f.P((x, y)), 0.065 * f.s, cls)
    for side in (1, -1):
        cx, cy = x - side * W / 2 * sin(h), y + side * W / 2 * cos(h)
        f.seg((cx - 0.03 * cos(h), cy - 0.03 * sin(h)), (cx + 0.03 * cos(h), cy + 0.03 * sin(h)), "accent" if side == 1 else "second")
    f.vec((x, y), (x + 0.075 * cos(h), y + 0.075 * sin(h)))


# Walk 1: the centre of the turn.
for i, (left, right, words) in enumerate(((0.15, 0.25, "radius 0.32 m"), (0.0, 0.2, "radius 0.08 m"), (-0.1, 0.1, "radius 0")), 1):
    f = View(230, 280, 700, 640, 360)
    R = W / 2 * (right + left) / (right - left)
    robot(f, 0, 0, 0)
    f.dot((0, R), 5, "fill-accent")
    if R > 0:
        f.seg((0, -W / 2), (0, R), "line dash")
        f.path([f.P(p) for p in path(0, 0, 0, left, right, (pi / 2) / ((right - left) / W))], "line dash")
    f.notes(472, [(f"left {left:.2f} m/s", ""), (f"right {right:.2f} m/s", ""), (words, "t-accent"), ("dot: turning centre", "dim")])
    f.save(f"wheeled-robots/centre-{i}")

# Figure: the two wheels sweep circles about one centre.
f = View(190, 320, 520, 640, 380)
left, right = 0.12, 0.2
R = W / 2 * (right + left) / (right - left)
t = radians(70) / ((right - left) / W)
for off, cls in ((W / 2, "accent"), (-W / 2, "second")):
    f.arc((0, R), R - off, -90, -20, cls)
f.arc((0, R), R, -90, -20, "line dash")
robot(f, 0, 0, 0)
x, y, h = arc(0, 0, 0, left, right, t)
robot(f, x, y, h, "box")
f.dot((0, R), 5, "fill-accent").at((0, R), "turning centre", 12, 4, "", "start")
f.notes(420, [("left wheel: short arc", "t-accent"), ("right wheel: long arc", "t-second"), ("middle (dashed): radius R", "")], 200)
f.save("wheeled-robots/arcs")

# Walk 2: straight steps against the true arc.
left, right = 0.16, 0.24
t = (pi / 2) / ((right - left) / W)
for i, n in enumerate((1, 4, 16), 1):
    f = View(60, 320, 560, 640, 340)
    f.path([f.P(p) for p in path(0, 0, 0, left, right, t)], "line dash")
    x = y = h = 0.0
    pts = [(0.0, 0.0)]
    for _ in range(n):
        x += (left + right) / 2 * t / n * cos(h)
        y += (left + right) / 2 * t / n * sin(h)
        h += (right - left) / W * t / n
        pts.append((x, y))
    f.path([f.P(p) for p in pts], "accent")
    f.dot((0.4, 0.4), 5).dot(pts[-1], 5, "fill-accent")
    miss = 100 * ((x - 0.4) ** 2 + (y - 0.4) ** 2) ** 0.5
    f.notes(440, [(f"{n} straight step{'s' if n > 1 else ''}", "t-accent"), ("dashed: true arc", ""), (f"miss {miss:.1f} cm", "")])
    f.save(f"wheeled-robots/steps-{i}")

# Figure: a wheel 1 per cent too big.
from svg import Plot
p = Plot((0, 5), (0, 80), "distance driven (m)", "cm sideways", xticks=5, yticks=4)
pts = []
for i in range(0, 101):
    m = 5 * i / 100
    pts.append((m, 100 * arc(0, 0, 0, 0.2, 0.202, m / 0.201)[1]))
p.series(pts, "accent")
p.label(1.0, 50, "right wheel 1 % too big", "t-accent")
p.save("wheeled-robots/drift")

# Walk 3: sideways in three moves.
moves = [(-0.1, 0.1, (pi / 2) / (0.2 / W)), (0.2, 0.2, 1.0), (0.1, -0.1, (pi / 2) / (0.2 / W))]
words = ["1: spin left 90 degrees", "2: drive forward 20 cm", "3: spin right 90 degrees"]
for i in range(1, 4):
    f = View(200, 300, 900, 640, 380)
    x = y = h = 0.0
    robot(f, 0, 0, 0, "box")
    for left, right, t in moves[:i]:
        before = (x, y)
        x, y, h = arc(x, y, h, left, right, t)
        f.seg(before, (x, y), "line dash")
    robot(f, x, y, h)
    f.notes(380, [(words[i - 1], ""), (f"at ({x + 0.0:.2f}, {y:.2f}) m", "t-accent")], 150)
    f.save(f"wheeled-robots/sideways-{i}")

# Figure: three wheels that can roll sideways.
f = View(320, 160, 1000, 640, 320)
f.circle(*f.P((0, 0)), 90, "soft")
for a in (90, 210, 330):
    c = (0.11 * cos(radians(a)), 0.11 * sin(radians(a)))
    d = (-0.04 * sin(radians(a)), 0.04 * cos(radians(a)))
    f.seg((c[0] - d[0], c[1] - d[1]), (c[0] + d[0], c[1] + d[1]), "accent")
    for k in (-0.6, 0, 0.6):
        m = (c[0] + k * d[0], c[1] + k * d[1])
        f.seg((m[0] - 0.012 * d[0] / 0.04, m[1] - 0.012 * d[1] / 0.04), (m[0] + 0.012 * d[0] / 0.04, m[1] + 0.012 * d[1] / 0.04), "line")
        n = (cos(radians(a)) * 0.01, sin(radians(a)) * 0.01)
        f.circle(*f.P(m), 6, "box")
f.text(16, 30, "small rollers round each wheel", "", "start")
f.text(16, 52, "let it slide along its axle", "t-accent", "start")
f.save("wheeled-robots/omni")
