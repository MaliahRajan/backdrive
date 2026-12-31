import importlib, math, random, sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from svg import Fig, Plot, chain

w = importlib.import_module("01_weights")
filt = importlib.import_module("02_filter")
kid = importlib.import_module("03_kidnap")
room = importlib.import_module("04_room")


def X(x):
    return 40 + 56 * x


def corridor(f, y):
    f.line(X(0), y, X(10), y, "line")
    for d in w.DOORS:
        f.line(X(d - w.HALF), y + 6, X(d + w.HALF), y + 6, "accent")
        f.text(X(d), y + 26, "door", "t-accent")


def cloud(f, particles, truth, y, words):
    bins = [0] * 50
    for x in particles:
        bins[min(49, int(x * 5))] += 1
    top = max(bins)
    for i, c in enumerate(bins):
        if c:
            h = 100 * c / top
            f.rect(round(X(i / 5) + 1, 1), round(y - h, 1), 9, round(h, 1), "soft", 1)
    corridor(f, y)
    f.circle(X(truth), y + 44, 6, "fill-ink")
    f.text(320, 22, words, "t-accent")


rng = random.Random(4)
particles = [rng.uniform(0, 10) for _ in range(200)]
truth, frames = 0.0, {0: (particles, 0.0)}
for i in range(1, 28):
    particles, truth, _ = filt.step(particles, truth, rng)
    frames[i] = (particles, truth)
for k, (i, words) in enumerate([(0, "start: 200 guesses, anywhere"), (3, "after 3 steps: several places still fit"),
                                (12, "after 12 steps: mostly one cluster"), (27, "after 27 steps: one tight cluster")], 1):
    f = Fig(640, 220)
    cloud(f, *frames[i], 155, words)
    f.text(620, 44, "black dot: the robot", "dim", "end")
    f.save(f"particle-filter/cloud-{k}")

# The weighted particles of 01_weights.py
ps = [0.4, 1.1, 2.4, 3.3, 4.8, 5.9, 7.7, 9.2]
ws = [w.likelihood(x, True) for x in ps]
total = sum(ws)
f = Fig(640, 210)
for x, wt in zip(ps, ws):
    h = 420 * wt / total
    f.rect(round(X(x) - 7, 1), round(150 - h, 1), 14, round(h, 1), "soft", 2)
    f.text(X(x), 144 - h, f"{wt / total:.2f}", "dim")
corridor(f, 150)
f.text(320, 200, "height = weight after the sensor says “door”", "dim")
f.save("particle-filter/weights")

# Resampling on a line of weights
bounds = [0]
for wt in ws:
    bounds.append(bounds[-1] + wt / total)
kept = w.resample(ps, ws, 0.5)
for k, words in enumerate(["lay the weights end to end", "8 evenly spaced marks, one random start",
                           "each mark copies the particle it lands in"], 1):
    f = Fig(640, 190)
    f.text(320, 22, words, "t-accent")
    for i, x in enumerate(ps):
        a, b = 40 + 560 * bounds[i], 40 + 560 * bounds[i + 1]
        f.rect(round(a, 1), 60, round(b - a, 1), 34, "soft" if w.at_door(x) else "box", 2)
        f.text((a + b) / 2, 138 if i in (4, 7) else 118, x)
    if k >= 2:
        for m in range(8):
            mx = 40 + 560 * (m + 0.5) / 8
            f.arrow(mx, 36, mx, 58, "second", head=6)
    if k == 3:
        f.text(320, 156, "copies: " + ", ".join(f"{x}" for x in kept), "")
    f.text(320, 176, "numbers: each particle's place in the corridor, m", "dim")
    f.save(f"particle-filter/resample-{k}")

# Kidnapping, share near the truth against step
def history(fresh, seed=3, n=1000):
    rng = random.Random(seed)
    particles = [rng.uniform(0, 10) for _ in range(n)]
    truth, out = 0.0, []
    for i in range(1, 61):
        if i == 31:
            truth = (truth + 4.3) % 10
        particles, truth, _ = filt.step(particles, truth, rng, fresh)
        out.append((i, 100 * filt.near(particles, truth)))
    return out


for k, (series, words) in enumerate([([(0.0, "accent")], "no fresh particles"), ([(0.05, "second")], "5% fresh particles"),
                                     ([(0.0, "accent"), (0.05, "second")], "both: the move is at step 31")], 1):
    f = Plot((0, 60), (0, 100), "step", "% near the robot", xticks=6, yticks=4)
    for fresh, cls in series:
        f.series(history(fresh), cls)
    f.line(f.X(30.5), f.t, f.X(30.5), f.b, "line dash")
    f.text(320, 11, words, "t-accent")
    f.save(f"particle-filter/kidnap-{k}")

# The room with one, two, three posts
for k in (1, 2, 3):
    truth, pts = room.run(room.POSTS[:k])[-1]
    f = Fig(640, 360)

    def p(x, y):
        return 130 + 95 * x, 340 - 95 * y

    a, b = p(0, 3), p(4, 0)
    f.rect(a[0], a[1], b[0] - a[0], b[1] - a[1], "box", 2)
    for q in pts[::5]:
        if 0 <= q[0] <= 4 and 0 <= q[1] <= 3:
            f.circle(*p(q[0], q[1]), 1.8, "fill-ink")
    for post in room.POSTS[:k]:
        f.circle(*p(*post), 9, "soft")
    f.circle(*p(truth[0], truth[1]), 8, "box")
    f.text(320, 18, ["one post: a long smear", "two posts: a tight group", "three posts: tighter"][k - 1], "t-accent")
    f.text(525, 300, "ring: the robot", "dim", "start")
    f.save(f"particle-filter/room-{k}")

f = Fig(640, 150)
chain(f, 24, [("move", "each particle, with noise"), ("weigh", "likelihood of the reading"), ("resample", "copy in proportion")], hot=(2,))
f.arrow(540, 90, 100, 90 , "line dash")
f.text(320, 122, "the new set goes round again", "dim")
f.save("particle-filter/loop")


def side_robot(f, x, floor, cls="soft"):
    f.rect(x - 34, floor - 50, 68, 34, cls)
    f.circle(x - 18, floor - 11, 11)
    f.circle(x + 18, floor - 11, 11)

f = Fig(640, 220)
f.line(X(0), 170, X(10), 170, "line")
for d in w.DOORS:
    f.rect(X(d) - 18, 60, 36, 110, "box", 2)
    f.text(X(d), 50, "door", "dim")
for d in w.DOORS[:2]:
    side_robot(f, X(d), 170, "accent dash")
side_robot(f, X(w.DOORS[2]), 170)
f.text(320, 200, "it sees a door: any of these three places would explain that", "dim")
f.save("particle-filter/robot")
