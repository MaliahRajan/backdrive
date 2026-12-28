import math, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

ns = {}
exec((Path(__file__).parent / "01_optimise.py").read_text().split("DESIGNS = [")[0], ns)

# Walk: the terms add up
terms = [("track the speed", "+1.81"), ("change of action", "-0.09"), ("foot slipping", "-0.03"), ("reward", "1.69")]
for i in range(1, 5):
    f = Fig(640, 130)
    chain(f, 20, terms[:4], (i - 1,))
    f.text(320, 108, ["the task term: how close to the asked speed", "a penalty for jerky joint targets",
                      "a penalty for feet that slide", "one number for this step (made-up values)"][i - 1], "dim")
    f.save(f"walking/terms-{i}")

# Figure: tracking term
f = Plot((0, 1.2), (0, 1.25), "speed error (m/s)", "term", xticks=6, yticks=5)
for width, cls in [(0.25, "accent"), (0.1, "second")]:
    f.series([(e / 100, math.exp(-(e / 100) ** 2 / width)) for e in range(0, 121)], cls)
f.label(0.55, 0.45, "width 0.25", "t-accent")
f.label(0.12, 0.2, "width 0.1", "t-second")
f.save("walking/tracking")

def positions(name):
    x, out = 0.0, [0.0]
    for t in range(ns["STEPS"]):
        x = min(ns["WALL"], x + ns["speed"](name, t, x) * ns["DT"])
        out.append(x)
    return out

# Figure: where each behaviour goes
f = Plot((0, 10), (-0.5, 3.5), "time (s)", "distance (m)", xticks=5, yticks=8)
f.hline(2)
for name, cls in [("walk", "accent"), ("shuffle", "second"), ("drive to the wall", "line")]:
    f.series([(t * ns["DT"], x) for t, x in enumerate(positions(name))], cls)
f.label(6.2, 2.15, "walk: stops at the goal", "t-accent")
f.label(5.4, 0.8, "shuffle: back and forth", "t-second")
f.label(4.0, 3.2, "drive to the wall", "dim")
f.save("walking/paths")

# Walk: paying forward movement only
for i, (t, words) in enumerate([(2, "half a metre forwards: paid 0.5 m"), (4, "half a metre back: paid nothing, loses nothing"),
                                (6, "forwards again: paid again for the same ground"), (40, "after 10 s: paid for 5 m, ended where it began")], 1):
    f = Fig(640, 160)
    xs = positions("shuffle")[: t + 1]
    paid = sum(max(0, b - a) for a, b in zip(xs, xs[1:]))
    X = lambda x: 60 + x * 220
    f.line(40, 100, 600, 100, "axis")
    f.line(X(2), 46, X(2), 100, "line dash"); f.text(X(2), 38, "goal 2 m", "dim")
    f.rect(X(xs[-1]) - 20, 66, 40, 28, "soft")
    f.text(X(0), 118, "start", "dim")
    f.text(320, 22, f"paid metres: {paid:.1f}", "t-accent")
    f.text(320, 148, words, "dim")
    f.save(f"walking/shuffle-{i}")

# Figure: returns under one faulty reward
f = Fig(640, 260)
f.text(320, 20, "pay 5 points for each metre moved forwards, effort 0.1", "dim")
scores = {n: ns["episode"](n, "forward", 5, 0, 0.1, 0, 0) for n in ns["NAMES"]}
top = max(scores.values())
for i, (n, v) in enumerate(scores.items()):
    y = 34 + i * 27
    f.text(12, y + 14, n, "", "start")
    f.rect(200, y, round(max(v, 0) / top * 360, 1), 18, "fill-accent" if v == top else "soft", 3)
    f.text(210 + max(v, 0) / top * 360, y + 14, f"{v:.1f}", "dim", "start")
f.save("walking/returns")

# Figure: the action-rate penalty schedule from Microduck's task file
f = Plot((0, 2000), (-1.2, 0), "training iteration", "weight", xticks=4, yticks=6)
stages = [(0, -0.1), (500, -0.2), (750, -0.4), (1000, -0.6), (1250, -0.8), (1500, -1.0)]
pts = []
for i, (start, w) in enumerate(stages):
    end = stages[i + 1][0] if i + 1 < len(stages) else 2000
    pts += [(start, w), (end, w)]
f.series(pts)
f.label(100, -0.3, "gentle while the gait starts", "t-accent")
f.label(1150, -1.12, "strict once it walks", "t-accent")
f.save("walking/schedule")

# Walk: checking a run
for i, words in enumerate(["train: watch the return and each term separately", "play: watch the robot move",
                           "measure: things the reward does not contain", "change one thing and train again"], 1):
    f = Fig(640, 120)
    chain(f, 20, [("train", "curves"), ("play", "video"), ("measure", "falls, speed"), ("change", "one thing")], (i - 1,))
    f.text(320, 108, words, "dim")
    f.save(f"walking/check-{i}")
