import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig

S = "mechanical-assembly"


def screw(f, cx, top, washer=False, length=110):
    """A screw seen from the side, going down through two parts."""
    f.rect(cx - 24, top - 22, 48, 22, "box", 4)
    if washer:
        f.rect(cx - 36, top, 72, 8, "box", 2)
    f.rect(cx - 10, top + (8 if washer else 0), 20, length, "box", 2)
    for y in range(int(top + 70), int(top + length), 10):
        f.line(cx - 10, y, cx + 10, y + 5)


def parts(f, x=170, w=300):
    f.rect(x, 80, w, 45, "soft", 3)
    f.rect(x, 125, w, 60, "soft", 3)


# walk: how a clamped joint holds
for i, (words, washer) in enumerate([
    ("the screw is only touching: nothing is clamped", False),
    ("turning stretches the screw, which squeezes the parts together", False),
    ("friction between the squeezed faces stops them sliding", False),
    ("too tight: the head sinks into the plastic", False),
    ("a washer spreads the same force over more plastic", True),
], 1):
    f = Fig(640, 230)
    parts(f)
    screw(f, 320, 80 + (10 if i == 4 else 0), washer)
    if i >= 2:
        for x in (262, 378):
            f.arrow(x, 50, x, 76, "accent")
            f.arrow(x, 214, x, 189, "accent")
    if i == 3:
        f.arrow(150, 100, 60, 100, "second"); f.arrow(490, 150, 580, 150, "second")
        f.text(95, 90, "pull", "t-second"); f.text(545, 140, "pull", "t-second")
    f.text(320, 20, words)
    f.save(f"{S}/clamp-{i}")

# figure: names on a screw
f = Fig(640, 190)
f.rect(120, 60, 40, 70, "box", 4)
f.rect(160, 80, 300, 30, "box", 2)
for x in range(300, 456, 16):
    f.line(x, 80, x + 8, 110)
for x1, x2, y, label in [(160, 460, 150, "length, measured under the head"), (300, 316, 56, "pitch: one turn advances this far")]:
    f.line(x1, y, x2, y, "accent"); f.line(x1, y - 7, x1, y + 7, "accent"); f.line(x2, y - 7, x2, y + 7, "accent")
    f.text((x1 + x2) / 2, y + (22 if y > 100 else -14), label, "t-accent")
f.text(140, 46, "head", "dim")
f.line(480, 80, 480, 110, "second"); f.text(490, 100, "M3: 3 mm across", "t-second", "start")
f.save(f"{S}/screw")

# figure: a ball bearing
f = Fig(640, 270)
f.circle(190, 135, 110, "soft"); f.circle(190, 135, 84, "box")
f.circle(190, 135, 52, "soft"); f.circle(190, 135, 30, "box")
for k in range(9):
    a = k * 2 * math.pi / 9
    f.circle(190 + 68 * math.cos(a), 135 + 68 * math.sin(a), 15)
for y, ty, x, label in [(40, 40, 232, "outer ring"), (135, 110, 258, "balls"), (175, 190, 225, "inner ring")]:
    f.line(x, y if label != "balls" else 135, 340, ty, "line dash")
    f.text(350, ty + 4, label, "", "start")
f.arrow(470, 135, 470, 215, "accent"); f.text(470, 236, "radial load", "t-accent")
f.arrow(500, 80, 590, 80, "second"); f.text(545, 66, "axial load", "t-second")
f.text(545, 100, "(along the shaft)", "dim")
f.save(f"{S}/bearing")

# walk: one bearing support against two
W = 0.2 * 9.81
for i, (words, s) in enumerate([
    ("bearings close together, load far out", 8),
    ("the same load, bearings further apart", 40),
    ("a second support on the other side of the load", 0),
], 1):
    f = Fig(640, 230)
    f.line(80, 100, 520, 100, "line")
    k = 4  # pixels per mm
    if s:
        a, b = 100, 100 + s * k
        load = b + 60 * k
        far, near = W * 60 / s, W + W * 60 / s
        for x, val, name, up, tx, anchor in [(a, far, "far", False, a - 12, "end"), (b, near, "near", True, b + 12, "start")]:
            f.circle(x, 100, 9, "soft")
            if up:
                f.arrow(x, 170, x, 114, "accent")
                f.text(tx, 165, f"{name} {val:.1f} N", "t-accent", anchor)
            else:
                f.arrow(x, 34, x, 86, "accent")
                f.text(tx, 46, f"{name} {val:.1f} N", "t-accent", anchor)
        f.text(320, 200, f"{s} mm apart, load 60 mm beyond the near one", "dim")
    else:
        load = 300
        for x in (100, 500):
            f.circle(x, 100, 9, "soft")
            f.arrow(x, 170, x, 114, "accent")
            f.text(x, 188, f"{W / 2:.1f} N", "t-accent")
        f.text(300, 210, "one support at each end, load in the middle", "dim")
    f.arrow(load, 104, load, 148, "second")
    f.text(load, 166, f"load {W:.1f} N", "t-second")
    f.text(320, 20, words)
    f.save(f"{S}/support-{i}")

# walk: heat-set insert
for i, (words, y, iron) in enumerate([
    ("glasses on, fume drawn away, iron in its stand", 50, False),
    ("sit the insert on the hole, narrow end down", 66, False),
    ("rest the hot tip inside it: let heat, not force, move it", 74, True),
    ("stop flush, hold it square while the plastic sets", 100, True),
    ("cool fully before a screw goes in", 100, False),
], 1):
    f = Fig(640, 240)
    f.rect(170, 100, 110, 90, "soft", 3); f.rect(360, 100, 110, 90, "soft", 3)
    f.rect(280, 180, 80, 10, "soft", 0)
    f.rect(284, y, 72, 50, "box", 4)
    for dy in range(8, 50, 10):
        f.line(284, y + dy, 356, y + dy)
    if iron:
        f.rect(302, y - 44, 36, 52, "box", 2)
        f.text(350, y - 26, "hot tip", "t-second", "start")
    f.text(320, 225, words)
    f.save(f"{S}/insert-{i}")

# figure: ways to stop a screw loosening
f = Fig(640, 190)
for k, (title, note) in enumerate([("thread locker", "liquid sets in the thread"), ("nylon-insert nut", "a collar grips the thread"), ("spring washer", "little help on its own")]):
    x = 20 + k * 205
    f.rect(x, 20, 190, 150, "box")
    f.text(x + 95, 44, title)
    f.rect(x + 85, 62, 20, 62, "box", 2)
    if k == 0:
        f.rect(x + 82, 90, 26, 26, "soft", 2)
    elif k == 1:
        f.rect(x + 64, 92, 62, 26, "box", 3); f.rect(x + 74, 84, 42, 10, "soft", 2)
    else:
        f.path([(x + 66, 104), (x + 124, 96), (x + 124, 106), (x + 66, 114), (x + 66, 104)], "second")
    f.text(x + 95, 152, note, "dim")
f.save(f"{S}/locking")

# walk: order of assembly
names = ["inserts", "centre servo", "servo in bracket", "horn", "link", "cable ties"]
for i in range(1, 7):
    f = Fig(640, 150)
    for k, name in enumerate(names):
        x, y = 20 + (k % 3) * 205, 20 + (k // 3) * 62
        f.box(x, y, 190, 44, f"{k + 1}. {name}" if k < i else f"{k + 1}.", "", "soft" if k == i - 1 else "box")
    f.save(f"{S}/order-{i}")
