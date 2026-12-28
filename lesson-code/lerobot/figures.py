import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain  # noqa: E402

import numpy as np

from _arm import START, boxes, demos, hand, success, train

S = "lerobot"

for i in range(3):
    f = Fig(640, 120)
    chain(f, 24, [("observation", "2 angles, box x, y"), ("network", "32 hidden"), ("action", "2 angle steps"), ("loss", "against the demo")],
          hot=((0,), (1, 2), (3,))[i])
    f.text(320, 108, "training changes the network until its action matches the demonstrator's", "dim")
    f.save(f"{S}/pipeline-{i + 1}")

p = Plot((60, 130), (-100, -20), "shoulder angle in degrees", "elbow angle in degrees", xticks=7)
X_, _ = demos(np.random.default_rng(1), n=20, spread=2)
Xw, _ = demos(np.random.default_rng(1), n=20, spread=30)
for data, cls, r in [(Xw, "box", 2), (X_, "fill-accent", 2.5)]:
    for row in data[::2]:
        if 60 <= row[0] <= 130 and -100 <= row[1] <= -20:
            p.circle(p.X(row[0]), p.Y(row[1]), r, cls)
p.label(103, -83, "filled: narrow starts", "t-accent")
p.label(103, -90, "open: varied starts", "dim")
p.save(f"{S}/coverage")

NOTES = [(), (), ()]
demo = [(0, 0), (1, 0.6), (2, 1.0), (3, 1.2), (4, 1.2), (5, 1.0), (6, 0.6), (7, 0)]
drift = [(0, 0), (1, 0.8), (2, 1.6), (3, 2.5), (4, 3.6), (5, 4.9)]
for i, upto in enumerate([2, 4, 6]):
    f = Fig(640, 270)
    X = lambda t: 60 + 75 * t
    Y = lambda v: 220 - 34 * v
    f.path([(X(t), Y(v + 1.5)) for t, v in demo], "line dash")
    f.path([(X(t), Y(v - 0.9)) for t, v in demo], "line dash")
    f.path([(X(t), Y(v)) for t, v in demo], "line")
    f.path([(X(t), Y(v)) for t, v in drift[:upto]], "accent")
    f.circle(X(drift[upto - 1][0]), Y(drift[upto - 1][1]), 6, "fill-accent")
    f.text(320, 18, "solid: demonstrated path. dashed: the region it covers (a sketch)", "dim")
    f.text(X(drift[upto - 1][0]) - 12, Y(drift[upto - 1][1]) - 12, ["a small error", "leaving the region", "nothing to copy here"][i], "t-accent", "end")
    f.save(f"{S}/drift-{i + 1}")

f = Fig(640, 230)
narrow = demos(np.random.default_rng(1), n=20, spread=2)
policy = train(*narrow)
wide = train(*demos(np.random.default_rng(1), n=20, spread=30))
for j, spread in enumerate([2, 30, 60]):
    x = 110 + 190 * j
    for k, (pol, cls) in enumerate([(policy, "box"), (wide, "soft")]):
        v = success(pol, spread)
        h = 140 * v
        f.rect(x + 50 * k, round(180 - h, 1), 44, round(h, 1), cls, 3)
        f.text(x + 50 * k + 22, round(172 - h, 1), f"{v:.0%}", "dim")
    f.text(x + 47, 200, f"starts within {spread}°", "dim")
f.text(320, 222, "left bar: narrow demonstrations. right, shaded: varied demonstrations", "dim")
f.save(f"{S}/success")

SAY = [("demonstrate", "train"), ("policy drives", "it drifts"), ("expert labels", "what it saw"), ("add and", "retrain")]
for i in range(4):
    f = Fig(640, 110)
    chain(f, 20, SAY, hot=(i,))
    f.text(320, 100, "steps 2 to 4 repeat", "dim")
    f.save(f"{S}/dagger-{i + 1}")

from math import pi, sin
for i in range(3):
    f = Fig(640, 300)
    for sign, cls in [(1, "line dash"), (-1, "line dash"), (0, "accent")][:1 + i]:
        f.path([(320 + sign * 6 * sin(pi * s / 40) * 20, 270 - s * 6) for s in range(41)], cls)
    f.circle(320, 150, 60, "soft")
    f.text(320, 130, "post")
    f.text(470, 90, "some go right", "dim", "start")
    if i:
        f.text(170, 90, "some go left", "dim", "end")
    if i == 2:
        f.text(345, 290, "the average goes straight on", "t-accent", "start")
    f.save(f"{S}/two-ways-{i + 1}")
