import math
import sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig
from flat import MAP, grow


def draw(f, grid, size, ox, oy):
    for r, line in enumerate(grid):
        for c, mark in enumerate(line):
            if mark == "#":
                f.rect(ox + c * size, oy + r * size, size, size, "fill-ink", 0)
            elif mark == "+":
                f.rect(ox + c * size + 1, oy + r * size + 1, size - 2, size - 2, "soft", 0)


# 1. Shrink the robot, grow the obstacle.
for i, (robot, extra, words) in enumerate([
    (30, 0, "a round robot near a block"),
    (30, 30, "grow the block by the robot's radius"),
    (4, 30, "now shrink the robot to its centre point"),
    (4, 30, "the point may go anywhere outside the grown shape"),
], 1):
    f = Fig(640, 260)
    if extra:
        f.rect(250 - extra, 70 - extra, 120 + 2 * extra, 90 + 2 * extra, "soft", extra)
    f.rect(250, 70, 120, 90, "fill-ink", 0)
    cx = 190
    if i == 4:
        f.path([(cx, 115), (cx, 215), (450, 215), (450, 115)], "accent")
        f.circle(450, 115, 4, "fill-accent")
    if robot > 4:
        f.circle(cx, 115, robot, "box")
        f.circle(cx, 115, 3, "fill-accent")
    else:
        f.circle(cx, 115, 5, "fill-accent")
    f.text(320, 252, words, "dim")
    f.save(f"configuration-space/shrink-{i}")

# 2. Distance from a square's centre to a solid square.
f = Fig(640, 250)
s = 60
f.rect(200, 30, s, s, "fill-ink", 0)
for c, r, cls in ((1, 0, "soft"), (1, 1, "box"), (0, 1, "soft")):
    f.rect(200 + c * s, 30 + r * s, s, s, cls, 0)
f.circle(290, 60, 4, "fill-accent"); f.line(260, 60, 290, 60, "accent")
f.circle(290, 120, 4, "fill-accent"); f.line(260, 90, 290, 120, "accent")
f.text(345, 64, "beside it: 10 cm away", "", "start")
f.text(345, 124, "corner to corner: 14.1 cm away", "", "start")
f.text(230, 22, "solid", "dim")
f.text(320, 200, "squares are 20 cm wide; the distance runs from a centre to the nearest solid point", "dim")
f.text(320, 222, "so a robot of radius 12 cm is blocked beside the solid square but not at its corner", "dim")
f.save("configuration-space/distance")

# 3. The flat grown by three radii.
for i, radius in enumerate((0, 15, 30), 1):
    f = Fig(640, 360)
    draw(f, grow(radius), 20, 80, 8)
    f.text(320, 350, f"grown by {radius} cm", "dim")
    f.save(f"configuration-space/grow-{i}")

# 4. An arm: a pose on the left is one dot on the right.
L1, L2, PX, PY, PR = 20, 15, 15, 15, 5


def hits(a, b):
    a, ab = math.radians(a), math.radians(a + b)
    ex, ey = L1 * math.cos(a), L1 * math.sin(a)
    for x0, y0, ang, n in ((0, 0, a, L1), (ex, ey, ab, L2)):
        for k in range(2 * n + 1):
            if math.hypot(x0 + 0.5 * k * math.cos(ang) - PX, y0 + 0.5 * k * math.sin(ang) - PY) <= PR:
                return True
    return False


def cmap(f):
    ox, oy, s = 370, 20, 240 / 360
    f.rect(ox, oy, 240, 240, "box", 0)
    for t1 in range(-180, 180, 5):
        for t2 in range(-180, 180, 5):
            if hits(t1 + 2.5, t2 + 2.5):
                f.rect(round(ox + (t1 + 180) * s, 2), round(oy + (180 - t2 - 5) * s, 2), 3.4, 3.4, "fill-ink", 0)
    f.text(ox, oy + 258, "-180", "dim"); f.text(ox + 240, oy + 258, "180", "dim"); f.text(ox + 120, oy + 258, "theta1", "dim")
    f.text(ox - 8, oy + 8, "180", "dim", "end"); f.text(ox - 8, oy + 240, "-180", "dim", "end"); f.text(ox - 8, oy + 124, "theta2", "dim", "end")
    return lambda t1, t2: (ox + (t1 + 180) * s, oy + (180 - t2) * s)


for i, (t1, t2, words) in enumerate([(0, 0, "pose (0, 0): clear"), (45, 0, "pose (45, 0): through the post"), (110, -60, "pose (110, -60): clear"), (-20, 60, "pose (-20, 60): clear")], 1):
    f = Fig(640, 310)
    bx, by, k = 130, 180, 3.5
    f.circle(bx + PX * k, by - PY * k, PR * k, "soft")
    a, ab = math.radians(t1), math.radians(t1 + t2)
    ex, ey = bx + L1 * k * math.cos(a), by - L1 * k * math.sin(a)
    f.path([(bx, by), (ex, ey), (ex + L2 * k * math.cos(ab), ey - L2 * k * math.sin(ab))], "accent")
    f.circle(bx, by, 6); f.circle(ex, ey, 5)
    at = cmap(f)
    x, y = at(t1, t2)
    f.circle(x, y, 6, "fill-accent")
    f.text(130, 300, words, "dim")
    f.save(f"configuration-space/arm-{i}")

# 5. A long robot: the grown shape depends on which way it faces.
f = Fig(640, 250)
for ox, w, h, words in ((40, 100, 30, "facing along x"), (390, 30, 100, "facing along y")):
    left, top = ox + 60, 110
    f.rect(left - w / 2, top - h / 2, 80 + w, 50 + h, "soft", 0)
    f.rect(left, top, 80, 50, "fill-ink", 0)
    rx, ry = left - w / 2, top - h / 2
    f.rect(rx - w / 2, ry - h / 2, w, h, "box", 0)
    f.circle(rx, ry, 4, "fill-accent")
    f.text(ox + 100, 240, words, "dim")
f.save("configuration-space/turn")
