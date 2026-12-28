import sys
from math import pi
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

G = 9.81
NEED = 0.2 * G / (2 * 0.6)  # least squeeze per jaw, box held still, friction 0.6


def jaws(f, x, y, gap=80, h=90, cls="box"):
    for side in (-1, 1):
        left = x + side * gap / 2 - (14 if side < 0 else 0)
        f.rect(left, y, 14, h, cls, 3)
    f.line(x - gap / 2 - 14, y, x + gap / 2 + 14, y, "line")


# The forces on the box between two pads.
f = Fig(640, 270)
jaws(f, 320, 40, gap=120, h=150)
f.rect(260, 110, 120, 70, "soft", 4)
f.arrow(150, 145, 258, 145, "accent"); f.arrow(490, 145, 382, 145, "accent")
f.text(150, 136, "squeeze N", "t-accent", "start"); f.text(490, 136, "squeeze N", "t-accent", "end")
f.arrow(272, 150, 272, 100, "second"); f.arrow(368, 150, 368, 100, "second")
f.text(320, 92, "friction", "t-second")
f.arrow(320, 155, 320, 230, "line"); f.text(330, 228, "weight m g", "", "start")
f.save("grippers/forces")

# Walk: more squeeze.
for i, (n, words) in enumerate([(0.0, "no squeeze: nothing holds the box"), (1.0, "friction 1.2 N is less than weight 1.96 N"),
                                (NEED, "friction equals the weight: only just"), (3.3, "twice the least: room for a bump")], 1):
    f = Fig(640, 270)
    drop = 36 if 2 * 0.6 * n < 0.2 * G - 1e-9 else 0
    jaws(f, 320, 40, gap=120, h=150)
    f.rect(260, 80 + drop, 120, 70, "soft", 4)
    if n:
        for x0, x1 in ((246 - 30 * n, 258), (394 + 30 * n, 382)):
            f.arrow(x0, 115 + drop, x1, 115 + drop, "accent")
    f.text(130, 50, f"N = {n:.2f} N", "t-accent")
    f.text(520, 50, f"2 μ N = {2 * 0.6 * n:.2f} N", "")
    if drop:
        f.arrow(320, 190, 320, 232, "second")
        f.text(334, 222, "slides down", "t-second", "start")
    f.text(320, 260, words, "dim")
    f.save(f"grippers/squeeze-{i}")

# Squeeze needed against friction.
p = Plot((0.2, 1.0), (0, 10), "friction coefficient μ", "least squeeze per jaw (N)", xticks=4, yticks=5)
for a, cls in [(0, "accent"), (10, "second")]:
    p.series([(m / 100, 0.2 * (G + a) / (2 * m / 100)) for m in range(20, 101)], cls)
p.label(0.4, 1.4, "held still")
p.label(0.6, 4.2, "speeding up at 10 m/s²", "t-second")
p.save("grippers/need")

# Walk: suction.
for i, words in enumerate(["the soft rim touches and seals", "a pump takes air out of the cup", "outside air now presses harder than inside", "the box is carried until the air is let back in"], 1):
    f = Fig(640, 270)
    up = 40 if i >= 4 else 0
    f.line(320, 20, 320, 90 - up, "line")
    f.path([(296, 90 - up), (344, 90 - up), (360, 118 - up), (280, 118 - up), (296, 90 - up)], "line")
    f.rect(230, 119 - up, 180, 70, "soft", 4)
    f.line(40, 190, 600, 190, "axis")
    if i == 2:
        f.arrow(330, 74, 420, 40, "accent"); f.text(428, 40, "air out", "t-accent", "start")
    if i >= 3:
        for x in (245, 395):
            f.arrow(x, 236 - up, x, 192 - up, "second")
        f.arrow(245, 100 - up, 245, 116 - up, "second")
        f.text(120, 72, "pressure inside is lower", "t-second")
    f.text(320, 260, words, "dim")
    f.save(f"grippers/suction-{i}")

# Walk: a soft finger wraps a round object.
for i, words in enumerate(["the pad arrives: one small patch touches", "the pad gives way and the patch grows", "the finger curls round: the object rests against it"], 1):
    f = Fig(640, 240)
    f.circle(320, 120, 54, "soft")
    for s in (-1, 1):
        def P(dx, y, s=s):
            return (320 + s * dx, y)
        if i == 1:
            pts = [P(62, 40), P(54, 120), P(62, 200)]
        elif i == 2:
            pts = [P(66, 40), P(56, 90), P(52, 120), P(56, 150), P(66, 200)]
        else:
            pts = [P(20, 56), P(44, 72), P(56, 100), P(57, 120), P(56, 140), P(44, 168), P(20, 184)]
        f.path(pts, "accent")
    f.text(320, 228, words, "dim")
    f.save(f"grippers/soft-{i}")

# Three families.
f = Fig(640, 220)
for x, title, note in [(16, "jaws", "squeeze"), (224, "suction", "pressure difference"), (432, "soft fingers", "wrap round")]:
    f.rect(x, 14, 192, 190, "box")
    f.text(x + 96, 178, title); f.text(x + 96, 196, note, "dim")
jaws(f, 112, 40, gap=56, h=80)
f.rect(84, 86, 56, 34, "soft", 3)
f.line(320, 34, 320, 76, "line"); f.path([(302, 76), (338, 76), (348, 96), (292, 96), (302, 76)], "line"); f.rect(276, 97, 88, 34, "soft", 3)
f.circle(528, 96, 30, "soft")
f.path([(490, 44), (496, 92), (506, 120), (522, 134)], "accent"); f.path([(566, 44), (560, 92), (550, 120), (534, 134)], "accent")
f.line(490, 44, 566, 44, "line")
f.save("grippers/families")

# A pivoting finger turns torque into force.
f = Fig(640, 210)
f.circle(150, 60, 14); f.line(150, 60, 420, 60, "accent")
f.arrow(420, 62, 420, 130, "second"); f.text(434, 112, "force at pad F", "t-second", "start")
f.rect(370, 132, 100, 40, "soft", 4)
f.line(150, 90, 420, 90, "line dash"); f.text(285, 108, "length r = 5 cm", "dim")
f.path([(126, 50), (132, 40), (146, 34), (162, 37), (174, 48)], "line"); f.text(150, 22, "torque τ = 0.2 N·m", "")
f.text(320, 200, f"F = τ / r = {0.2 / 0.05:.0f} N", "dim")
f.save("grippers/pivot")
