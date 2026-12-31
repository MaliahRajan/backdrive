import sys
from importlib import import_module
from math import cos, degrees, sin
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
from svg import Fig, chain

w = import_module("01_waypoints")
L1, L2, HANG, joints = w.L1, w.L2, w.HANG, w.joints


def X(x): return 180 + x * 1000
def Y(y): return 250 - y * 1000


def table(f):
    f.line(60, Y(0), 600, Y(0), "line")
    f.circle(X(0), Y(0), 6, "fill-ink")


def arm(f, x, y, cls="accent", gap=30):
    t1, t2 = joints(x, y)
    ex, ey = L1 * cos(t1), L1 * sin(t1)
    f.path([(X(0), Y(0)), (X(ex), Y(ey)), (X(x), Y(y + HANG))], cls)
    f.circle(X(ex), Y(ey), 4)
    f.circle(X(x), Y(y + HANG), 4)
    f.line(X(x), Y(y + HANG), X(x), Y(y + 0.035), "line")
    f.line(X(x) - gap, Y(y + 0.035), X(x) + gap, Y(y + 0.035), "line")
    for s in (-1, 1):
        f.line(X(x) + s * gap, Y(y + 0.035), X(x) + s * gap, Y(y - 0.012), "line")


def box(f, x, y):
    f.rect(X(x - 0.02), Y(y + 0.02), 40, 40, "soft", 3)


stops = [(0.22, 0.10, 30, (0.22, 0.02), "approach: above the box, jaws open"), (0.22, 0.02, 30, (0.22, 0.02), "descend straight down"),
         (0.22, 0.02, 20, (0.22, 0.02), "close, then check the width"), (0.22, 0.10, 20, (0.22, 0.10), "lift, then check again"),
         (0.12, 0.10, 20, (0.12, 0.10), "carry across"), (0.12, 0.06, 30, (0.12, 0.02), "lower, open, then go straight up")]
for i, (x, y, gap, (bx, by), words) in enumerate(stops, 1):
    f = Fig(640, 300)
    table(f)
    box(f, bx, by)
    arm(f, x, y, gap=gap)
    f.text(320, 290, words, "dim")
    f.save(f"pick-place/stops-{i}")

# Joint interpolation against a straight line.
f = Fig(640, 300)
a, b = joints(0.22, 0.10), joints(0.22, 0.02)
pts = []
for i in range(21):
    s = i / 20
    x, y = w.grasp_point(a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1]))
    pts.append((320 + (x - 0.22) * 10000, 30 + (0.10 - y) * 2500))
f.line(320, 30, 320, 230, "line dash")
f.path(pts, "accent")
f.text(300, 24, "start", "dim", "end"); f.text(300, 234, "end", "dim", "end")
f.text(385, 134, f"{max(p[0] - 320 for p in pts) / 10:.1f} mm sideways", "t-accent", "start")
f.text(300, 134, "straight line", "dim", "end")
f.text(320, 275, "path of the grasp point, sideways scale stretched four times", "dim")
f.save("pick-place/curve")

# Clearance beside the box.
f = Fig(640, 250)
f.line(60, 210, 600, 210, "line")
f.rect(240, 130, 160, 80, "soft", 2); f.text(320, 175, "box, 40 mm")
f.rect(472, 130, 90, 80, "box", 2); f.text(517, 175, "neighbour")
for x in (180, 440):
    f.rect(x - (0 if x > 300 else 0), 60, 20, 90, "box", 3)
f.line(180, 50, 460, 50, "line")
f.arrow(202, 100, 238, 100, "accent", 6); f.arrow(238, 100, 202, 100, "accent", 6)
f.text(220, 90, "10 mm", "t-accent")
f.arrow(402, 195, 470, 195, "second", 6); f.arrow(470, 195, 402, 195, "second", 6)
f.text(436, 232, "18 mm", "t-second")
f.text(320, 24, "60 mm between the open fingers, each 5 mm thick", "dim")
f.save("pick-place/clearance")

# Walk: what the jaw width says after closing.
for i, (gap, has, words) in enumerate([(121, False, "open before closing: 60 mm"), (81, True, "stops at 40 mm: something of the right size"),
                                       (2, False, "closes to 0 mm: nothing there"), (105, True, "stops at 52 mm: not the thing expected")], 1):
    f = Fig(640, 230)
    if has:
        f.rect(320 - (gap - 1) / 2, 90, gap - 1, 80, "soft", 2)
    for s in (-1, 1):
        f.rect(320 + s * gap / 2 - (12 if s < 0 else 0), 70, 12, 120, "box", 3)
    f.line(320 - gap / 2 - 12, 70, 320 + gap / 2 + 12, 70, "line")
    f.text(320, 30, words, "")
    f.text(320, 218, "width read from the gripper", "dim")
    f.save(f"pick-place/width-{i}")

# Walk: the state machine.
names = [("APPROACH", "above"), ("DESCEND", "down"), ("CLOSE", "check"), ("LIFT", "check"), ("PLACE", "open"), ("DONE", "retreat")]
for i, words in enumerate(["each state does one move", "closing is followed by a check of the width", "lifting is followed by a second check", "any failed check goes to FAULT"], 1):
    f = Fig(640, 170)
    chain(f, 20, names, {1: (0, 1), 2: (2,), 3: (3,), 4: ()}[i])
    if i == 4:
        f.box(260, 112, 120, 40, "FAULT", "", "soft")
        for x in (272, 372):
            f.arrow(x, 78, x, 110, "second", 6)
    f.text(320, 166, words, "dim")
    f.save(f"pick-place/states-{i}")

# Speed against the squeeze needed.
from svg import Plot
p = Plot((0, 10), (0, 4), "acceleration of the move (m/s²)", "least squeeze per jaw (N)", yticks=4)
p.series([(a, 0.2 * (9.81 + a) / 1.2) for a in range(11)])
p.hline(2.0)
p.label(0.3, 2.15, "squeeze set to 2 N", "dim")
p.label(5.5, 2.3, "needed")
p.save("pick-place/speed")

# Walk: setting down.
for i, (bottom, gap, words) in enumerate([(60, 81, "lowering: the box is still above the surface"), (0, 81, "the force rises: the box has touched"),
                                          (0, 105, "open, then lift straight up"), (50, 105, "opening too early: the box drops")], 1):
    f = Fig(640, 240)
    f.line(120, 190, 520, 190, "line")
    drop = 0 if i == 4 else bottom
    y = 190 - bottom - 80
    f.rect(280, y, 80, 80, "soft", 2)
    jy = 14 if i == 3 else 190 - bottom - 100
    for s in (-1, 1):
        f.rect(320 + s * gap / 2 - (12 if s < 0 else 0), jy, 12, 90, "box", 3)
    f.line(320 - gap / 2 - 12, jy, 320 + gap / 2 + 12, jy, "line")
    if i == 2:
        f.arrow(440, 140, 440, 188, "accent"); f.text(452, 165, "contact", "t-accent", "start")
    if i == 4:
        f.arrow(440, 130, 440, 188, "second"); f.text(452, 160, "falls", "t-second", "start")
    f.text(320, 225, words, "dim")
    f.save(f"pick-place/down-{i}")
