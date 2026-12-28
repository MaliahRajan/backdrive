import sys
from math import atan2, cos, pi, sin
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "_lib"), str(HERE)]
from svg import Fig
from room import MAP
from pursuit import CORNERS, densify, follow, target

K = 100                                   # pixels per metre


def P(p):
    return (80 + p[0] * K, 326 - p[1] * K)


def flat(words):
    f = Fig(640, 350)
    for r, line in enumerate(MAP):
        for c, m in enumerate(line):
            if m == "#":
                f.rect(80 + c * 20, 6 + r * 20, 20, 20, "fill-ink", 0)
    f.path([P(p) for p in CORNERS], "line dash")
    f.text(320, 344, words, "dim")
    return f


# The route on the map.
f = flat("the planned path, 2.9 m long, through the doorway")
f.circle(*P(CORNERS[0]), 15)
f.text(P(CORNERS[0])[0], P(CORNERS[0])[1] + 30, "start", "dim")
f.text(P(CORNERS[-1])[0] + 30, P(CORNERS[-1])[1], "end", "dim")
f.save("path-following/route")

# The arc to the target (to the robot's left, where y is positive).
f = Fig(640, 330)
robot, aim = (440, 270), (320, 90)        # facing up the page
dx, dy = robot[0] - aim[0], robot[1] - aim[1]
R = (dx * dx + dy * dy) / (2 * dx)
centre = (robot[0] - R, robot[1])
f.line(robot[0], 310, robot[0], 40, "axis")
f.line(centre[0] - 40, robot[1], 520, robot[1], "axis")
end = atan2(robot[1] - aim[1], aim[0] - centre[0])
f.path([(centre[0] + R * cos(end * i / 30), centre[1] - R * sin(end * i / 30)) for i in range(31)], "accent")
f.line(*robot, *aim, "line dash")
f.line(*centre, *aim, "line")
f.line(robot[0], aim[1], *aim, "second")
f.circle(*robot, 8, "fill-ink"); f.circle(*aim, 7, "soft"); f.circle(*centre, 4, "fill-ink")
f.text(robot[0] + 14, robot[1] + 20, "robot", "dim", "start")
f.text(aim[0] - 14, aim[1] - 6, "target", "dim", "end")
f.text(centre[0] + 60, centre[1] + 20, "R", "")
f.text(centre[0], centre[1] + 20, "centre", "dim")
f.text((robot[0] + aim[0]) / 2, aim[1] - 10, "y, to the left", "t-second")
f.text(robot[0] + 10, 175, "x, ahead", "dim", "start")
f.text((robot[0] + aim[0]) / 2 + 16, 170, "L", "", "start")
f.save("path-following/arc")

# The same distance ahead, different sideways offsets.
f = Fig(640, 300)
for sideways, x0 in ((-0.1, 110), (0.0, 320), (0.3, 470)):
    robot = (x0, 260)
    aim = (x0 + sideways * 400, 260 - 0.4 * 400)
    pts = []
    d2 = sideways**2 + 0.16
    k = 2 * -sideways / d2              # curvature, positive to the left
    total = atan2(0.4, abs(sideways))
    for i in range(31):
        if k == 0:
            pts.append((x0, 260 - 160 * i / 30))
        else:
            r = 1 / abs(k)
            a = (pi - 2 * total) * i / 30
            side = 1 if sideways > 0 else -1
            pts.append((x0 + side * r * (1 - cos(a)) * 400, 260 - r * sin(a) * 400))
    f.path(pts, "accent")
    f.circle(*robot, 7, "fill-ink"); f.circle(*aim, 6, "soft")
    f.text(x0, 286, f"y = {-sideways:+.1f} m" if sideways else "y = 0", "dim")
f.text(320, 24, "targets 0.4 m ahead: the further to the side, the tighter the arc", "dim")
f.save("path-following/arcs")

# The loop, one instant at a time.
dense = densify(CORNERS)
run = follow(0.3, speed=0.2, lag=0.0)
nearest = 0
shots = (0, 70, 120, len(run["trail"]) - 30)
for i in range(1, len(run["trail"])):
    nearest, aim = target(dense, run["trail"][i], nearest, 0.3)
    if i == 1 or i in shots:
        n = 1 if i == 1 else shots.index(i) + 1
        pos = run["trail"][i]
        f = flat(("at the start: the target is 0.3 m up the path", "near the first corner, the target has reached it before the robot",
                  "the robot curves after the target, inside the corner", "near the end the target stays on the last point")[n - 1])
        f.path([P(p) for p in run["trail"][: i + 1]], "accent")
        f.circle(*P(pos), 15)
        f.line(*P(pos), *P(aim), "second")
        f.circle(*P(aim), 6, "fill-accent")
        f.save(f"path-following/loop-{n}")

# Three lookaheads with a slow motor.
for n, (look, words) in enumerate(((0.05, "lookahead 0.05 m: weaves, and hits"), (0.3, "lookahead 0.30 m: arrives"),
                                   (0.6, "lookahead 0.60 m: cuts inside, swings past, touches the desk")), 1):
    run = follow(look, speed=0.3, lag=0.6)
    f = flat(f"speed 0.3 m/s, motor lag 0.6 s, {words}")
    f.path([P(p) for p in run["trail"]], "accent")
    f.circle(*P(run["trail"][-1]), 15)
    f.save(f"path-following/lookahead-{n}")

# Why it cuts corners: dashed path, target across the corner.
f = Fig(640, 300)
f.path([(120, 270), (120, 90), (460, 90)], "line dash")
f.circle(120, 210, 8, "fill-ink")
aim = (240, 90)
f.line(120, 210, *aim, "second")
f.circle(*aim, 7, "fill-accent")
dx, dy = 120, 120
R = (dx * dx + dy * dy) / (2 * dx)
f.path([(120 + R - R * cos(a * pi / 60), 210 - R * sin(a * pi / 60)) for a in range(31)], "accent")
f.text(104, 214, "robot", "dim", "end")
f.text(250, 76, "target", "dim", "start")
f.text(104, 94, "corner", "dim", "end")
f.text(260, 180, "the arc to the target never visits the corner", "dim", "start")
f.save("path-following/corner")
