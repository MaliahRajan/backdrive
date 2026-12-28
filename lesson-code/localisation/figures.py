import math
import sys
from pathlib import Path
sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig, Plot
from _flat import CELL, MAP
import _mcl as m

OX, OY, K = 80, 8, 1.0  # one cm is one unit; the flat is 480 by 320


def flat(f, field=False):
    if field:
        for j, row in enumerate(m.FIELD):
            for i, d in enumerate(row):
                if 0 < d <= 20:
                    f.rect(OX + i * 5, OY + j * 5, 5, 5, "soft", 0)
    for r, line in enumerate(MAP):
        for c, mark in enumerate(line):
            if mark == "#":
                f.rect(OX + c * CELL, OY + r * CELL, CELL, CELL, "fill-ink", 0)
    f.rect(OX, OY, 480, 320, "line", 0)


def robot(f, pose, cls="line"):
    x, y, h = pose
    f.raw(f'<circle class="{cls}" cx="{OX + x:.1f}" cy="{OY + y:.1f}" r="11" fill="none"/>')
    f.line(OX + x, OY + y, OX + x + 22 * math.cos(h), OY + y + 22 * math.sin(h), cls)


# 1. The scan laid on the map from three guesses.
scan = m.scan_from(m.START, m.Random(7))
x, y, h = m.START
for n, (pose, words) in enumerate([(m.START, "true pose: the ends lie on walls"), ((x, y + 30, h), "30 cm off: several ends miss"), ((x + 240, y, h), "wrong room: the pattern does not match")], 1):
    f = Fig(640, 360)
    flat(f, field=True)
    px, py, ph = pose
    for angle, d in scan:
        ex, ey = px + d * math.cos(ph + angle), py + d * math.sin(ph + angle)
        f.line(OX + px, OY + py, OX + ex, OY + ey, "accent")
        f.circle(OX + ex, OY + ey, 4, "fill-accent")
    robot(f, pose)
    f.text(320, 350, f"{words}; fit {m.likelihood(pose, scan):.3f}", "dim")
    f.save(f"localisation/fit-{n}")

# 2. The cloud finding the robot.
for n, steps in enumerate((0, 1, 3, 10), 1):
    r = m.run("S" * steps, n=3000)
    f = Fig(640, 360)
    flat(f)
    for px, py, _ in r["cloud"]:
        f.circle(OX + px, OY + py, 1.3, "fill-accent")
    robot(f, r["truth"])
    f.text(320, 350, f"steps driven: {steps}; 3000 particles; the ring is the robot", "dim")
    f.save(f"localisation/cloud-{n}")

# 3. Odometry against the filter.
p = Plot((0, 52), (0, 40), "steps", "error, cm", h=300, xticks=4)
odo, filt = [], []
for steps in range(1, 53):
    r = m.run("S" * steps, n=500, known=True)
    odo.append((steps, math.hypot(r["odom"][0] - r["truth"][0], r["odom"][1] - r["truth"][1])))
    filt.append((steps, r["error"]))
p.series(odo, "second")
p.series(filt, "accent")
p.label(30, 36, "odometry alone", "t-second")
p.label(34, 9, "filter", "t-accent")
p.save("localisation/drift")

# 4. The two transforms. Odometry says: robot = odom origin + (300, -30).
for n, words in enumerate(["odometry, started on the map origin, has drifted", "the filter finds where the robot really is in the map", "moving the odom frame makes the two agree"], 1):
    f = Fig(640, 272)
    f.arrow(40, 200, 110, 200); f.arrow(40, 200, 40, 130); f.text(46, 222, "map")
    ox, oy = (170, 110) if n == 3 else (40, 200)
    if n == 3:
        f.arrow(ox, oy, ox + 70, oy, "second"); f.arrow(ox, oy, ox, oy - 70, "second"); f.text(ox + 4, oy - 78, "odom", "t-second")
        f.arrow(48, 190, ox - 8, oy + 8, "line dash"); f.text(80, 112, "map to odom", "")
    else:
        f.text(46, 238, "odom (same place)", "t-second", "start")
    f.circle(470, 80, 16, "soft"); f.text(470, 52, "robot")
    f.line(ox, oy, ox + 300, oy - 30, "second")
    if n < 3:
        f.circle(340, 170, 16, "box"); f.text(340, 204, "odometry says", "t-second")
    if n >= 2:
        f.line(40, 200, 456, 88, "accent"); f.text(350, 148, "filter", "t-accent")
    f.text(320, 266, words, "dim")
    f.save(f"localisation/frames-{n}")

# 5. The loop of the filter with its inputs.
f = Fig(640, 210)
from svg import chain
chain(f, 40, [("move", "by odometry"), ("fit", "scan to map"), ("resample", "by fit"), ("estimate", "best cluster")], hot=(1,))
f.arrow(96, 140, 96, 100); f.text(96, 158, "odometry", "dim")
f.arrow(244, 140, 244, 100); f.text(244, 158, "scan and map", "dim")
f.save("localisation/loop")

# 6. After the robot is carried off.
for n, shown in enumerate(((0.0,), (0.2,), (0.0, 0.2)), 1):
    p = Plot((0, 40), (0, 20), "steps after being carried", "runs found, out of 20", h=300, xticks=4, yticks=4)
    for fresh in shown:
        pts = []
        for k in (0, 5, 10, 20, 30, 40):
            found = sum(m.run("S" * 10 + "K" + "S" * k, n=500, known=True, fresh=fresh, seed=s)["error"] < 30 for s in range(1, 21)) if k else 0
            pts.append((k, found))
        cls = "accent" if fresh == 0 else "second"
        p.series(pts, cls)
        p.label(22, 4 if fresh == 0 else 16, "no fresh particles" if fresh == 0 else "20% fresh", "t-accent" if fresh == 0 else "t-second")
    p.save(f"localisation/kidnap-{n}")
