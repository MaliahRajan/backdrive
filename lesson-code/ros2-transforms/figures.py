import contextlib
import io
import runpy
import sys
from pathlib import Path

here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig, Plot

sys.dont_write_bytecode = True
with contextlib.redirect_stdout(io.StringIO()):
    m = runpy.run_path(str(here / "02_time.py"))
L = "ros2-transforms"


def tree(f, hot=()):
    for i, (name, note) in enumerate([("odom", "fixed to the floor"), ("base_link", "the robot's body"), ("camera", "bolted on")]):
        y = 24 + i * 80
        f.box(60, y, 170, 46, name, note, "soft" if name in hot else "box")
        if i:
            f.arrow(145, y - 32, 145, y - 2)


# Walk: who publishes what
for i, (hot, who, note) in enumerate([
    (("odom", "base_link"), "wheel odometry node", "moves: sent many times a second"),
    (("base_link", "camera"), "static broadcaster", "never moves: sent once, kept"),
    (("odom", "camera"), "listener in your node", "stores both, answers: camera in odom"),
], 1):
    f = Fig(640, 260)
    tree(f, hot)
    f.box(360, 90 if i < 3 else 104, 230, 56, who)
    f.text(475, 176, note, "dim")
    ty = [87, 167, 127][i - 1]
    f.arrow(356, 118 if i < 3 else 132, 236, ty, "accent")
    f.save(f"{L}/parts-{i}")

# Figure: the tree
f = Fig(640, 260)
tree(f)
f.text(240, 90, "changes as the robot drives", "", "start")
f.text(240, 170, "static", "", "start")
f.save(f"{L}/tree")

# Walk: samples on a time line
def line(f, asked, label, cls):
    f.line(40, 80, 600, 80)
    X = lambda t: 40 + (t - 19.0) / 1.0 * 560
    for k in range(0, 10):
        t = 19.0 + k / 10
        f.circle(X(t), 80, 5, "soft")
        f.text(X(t), 104, f"{t:.1f}", "dim")
    f.text(X(20.0), 104, "20.0", "dim")
    f.text(X(20.0), 56, "now", "dim")
    f.line(X(20.0), 64, X(20.0), 96, "line dash")
    if asked is not None:
        f.arrow(X(asked), 140, X(asked), 90, cls)
        f.text(min(X(asked), 500), 160, label)


for i, (asked, label, note) in enumerate([
    (None, "", "each dot is one stored sample of odom to base_link"),
    (19.65, "between two samples", "the buffer works out the value in between"),
    (20.0, "newer than any sample", "the newest sample is a little old: refused"),
], 1):
    f = Fig(640, 210)
    line(f, asked, label, "accent" if i == 2 else "second")
    f.text(320, 24, "time, in seconds", "dim")
    f.text(320, 195, note, "dim")
    f.save(f"{L}/buffer-{i}")

# Figure: error against age of the picture
p = Plot((0, 1), (0, 60), "age of the picture (s)", "", yticks=3)
p.text(p.l, 11, "error from using the latest (cm)", "dim", "start")
ages = [0.03 + i * 0.97 / 60 for i in range(61)]
for motion, cls in [("drive", "accent"), ("turn", "second")]:
    pts = []
    for a in ages:
        t = m["NOW"] - a
        u, v = m["place"](motion, t), m["place"](motion, m["NOW"] - m["LAG"])
        pts.append((a, 100 * ((u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2) ** 0.5))
    pts = [q for q in pts if q[1] <= 60]
    p.series(pts, cls)
p.label(0.36, 52, "turning 1 rad/s", "", "start")
p.label(0.72, 28, "driving 0.5 m/s", "", "start")
p.save(f"{L}/error")

# Figure: the two times
f = Fig(640, 190)
f.box(20, 50, 190, 60, "picture taken", "stamp 19.7 s", "soft")
f.box(430, 50, 190, 60, "your code runs", "now 20.0 s")
f.arrow(214, 80, 426, 80, "accent")
f.text(320, 68, "0.3 s of work")
f.text(320, 150, "driving at 0.5 m/s, the robot moves 15 cm in that time", "dim")
f.save(f"{L}/stamp")

# Walk: a listener's first moments
for i, (stored, answer, note) in enumerate([
    ([], "error: no such frame yet", "just started: the buffer is empty"),
    (["base_link to camera (static)"], "error: no such frame yet", "the fixed link arrives, but odom is still unknown"),
    (["base_link to camera (static)", "odom to base_link (samples)"], "camera in odom: x y z", "both links stored: the lookup succeeds"),
], 1):
    f = Fig(640, 200)
    f.box(20, 20, 270, 140, "", "")
    f.text(155, 44, "transform buffer", "t-accent")
    for k, s in enumerate(stored):
        f.box(34, 62 + k * 46, 242, 34, s, "", "soft")
    f.box(360, 62, 260, 56, "lookup_transform", "odom, camera", "box")
    f.arrow(356, 90, 294, 90, "accent")
    f.text(490, 148, answer)
    f.text(320, 188, note, "dim")
    f.save(f"{L}/listen-{i}")


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# Three frames on a real robot, and the cup it sees.
def axes(f, x, y, name, dy=24):
    f.arrow(x, y, x + 34, y, "accent", 6); f.arrow(x, y, x, y - 34, "second", 6)
    f.text(x, y + dy, name)

f = Fig(640, 240)
f.line(30, 190, 610, 190, "axis")
robot(f, 220, 190)
f.rect(300, 96, 30, 28, "box", 4); f.line(315, 124, 315, 130, "line")
axes(f, 80, 186, "odom", 30)
axes(f, 270, 150, "base_link", 62)
axes(f, 315, 94, "camera", -44)
f.path([(520, 100), (524, 130), (548, 130), (552, 100), (520, 100)], "line"); f.circle(558, 112, 8, "line")
f.text(536, 154, "cup", "dim")
f.line(332, 108, 516, 114, "line dash")
f.text(80, 232, "where it started", "dim")
f.save("ros2-transforms/robot")
