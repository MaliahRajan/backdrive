import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

S = "wiring-harness"


def span(h, a, b, angle):
    t = math.radians(angle)
    return math.hypot(b * math.cos(t) - h * math.sin(t) + a, b * math.sin(t) + h * math.cos(t) - h)


def hinge(f, cx, h, angle):
    """A fixed link to the left and a moving link, with a tie on each, h mm above the axis."""
    t, k, cy = math.radians(angle), 1.5, 125
    X = lambda x: cx + x * k
    Y = lambda y: cy - y * k
    f.line(X(-55), Y(0), X(0), Y(0))
    f.line(X(0), Y(0), X(55 * math.cos(t)), Y(55 * math.sin(t)))
    f.circle(X(0), Y(0), 6)
    B = (40 * math.cos(t) - h * math.sin(t), 40 * math.sin(t) + h * math.cos(t))
    f.line(X(-40), Y(h), X(B[0]), Y(B[1]), "accent" if h == 0 else "second")
    for x, y in [(-40, h), B]:
        f.circle(X(x), Y(y), 4, "fill-ink")


for i, angle in enumerate([-90, 0, 90], 1):
    f = Fig(640, 250)
    for cx, h, name in [(170, 0, "on the axis"), (470, 20, "20 mm above")]:
        hinge(f, cx, h, angle)
        f.text(cx, 22, name)
        f.text(cx, 240, f"ties {span(h, 40, 40, angle):.0f} mm apart", "dim")
    f.text(320, 40, f"joint at {angle} degrees", "t-accent")
    f.save(f"{S}/bend-{i}")

p = Plot((-90, 90), (20, 100), "distance between ties (mm) against joint angle (degrees)", "", xticks=4, yticks=4)
for h, cls in [(-20, "line"), (0, "accent"), (20, "second")]:
    p.series([(x, span(h, 40, 40, x)) for x in range(-90, 91, 5)], cls)
p.label(48, 92, "20 mm below", "")
p.label(-17, 66, "on the axis", "t-accent")
p.label(48, 33, "20 mm above", "t-second")
p.save(f"{S}/span")

# strain in a bent conductor
f = Fig(640, 210)
for cx, R, name in [(160, 2, "tight bend"), (470, 10, "gentle bend")]:
    k = 11
    pts = lambda r: [(cx - r * math.cos(math.radians(d)), 165 - r * math.sin(math.radians(d))) for d in range(0, 181, 10)]
    f.path(pts((R + 0.5) * k), "line")
    f.path(pts((R - 0.5) * k), "line")
    f.path(pts(R * k), "line dash")
    f.text(cx, 22, name)
    f.text(cx, 188, f"centre radius {R} mm", "dim")
    f.text(cx, 204, f"outside stretched about {0.5 / R:.0%}", "t-accent")
f.save(f"{S}/strain")

# walk: the power tree
steps = 4
for i in range(1, steps + 1):
    f = Fig(640, 260)
    f.box(14, 100, 90, 50, "5 V supply", "")
    if i >= 2:
        f.box(130, 100, 80, 50, "fuse", "7.5 A", "soft" if i == 2 else "box")
        f.box(236, 100, 90, 50, "switch", "")
        f.line(104, 125, 130, 125); f.line(210, 125, 236, 125)
    if i >= 3:
        f.box(358, 100, 90, 50, "hub", "3.84 A", "soft" if i == 3 else "box")
        f.line(326, 125, 358, 125)
    if i >= 4:
        for k, (name, amps) in enumerate([("computer", "0.8 A"), ("servo 1", "1.47 A"), ("servo 2", "1.47 A"), ("sensors", "0.1 A")]):
            y = 10 + k * 64
            f.box(500, y, 126, 46, name, amps, "soft")
            f.line(448, 125, 500, y + 23)
    f.save(f"{S}/tree-{i}")

# walk: shared ground
for i, (amps, mv, words) in enumerate([
    (0.1, 6.5, "motor idle: ground barely moves"),
    (3.0, 195.7, "motor straining: the board's ground lifts"),
    (3.0, 0.0, "separate returns: the data ground stays put"),
], 1):
    f = Fig(640, 240)
    f.box(20, 60, 110, 90, "computer", "data out")
    f.box(510, 60, 110, 90, "servo", "data in")
    f.line(130, 80, 510, 80, "accent"); f.text(320, 70, "data wire", "t-accent")
    if i < 3:
        f.line(130, 135, 510, 135); f.text(320, 126, "one shared ground wire, 0.5 m", "dim")
        f.arrow(430, 155, 210, 155, "second"); f.text(320, 176, f"{amps} A flowing back", "t-second")
    else:
        f.line(130, 135, 510, 135); f.text(320, 126, "ground for data only", "dim")
        f.path([(565, 150), (565, 186), (75, 186), (75, 150)], "second")
        f.text(320, 204, f"motor current {amps} A has its own return", "t-second")
    f.text(320, 30, f"servo's ground is {mv:.1f} mV away from the computer's" if i < 3 else "the data's reference no longer carries the motor current")
    f.text(320, 232, words, "dim")
    f.save(f"{S}/ground-{i}")

# labels
f = Fig(640, 200)
f.rect(20, 70, 90, 60, "box"); f.text(65, 104, "hub")
f.rect(530, 70, 90, 60, "box"); f.text(575, 104, "servo 1")
f.line(110, 100, 530, 100)
for x, where in [(160, "to servo 1"), (400, "to hub")]:
    f.rect(x, 85, 80, 30, "soft", 4); f.text(x + 40, 104, "W3")
    f.text(x + 40, 140, where, "dim")
f.text(320, 30, "the same label at both ends, naming the far end")
f.text(320, 180, "a matching row in the wiring list gives colour, size and pins", "dim")
f.save(f"{S}/labels")

# walk: halving a harness
names = ["supply", "switch", "hub", "lead 1", "servo 1", "lead 2", "servo 2"]
for i, (lit, ok, words) in enumerate([
    (None, 0, "servo 2 is silent. Seven pieces, one is at fault."),
    (3, 4, "test the middle: servo 1 answers, so the first five pieces pass data and power"),
    (5, 4, "test what is left: a spare with ID 2 in place of servo 2 is silent"),
    (5, 4, "lead 2 is the suspect. Unpowered, beep its three wires."),
], 1):
    f = Fig(640, 170)
    for k, name in enumerate(names):
        x = 8 + k * 90
        cls = "soft" if (i > 1 and k < 5) else "box"
        f.box(x, 40, 74, 46, name, "", cls)
        if k:
            f.line(x - 16, 63, x, 63)
    if lit is not None:
        x = 8 + (4 if i == 2 else 5) * 90 + 37
        f.arrow(x, 122, x, 92, "second")
    if i > 1:
        f.text(230, 24, "shaded: known good", "dim")
    f.text(320, 152, words, "dim")
    f.save(f"{S}/halve-{i}")
