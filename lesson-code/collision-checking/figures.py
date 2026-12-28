import math
import sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig

# 1. Two discs: apart, touching, overlapping.
for i, (gap, words) in enumerate([(240, "240 apart, radii add to 170: no contact"), (170, "170 apart, radii add to 170: touching"), (120, "120 apart, radii add to 170: overlap")], 1):
    f = Fig(640, 270)
    a, b = 200, 200 + gap
    f.circle(a, 120, 100, "soft"); f.circle(b, 120, 70, "box")
    f.line(a, 120, b, 120, "accent")
    f.circle(a, 120, 4, "fill-accent"); f.circle(b, 120, 4, "fill-accent")
    f.text(320, 250, words, "dim")
    f.save(f"collision-checking/discs-{i}")

# 2. One circle or three round a long robot.
f = Fig(640, 240)
for ox, circles, words in ((60, [(100, 25, math.hypot(100, 25))], "one circle"), (380, [(33.3, 25, math.hypot(33.3, 25)), (100, 25, math.hypot(33.3, 25)), (166.7, 25, math.hypot(33.3, 25))], "three circles")):
    for x, y, r in circles:
        f.circle(ox + x, 80 + y, round(r, 1), "soft")
    f.rect(ox, 80, 200, 50, "box", 0)
    f.text(ox + 100, 225, words, "dim")
f.save("collision-checking/wrap")


# 3. Boxes overlap only if they overlap on both axes.
def shadows(f, a, b):
    for box, y in ((a, 232), (b, 244)):
        f.line(box[0], y, box[2], y, "accent" if box is a else "second")
    for box, x in ((a, 40), (b, 52)):
        f.line(x, box[1], x, box[3], "accent" if box is a else "second")
    for box, cls in ((a, "soft"), (b, "box")):
        f.rect(box[0], box[1], box[2] - box[0], box[3] - box[1], cls, 0)


a = (100, 40, 260, 130)
for i, (b, words) in enumerate([((360, 160, 500, 210), "apart on x and on y: no contact"), ((200, 160, 340, 210), "overlap on x but not on y: no contact"),
                                ((200, 100, 340, 180), "overlap on x and on y: contact")], 1):
    f = Fig(640, 290)
    shadows(f, a, b)
    f.text(320, 280, words, "dim")
    f.save(f"collision-checking/boxes-{i}")

# 4. The nearest point of a box to a circle's centre.
f = Fig(640, 260)
box = (260, 110, 420, 200)
f.rect(260, 110, 160, 90, "soft", 0)
for (x, y) in ((200, 60), (340, 50), (490, 160)):
    nx, ny = min(max(x, box[0]), box[2]), min(max(y, box[1]), box[3])
    f.circle(x, y, 40, "box")
    f.line(x, y, nx, ny, "accent")
    f.circle(x, y, 3, "fill-accent"); f.circle(nx, ny, 4, "fill-ink")
f.text(340, 240, "the blue line runs from each centre to the nearest point of the box", "dim")
f.save("collision-checking/nearest")

# 5. Cheap test first.
f = Fig(640, 130)
for i, (x, n, words) in enumerate([(20, "37485", "place and thing pairs"), (240, "2148", "boxes overlap"), (460, "2023", "real touches")]):
    f.box(x, 24, 160, 60, n, words, "soft" if i == 2 else "box")
    if i:
        f.arrow(x - 56, 54, x - 4, 54)
f.text(320, 118, "the exact circle test runs on 2148 pairs instead of 37485", "dim")
f.save("collision-checking/phases")

# 6. A drive past a chair leg: tested poses.
S = 1.5


def scene(f, y, xs, pad=0):
    X = lambda x: 95 + x * S
    Y = lambda v: 40 + v * S
    f.line(X(0), Y(y), X(300), Y(y), "accent")
    for x in xs:
        f.circle(X(x), Y(y), 15 * S, "box")
        if pad:
            f.circle(X(x), Y(y), (15 + pad) * S, "line dash")
    f.circle(X(150), Y(60), 3 * S, "fill-ink")


for i, (step, pad, words) in enumerate([(80, 0, "steps of 80 cm: no tested pose touches the leg"), (10, 0, "steps of 10 cm: a tested pose touches it"),
                                        (80, 40, "steps of 80 cm, padded by 40 cm: reported")], 1):
    f = Fig(640, 280)
    scene(f, 45, list(range(0, 300, step)) + [300], pad)
    f.text(320, 272, words, "dim")
    f.save(f"collision-checking/motion-{i}")

# 7. Why half a step of padding is enough.
f = Fig(640, 250)
f.line(120, 120, 520, 120, "line")
for x in (120, 520):
    f.circle(x, 120, 100, "line dash")
    f.circle(x, 120, 60, "box")
    f.circle(x, 120, 4, "fill-ink")
f.circle(320, 120, 60, "soft"); f.circle(320, 120, 4, "fill-accent")
f.text(120, 205, "tested", "dim"); f.text(520, 205, "tested", "dim"); f.text(320, 205, "halfway between", "dim")
f.text(320, 242, "dashed circles are padded by half the step", "dim")
f.save("collision-checking/pad")
