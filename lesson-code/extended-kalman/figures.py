import contextlib, importlib, io, math, random, sys
from pathlib import Path
import numpy as np
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from svg import Fig, Plot, chain

flt = importlib.import_module("03_filter")

# A spread of angles pushed through a curve: where the points land in the plane
for k, spread in enumerate([5, 20, 45], 1):
    f = Fig(640, 350)
    ox, oy, R = 180, 190, 150.0
    f.path([(ox + R * math.cos(math.radians(a)), oy - R * math.sin(math.radians(a))) for a in range(-12, 91, 2)], "axis")
    rng = random.Random(2)
    xs, ys = [], []
    for i in range(300):
        a = math.radians(30) + rng.gauss(0, math.radians(spread))
        x, y = 2 * math.cos(a), 2 * math.sin(a)
        xs.append(x); ys.append(y)
        f.circle(ox + R * x / 2, oy - R * y / 2, 1.8, "fill-ink")
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    f.circle(ox + R * math.cos(math.radians(30)), oy - R * math.sin(math.radians(30)), 9, "box")
    f.circle(ox + R * mx / 2, oy - R * my / 2, 6, "soft")
    f.text(360, 40, f"angle spread {spread} degrees", "t-accent", "start")
    f.text(360, 90, "dots: possible positions", "dim", "start")
    f.text(360, 112, "ring: the mean angle, pushed through", "dim", "start")
    f.text(360, 134, "shaded dot: average of the positions", "dim", "start")
    f.save(f"extended-kalman/bend-{k}")

# What the sensor measures
f = Fig(640, 300)
rx, ry, px, py = 180, 220, 440, 70
h = math.radians(10)
f.line(rx, ry, px, py, "line dash")
f.arrow(rx, ry, rx + 150 * math.cos(h), ry - 150 * math.sin(h), "accent")
f.circle(rx, ry, 18, "box")
f.circle(px, py, 12, "soft")
a0, a1 = h, math.atan2(ry - py, px - rx)
f.path([(rx + 70 * math.cos(a0 + (a1 - a0) * i / 20), ry - 70 * math.sin(a0 + (a1 - a0) * i / 20)) for i in range(21)], "second")
f.text(px + 20, py + 4, "post, position known", "", "start")
f.text(rx - 25, ry + 40, "robot at (x, y)", "", "start")
f.text(330, 130, "range r", "dim", "end")
f.text(262, 180, "bearing b", "t-second", "start")
f.text(rx + 155, ry - 20, "heading", "t-accent", "start")
f.save("extended-kalman/measure")

# Doubt as ellipses on the floor: predict, then range, then bearing
x = np.array([0.0, 0.0, 0.0])
P0 = np.diag([0.04**2, 0.04**2, 0.15**2])
for _ in range(1):
    pass
xp, Pp = flt.predict(x, P0, 1.0, 0.0)
post = np.array([2.0, 1.2])


def after(P, rows):
    dx, dy = post - xp[:2]
    q = dx * dx + dy * dy
    r = math.sqrt(q)
    H = np.array([[-dx / r, -dy / r, 0], [dy / q, -dx / q, -1]])[rows]
    Rm = flt.R[np.ix_(rows, rows)]
    K = P @ H.T @ np.linalg.inv(H @ P @ H.T + Rm)
    return (np.eye(3) - K @ H) @ P


def ellipse(f, c, P, cls):
    L = np.linalg.cholesky(P[:2, :2])
    pts = [c + 2 * L @ np.array([math.cos(t), math.sin(t)]) for t in np.linspace(0, 2 * math.pi, 100)]
    f.path([(70 + 250 * px_, 170 - 250 * py_) for px_, py_ in pts], cls)


frames = [(Pp, None, "after driving 1 m: the doubt is long sideways"),
          (after(Pp, [0]), Pp, "a range reading: tighter along the line to the post"),
          (after(Pp, [0, 1]), after(Pp, [0]), "range and bearing: tighter still")]
for k, (P, old, words) in enumerate(frames, 1):
    f = Fig(640, 340)
    if old is not None:
        ellipse(f, xp[:2], old, "line dash")
    ellipse(f, xp[:2], P, "accent")
    f.circle(70, 170, 6, "fill-ink")
    cx, cy = 70 + 250 * xp[0], 170
    f.circle(cx, cy, 3, "fill-ink")
    f.line(cx, cy, cx + 0.3 * 250 * (post - xp[:2])[0], cy - 0.3 * 250 * (post - xp[:2])[1], "axis")
    f.text(cx + 80, cy - 95, "towards the post", "dim", "start")
    f.text(70, 195, "start", "dim")
    f.text(320, 22, words, "t-accent")
    f.save(f"extended-kalman/doubt-{k}")

# One lap with no posts, one, two
for k, (posts, words) in enumerate([(0, "no posts: the estimate is a perfect circle, the robot is not"), (1, "one post"), (2, "two posts")], 1):
    rows = flt.run(posts=posts, seed=3)
    f = Fig(640, 340)

    def p(a):
        return 270 + 110 * a[0], 280 - 110 * a[1]

    f.path([p(r[0]) for r in rows], "line dash")
    f.path([p(r[1]) for r in rows], "accent")
    for post in flt.POSTS[:posts]:
        f.circle(*p(post), 9, "soft")
    f.circle(*p((0, 0)), 5, "fill-ink")
    f.text(320, 18, words, "t-accent")
    f.text(520, 300, "dashed: truth", "dim", "start")
    f.text(520, 320, "blue: estimate", "dim", "start")
    f.save(f"extended-kalman/lap-{k}")

# Wrapping: two bearings close together across the back of the robot
f = Fig(640, 220)
f.line(80, 110, 560, 110, "line")
for deg in [-180, -90, 0, 90, 180]:
    X = 320 + deg * 240 / 180
    f.line(X, 104, X, 116, "line")
    f.text(X, 138, deg, "dim")
for deg, name, y, cls in [(178, "reading +178", 80, "t-accent"), (-179, "expected -179", 60, "t-second")]:
    X = 320 + deg * 240 / 180
    f.circle(X, 110, 6, "fill-ink")
    f.text(X, y, name, cls)
f.text(320, 180, "straight subtraction: +357 degrees. The true difference: -3 degrees.")
f.text(320, 205, "-180 and +180 are the same direction, straight behind", "dim")
f.save("extended-kalman/wrap")

# Miss against step with and without wrapping
f = Plot((0, 63), (0, 400), "step", "miss, cm", xticks=7, yticks=4)
for wrapping, cls in [(True, "accent"), (False, "second")]:
    f.series([(i, flt.miss(r)) for i, r in enumerate(flt.run(posts=1, wrapping=wrapping), 1)], cls)
f.label(3, 320, "orange: angle not wrapped", "t-second")
f.label(3, 285, "blue: wrapped", "t-accent")
f.save("extended-kalman/miss")
