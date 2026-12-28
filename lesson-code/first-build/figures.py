import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

S = "first-build"
L1, L2, H = 0.10, 0.08, 0.12


def pose(q1, q2, k, ox, oy):
    a, b = math.radians(q1), math.radians(q1 + q2)
    e = (ox + k * L1 * math.cos(a), oy - k * L1 * math.sin(a))
    t = (e[0] + k * L2 * math.cos(b), e[1] - k * L2 * math.sin(b))
    return (ox, oy), e, t


def table(f, k, ox, oy):
    f.line(40, oy + H * k, 600, oy + H * k)
    f.rect(ox - 18, oy, 36, H * k, "box", 3)


def draw(f, q1, q2, k, ox, oy, cls="accent"):
    o, e, t = pose(q1, q2, k, ox, oy)
    f.path([o, e, t], cls)
    f.circle(*o, 7)
    f.circle(*e, 6)
    f.circle(*t, 4, "fill-ink")


# 1: dimensions
f = Fig(640, 330)
table(f, 1200, 220, 150)
draw(f, 0, 0, 1200, 220, 150)
for x1, x2, label in [(220, 340, "upper link 100 mm"), (340, 436, "forearm 80 mm")]:
    f.line(x1, 120, x2, 120, "line"); f.line(x1, 113, x1, 127); f.line(x2, 113, x2, 127)
f.text(268, 104, "upper link 100 mm", "dim")
f.text(410, 90, "forearm 80 mm", "dim")
f.line(100, 150, 100, 294, "line"); f.line(93, 150, 107, 150); f.line(93, 294, 107, 294)
f.text(90, 226, "120 mm", "dim", "end")
f.text(194, 172, "servo 1", "t-accent", "end")
f.text(340, 184, "servo 2", "t-accent")
f.text(460, 154, "payload", "t-accent", "start")
f.text(520, 312, "table", "dim")
f.save(f"{S}/arm")

# 2: torque against payload
p = Plot((0, 150), (0, 0.4), "payload (g), arm level and straight", "torque, N m", xticks=6, yticks=4)
shoulder = lambda g: 9.81 * (0.015 * 0.05 + 0.018 * 0.1 + 0.01 * 0.14 + g / 1000 * 0.18)
elbow = lambda g: 9.81 * (0.01 * 0.04 + g / 1000 * 0.08)
p.series([(g, shoulder(g)) for g in range(0, 151, 5)], "accent")
p.series([(g, elbow(g)) for g in range(0, 151, 5)], "second")
p.hline(0.52 / 3)
p.label(2, 0.19, "one third of stall", "dim")
p.label(112, 0.29, "shoulder", "t-accent")
p.label(120, 0.085, "elbow", "t-second")
p.save(f"{S}/torque")

# 3: where the tip can go
f = Fig(640, 390)
k, ox, oy = 900, 340, 200
table(f, k, ox, oy)
for q1 in range(-90, 91, 6):
    for q2 in range(-90, 91, 6):
        _, e, t = pose(q1, q2, k, ox, oy)
        low = min((oy - e[1]) / k, (oy - t[1]) / k) + H
        f.circle(t[0], t[1], 1.6, "fill-accent" if low >= 0.01 else "box")
f.text(12, 40, "filled: allowed tip positions", "t-accent", "start")
f.text(12, 60, "open: the arm would meet the table", "dim", "start")
f.save(f"{S}/reach")

# walk: build order
for i, words in enumerate([
    "clamp the base; no servos powered",
    "shoulder servo in the base, already centred",
    "upper link on the shoulder horn",
    "elbow servo, centred, then the forearm",
    "cables tied, then both joints swept by hand with care",
], 1):
    f = Fig(640, 360)
    k, ox, oy = 1100, 250, 190
    table(f, k, ox, oy)
    o, e, t = pose(20, 40, k, ox, oy)
    if i >= 2:
        f.rect(ox - 17, oy - 17, 34, 34, "soft", 4)
    if i >= 3:
        f.path([o, e], "accent")
    if i >= 4:
        f.rect(e[0] - 14, e[1] - 14, 28, 28, "soft", 4)
        f.path([e, t], "accent")
    if i >= 5:
        f.path([(ox - 30, oy + 20), (ox + 30, oy + 34), (e[0] + 10, e[1] + 24)], "second")
    f.text(320, 346, words, "dim")
    f.save(f"{S}/build-{i}")

# figure: the wiring
f = Fig(640, 220)
f.box(10, 30, 110, 50, "computer", "")
f.box(170, 30, 110, 50, "U2D2", "data")
f.box(330, 30, 110, 50, "power hub", "")
f.box(330, 140, 110, 50, "5 V supply", "3 A or more")
f.box(480, 30, 70, 50, "servo 1", "")
f.box(560, 30, 70, 50, "servo 2", "")
f.line(120, 55, 170, 55, "accent"); f.text(145, 100, "USB", "dim")
f.line(280, 55, 330, 55, "accent"); f.text(305, 100, "data", "dim")
f.line(385, 80, 385, 140, "second"); f.text(395, 116, "power", "t-second", "start")
f.line(440, 55, 480, 55, "accent")
f.line(550, 55, 560, 55, "accent")
f.text(520, 116, "one 3-wire chain", "dim")
f.save(f"{S}/wiring")

# walk: stages of bring-up
stages = [("supply", "5 V?"), ("servo A", "ID 1"), ("servo B", "ID 2"), ("chain", "both"), ("horns", "bare"), ("links", "small")]
for i, words in enumerate([
    "measure the supply before anything is plugged into it",
    "one servo, one question",
    "the second servo, alone, given its own ID",
    "only now together",
    "movement with nothing to hit",
    "movement with the arm on, small and slow",
], 1):
    f = Fig(640, 150)
    chain(f, 30, stages, (i - 1,))
    f.text(320, 128, words, "dim")
    f.save(f"{S}/stage-{i}")

# walk: the first path
for i, frac in enumerate([0, 0.33, 0.66, 1], 1):
    f = Fig(640, 370)
    k, ox, oy = 1100, 250, 220
    table(f, k, ox, oy)
    for g in [0, 0.33, 0.66, 1][:i - 1]:
        o, e, t = pose(90 - 70 * g, 30 * g, k, ox, oy)
        f.path([o, e, t], "line dash")
    draw(f, 90 - 70 * frac, 30 * frac, k, ox, oy)
    f.text(480, 60, f"q1 = {90 - 70 * frac:.0f}", "t-accent")
    f.text(480, 82, f"q2 = {30 * frac:.0f}", "t-accent")
    f.save(f"{S}/path-{i}")
