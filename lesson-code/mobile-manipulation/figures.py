import sys
from importlib import import_module
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
from svg import Fig, chain
import _cell as c

S = 500
def X(m): return 320 + m * S
def Y(m): return 40 + m * S


def table(f):
    f.line(90, Y(c.EDGE), 550, Y(c.EDGE), "line")
    f.text(92, Y(c.EDGE) - 8, "table edge", "dim", "start")
    f.rect(X(0) - 9, Y(0) - 9, 18, 18, "soft", 2)
    f.text(X(0) + 18, Y(0) + 4, "box", "", "start")


def robot(f, standoff, side=0.0, cls="line"):
    f.circle(X(side), Y(standoff), round(c.BASE * S), cls)
    f.circle(X(side), Y(standoff), 5, "fill-ink")


def arc(f, cx, cy, r, cls):
    from math import cos, pi, sin
    f.path([(cx + r * cos(a * pi / 60), cy + r * sin(a * pi / 60)) for a in range(10, 51)], cls)


# Walk: the window of parking distances.
for i, (words, d) in enumerate([("too close: the base is in the table", 0.19), ("too far: the arm cannot reach", 0.40), ("in between: clear of the table and in reach", 0.29)], 1):
    f = Fig(640, 340)
    table(f)
    robot(f, d)
    arc(f, X(0), Y(0), c.FAR * S, "line dash")
    f.text(550, Y(0.31), "furthest reach", "dim", "end")
    if i > 1:
        f.line(X(0), Y(0.012), X(0), Y(d - 0.012), "second" if i == 2 else "accent")
    f.text(320, 332, words, "dim")
    f.save(f"mobile-manipulation/window-{i}")

# Figure: where fifty drives end, at three error sizes.
from random import Random
f = Fig(640, 310)
for k, tol in enumerate((0.02, 0.05, 0.10)):
    cx = 110 + k * 210
    f.line(cx - 90, 60, cx + 90, 60, "line")
    top = 60 + (c.BASE) * 700
    f.line(cx - 90, top, cx + 90, top, "line dash")
    rng = c.Random(1)
    for _ in range(50):
        ex, ey = (2 * rng.next() - 1) * tol, (2 * rng.next() - 1) * tol
        rng.next()
        d = 0.29 + ey - c.EDGE
        f.circle(cx + ex * 700, 60 + d * 700, 3, "fill-ink" if d >= c.BASE else "box")
    f.text(cx, 36, f"± {round(tol * 100)} cm")
f.text(320, 300, "solid line: table edge.  dashed: nearest the shoulder may come", "dim")
f.save("mobile-manipulation/scatter")

# Walk: heading error moves the box as seen by the robot.
from math import cos, radians, sin
for i, (turn, words) in enumerate([(0, "square to the table: the box is straight ahead"), (12, "turned a little: the world has not moved"),
                                   (12, "in the robot's own frame the box has moved sideways")], 1):
    f = Fig(640, 320)
    ox, oy = 320, 250
    a = radians(turn if i == 2 else 0)
    f.circle(ox, oy, 30)
    f.arrow(ox, oy, ox + 90 * sin(a), oy - 90 * cos(a), "accent")
    bx, by = 320, 60
    if i == 3:
        t = radians(turn)
        f.rect(bx - 9, by - 9, 18, 18, "box", 2)
        f.text(bx + 18, by + 4, "planned", "dim", "start")
        bx, by = ox - 190 * sin(t), oy - 190 * cos(t)
    f.rect(bx - 9, by - 9, 18, 18, "soft", 2)
    if i == 3:
        f.text(bx - 18, by + 4, "box", "", "end")
    else:
        f.text(bx + 18, by + 4, "box", "", "start")
    f.text(320, 310, words, "dim")
    f.save(f"mobile-manipulation/heading-{i}")

# Walk: the sequence.
steps = [("tuck", "arm in"), ("drive", "Nav2"), ("look", "camera"), ("reach", "MoveIt"), ("tuck", "then go")]
for i, words in enumerate(["fold the arm before moving", "drive near the table and stop", "measure the box from where you are now",
                           "plan and reach with the base still", "fold again before driving off"]):
    f = Fig(640, 150)
    chain(f, 30, steps, (i,))
    f.text(320, 130, words, "dim")
    f.save(f"mobile-manipulation/sequence-{i + 1}")

# Figure: tipping, side view.
f = Fig(640, 280)
f.line(80, 230, 560, 230, "line")
f.rect(220, 170, 150, 45, "box", 6)
for x in (240, 350):
    f.circle(x, 215, 15)
f.path([(295, 170), (330, 70), (480, 90)], "accent")
f.rect(470, 90, 26, 26, "soft", 2)
f.line(350, 110, 350, 262, "line dash")
f.text(344, 258, "front wheel", "dim", "end")
f.arrow(483, 122, 483, 185, "second")
f.text(495, 160, "load", "t-second", "start")
f.arrow(270, 185, 270, 250, "line")
f.text(258, 248, "base weight", "dim", "end")
f.save("mobile-manipulation/tipping")
