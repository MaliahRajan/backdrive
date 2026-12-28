import importlib, math, sys, runpy, contextlib, io
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from svg import Fig, Plot, chain

sq = importlib.import_module("02_square")
slip = importlib.import_module("03_slip")
with contextlib.redirect_stdout(io.StringIO()):
    legs = runpy.run_path(str(HERE / "04_legs.py"), run_name="__main__")

# The chain from counts to pose
f = Fig(640, 200)
chain(f, 24, [("counts", "two encoders"), ("metres", "per wheel"), ("ds, turn", "for the middle"), ("pose", "x, y, heading")], hot=(3,))
f.text(320, 120, "each reading: subtract the last counts, convert, then add on to the pose", "dim")
f.text(320, 150, "nothing on the way looks at the room", "t-second")
f.save("odometry/chain")

# One update: straight line at the half-way heading
for k, words in enumerate(["before: heading θ", "half way through, the robot faces θ + turn / 2",
                           "step ds that way, and finish facing θ + turn"], 1):
    f = Fig(640, 280)
    r, turn = 330.0, math.radians(50)
    x0, y0 = 150.0, 230.0

    def arc(t):
        return x0 + r * math.sin(t), y0 - r * (1 - math.cos(t))

    def robot(t, cls, length=55):
        x, y = arc(t)
        f.circle(x, y, 14, "box")
        f.arrow(x, y, x + length * math.cos(t), y - length * math.sin(t), cls)

    f.path([arc(turn * i / 40) for i in range(41)], "line dash")
    robot(0, "line")
    if k >= 2:
        x, y = arc(turn / 2)
        f.arrow(x0, y0, x0 + 190 * math.cos(turn / 2), y0 - 190 * math.sin(turn / 2), "accent")
    if k == 3:
        robot(turn, "second")
    f.text(320, 24, words, "t-accent")
    f.text(x0 + 20, 266, "dashed: the arc the robot really drove", "dim", "start")
    f.save(f"odometry/step-{k}")


def room():
    f = Fig(640, 340)

    def p(x, y):
        return 195 + 250 * x, 170 - 250 * y

    return f, p


def draw_square(name, width, fix, way, words):
    f, p = room()
    path = sq.square(width, fix, way=way)
    x0 = p(0, 0)
    ideal = [(0, 0), (1, 0), (1, way), (0, way), (0, 0)]
    # Draw a left square above the start line and a right square below it.
    shift = 125 if way == 1 else -125

    def q(x, y):
        a, b = p(x, y)
        return a, b + shift

    f.path([q(*pt) for pt in ideal], "line dash")
    pts = []
    x, y, h = path[0]
    for i, nxt in enumerate(path[1:]):
        pts.append(q(x, y))
        x, y, h = nxt
    pts.append(q(x, y))
    f.path(pts, "accent")
    sx, sy = q(0, 0)
    f.circle(sx, sy, 5, "fill-ink")
    f.circle(*q(x, y), 6, "box")
    f.text(320, 18, words, "t-accent")
    f.text(432, 150, f"misses the start by {sq.miss(path):.1f} cm", "", "start")
    f.text(462, 176, "dashed: what the", "dim", "start")
    f.text(462, 194, "robot believes", "dim", "start")
    f.text(462, 212, "dot: the start", "dim", "start")
    f.save(f"odometry/{name}")


draw_square("square-1", 0.160, 0.0, 1, "ruler numbers, turning left: nearly closes")
draw_square("square-2", 0.160, 0.0, -1, "the same numbers, turning right: a large miss")
draw_square("square-3", 0.1625, 0.004, -1, "calibrated, turning right: closes")

# Slip: where 300 runs end up
f = Plot((-30, 30), (-30, 30), "cm from the start, along x", "cm along y", xticks=6, yticks=6, h=340)
for x, y in slip.ends(0.01, runs=300):
    if abs(x) < 30 and abs(y) < 30:
        f.circle(f.X(x), f.Y(y), 2.5, "fill-ink")
f.circle(f.X(0), f.Y(0), 9, "box")
f.circle(f.X(0), f.Y(0), 3, "fill-ink")
f.save("odometry/spread")

# A leg: the foot stays, the body moves
for k, (hip, knee) in enumerate([(25, -20), (10, -20), (-5, -20)], 1):
    f = Fig(640, 280)
    scale = 900
    foot_x, ground = 320, 240
    ahead, down = legs["foot_from_hip"](hip, knee)
    hx, hy = foot_x - ahead * scale, ground - down * scale
    a = math.radians(hip)
    kx, ky = hx + 0.10 * scale * math.sin(a), hy + 0.10 * scale * math.cos(a)
    f.line(60, ground, 580, ground, "line")
    f.line(hx, hy, kx, ky, "accent")
    f.line(kx, ky, foot_x, ground, "accent")
    f.rect(hx - 45, hy - 30, 90, 30, "soft", 6)
    f.circle(hx, hy, 6, "fill-ink")
    f.circle(kx, ky, 4, "fill-ink")
    f.circle(foot_x, ground, 6, "fill-ink")
    f.text(foot_x, 264, "planted foot", "dim")
    f.text(40, 24, ["foot lands ahead of the hip", "the joints turn; the foot has not moved",
                    "foot behind the hip: the body went forwards"][k - 1], "t-accent", "start")
    f.save(f"odometry/leg-{k}")

# Two wheels roll different distances
for k, words in enumerate(["counts since the last reading", "times the distance per count", "their average, and their difference over W"], 1):
    f = Fig(640, 240)
    f.text(320, 24, words, "t-accent")
    per = 2 * math.pi * 30 / 2000
    for y, name, counts in [(80, "left wheel", 849), (170, "right wheel", 1273)]:
        d = counts * per
        f.text(40, y + 4, name, "", "start")
        f.line(160, y, 160 + d * 3.2, y, "accent")
        f.circle(160, y, 5, "fill-ink")
        f.circle(160 + d * 3.2, y, 5, "fill-ink")
        f.text(160, y + 28, f"{counts} counts" if k == 1 else f"{d:.0f} mm", "dim", "start")
    if k == 3:
        f.text(320, 225, "ds = 100 mm,  turn = 40 mm / 160 mm = 0.25 rad", "t-second")
    f.save(f"odometry/wheels-{k}")
