import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig

readings = np.array([92, 81, 67, 55, 0, 34, 28, 26])


def row(f, y, values, hot=(), x=120, w=104, cls="box"):
    for k, v in enumerate(values):
        f.box(x + k * w, y, w - 16, 36, v, "", "soft" if k in hot else cls)


a = np.array([100, 90, 80, 70])
for n in range(1, 4):
    f = Fig(640, 190)
    row(f, 20, a, range(4) if n == 1 else ())
    if n >= 2:
        for k in range(4):
            x = 164 + k * 104
            f.arrow(x, 62, x, 112, "accent"); f.text(x + 8, 92, "- 30", "dim", "start")
    if n == 3:
        row(f, 120, a - 30, range(4)); f.text(320, 180, "a new array, same shape (4,)", "dim")
    f.save(f"python-numpy/each-{n}")

for n, (sl, name) in enumerate([(slice(1, 4), "a[1:4]"), (slice(5, None), "a[5:]"), (slice(None, 2), "a[:2]")], 1):
    f = Fig(640, 120)
    row(f, 30, readings, range(8)[sl], x=20, w=76)
    for k in range(8):
        f.text(50 + k * 76, 86, k, "dim")
    f.text(320, 18, name, "t-accent")
    f.save(f"python-numpy/slice-{n}")

f = Fig(640, 190)
mask = readings > 0
f.text(12, 37, "a", "", "start"); row(f, 14, readings, x=50, w=72)
f.text(12, 92, ">0", "", "start")
for k, m in enumerate(mask):
    f.box(50 + k * 72, 70, 56, 36, "True" if m else "False", "", "box" if m else "soft")
f.text(12, 152, "kept", "dim", "start"); row(f, 128, readings[mask], x=50, w=72)
f.save("python-numpy/mask")

table = np.array([[80, 95, 90], [70, 85, 88], [60, 75, 86], [50, 65, 84]])
for n in range(1, 4):
    f = Fig(640, 260)
    for c in range(3):
        f.text(208 + c * 80, 22, f"sensor {c}", "dim")
    for r in range(4):
        f.text(160, 55 + r * 40, f"t{r}", "dim", "end")
        row(f, 32 + r * 40, table[r], x=176, w=80, cls="soft" if n == 1 else "box")
    if n == 1:
        f.text(540, 110, f"min = {table.min()}", "t-accent")
    if n == 2:
        for c, v in enumerate(table.min(axis=0)):
            f.arrow(208 + c * 80, 192, 208 + c * 80, 210, "accent", 5); f.box(176 + c * 80, 214, 64, 34, v, "", "soft")
    if n == 3:
        for r, v in enumerate(table.min(axis=1)):
            y = 50 + r * 40
            f.arrow(420, y, 460, y, "accent", 5); f.box(470, y - 18, 64, 34, v, "", "soft")
    f.save(f"python-numpy/axis-{n}")

f = Fig(640, 160)
for r, vals in enumerate(table[:2]):
    row(f, 24 + r * 44, vals, x=30, w=72)
f.text(268, 76, "-")
row(f, 24, [2, -1, 0], x=292, w=72, cls="soft")
for k, v in enumerate([2, -1, 0]):
    f.rect(292 + k * 72, 68, 56, 36, "line dash"); f.text(320 + k * 72, 90, v, "dim")
f.text(520, 76, "(2, 3) - (3,)", "t-accent", "start")
f.text(137, 134, "table, 2 rows of 3", "dim"); f.text(392, 134, "offsets, reused per row", "dim")
f.save("python-numpy/broadcast")

def robot(f, x, y):
    """A two-wheeled robot seen from the side. x is its front and y the ground."""
    f.rect(x - 70, y - 52, 70, 38, "soft"); f.circle(x - 54, y - 11, 11); f.circle(x - 16, y - 11, 11)
    f.circle(x - 7, y - 40, 5, "fill-accent")


def facing(f, gap, y, wall=560, note=""):
    """The robot `gap` cm short of a wall, drawn at 4 units to the cm."""
    x = wall - gap * 4
    robot(f, x, y)
    f.line(wall, y - 78, wall, y, "line"); f.text(wall + 30, y - 30, "wall", "dim")
    f.line(20, y, 620, y, "axis")
    if gap:
        f.line(x, y - 40, wall, y - 40, "line dash"); f.text((x + wall) / 2, y - 48, f"{gap:g} cm", "t-accent")
    if note:
        f.text(320, y + 24, note, "dim")

f = Fig(640, 190)
facing(f, 26, 100)
for i, v in enumerate([92, 81, 67, 55, 0, 34, 28, 26]):
    f.rect(68 + i * 64, 128, 56, 34, "soft" if v == 0 else "box", 6); f.text(96 + i * 64, 150, v)
f.text(320, 182, "readings in cm, oldest first", "dim")
f.save("python-numpy/sensor")
