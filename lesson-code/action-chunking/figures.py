import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain  # noqa: E402

import numpy as np

from _chunk import chunk, run

S = "action-chunking"

f = Fig(640, 190)
for y, k, name in [(30, 1, "one move per look"), (110, 4, "four moves per look")]:
    f.text(20, y - 8, name, "", "start")
    for t in range(16):
        f.rect(20 + 38 * t, y, 34, 30, "soft" if t % k == 0 else "box", 3)
f.text(320, 178, "shaded: a step at which the policy looks and predicts (16 steps shown)", "dim")
f.save(f"{S}/looks")

SAY = ["Seven demonstration frames share the distance 5: six waits, then the move on.",
       "One step ahead: six say 0 and one says 1. The median is 0.",
       "Four steps ahead: four of the seven say 1. The median is 1."]
for i, ahead in enumerate([None, 0, 3]):
    f = Fig(640, 250)
    moves = [0] * 6 + [1] * 5
    f.text(110, 22, "frame", "dim", "end")
    for c in range(7):
        f.text(146 + 46 * c, 22, f"+{c}", "dim")
    f.text(475, 22, "moves ahead", "dim", "start")
    for j in range(7):
        y = 32 + 26 * j
        f.text(110, y + 17, f"wait {j + 1}", "dim", "end")
        for c in range(7):
            v = 1 if j + c >= 6 else 0
            f.rect(124 + 46 * c, y, 44, 24, "soft" if ahead == c else "box", 2)
            f.text(146 + 46 * c, y + 17, v)
    f.text(110, 236, "median", "", "end")
    for c, v in enumerate(chunk(5, 7)):
        f.text(146 + 46 * c, 236, int(v), "t-accent" if ahead in (None, c) else "dim")
    f.save(f"{S}/median-{i + 1}")

p = Plot((0, 24), (0, 10), "step", "cm left to the box", xticks=6, yticks=5)
p.series(list(enumerate(run(3)[0])), "second")
p.series(list(enumerate(run(8)[0])), "accent")
p.label(14, 5.6, "chunk of 3: stuck", "t-second")
p.label(17, 1, "chunk of 8", "t-accent")
p.save(f"{S}/pause")

for i in range(3):
    f = Fig(640, 210)
    for born in range(3):
        y = 36 + 40 * born
        f.text(96, y + 19, f"look {born + 1}", "dim", "end")
        for t in range(born, born + 4):
            f.rect(110 + 70 * t, y, 66, 28, "soft" if t == i else "box", 3) if born <= i else None
    for t in range(6):
        f.text(143 + 70 * t, 24, f"step {t}", "dim")
    n = i + 1
    f.text(320, 190, f"step {i}: average the {n} guess{'es' if n > 1 else ''} in its column", "t-accent")
    f.save(f"{S}/ensemble-{i + 1}")

K, STEPS = 10, 60
true = np.linspace(0, 60, STEPS + K)
rng = np.random.default_rng(3)
chunks = [true[t:t + K] + rng.normal(0, 1.0) for t in range(STEPS)]
whole = np.concatenate([chunks[t] for t in range(0, STEPS, K)])
ens = []
for t in range(STEPS):
    g = np.array([chunks[s][t - s] for s in range(max(0, t - K + 1), t + 1)])
    w = np.exp(-0.01 * np.arange(len(g)))
    ens.append(g @ w / w.sum())
p = Plot((0, 60), (-3, 3), "step", "degrees away from the smooth path", xticks=6, yticks=6)
p.series([(t, whole[t] - true[t]) for t in range(STEPS)], "second")
p.series([(t, ens[t] - true[t]) for t in range(STEPS)], "accent")
p.label(40, 2.2, "whole chunks", "t-second")
p.label(40, -2.2, "with ensemble", "t-accent")
p.save(f"{S}/smooth")

p = Plot((0, 24), (0, 10), "step", "cm left to the box", xticks=6, yticks=5)
p.series(list(enumerate(run(24, box_moves=True)[0])), "second")
p.series(list(enumerate(run(4, box_moves=True)[0])), "accent")
p.line(p.X(9), p.t, p.X(9), p.b, "line dash")
p.label(9.3, 9.3, "box moves", "dim")
p.label(13.6, 2.4, "chunk of 24", "t-second")
p.label(18, 6, "chunk of 4", "t-accent")
p.save(f"{S}/moved")

for i in range(3):
    f = Fig(640, 120)
    chain(f, 24, [("cameras, joints", "one moment"), ("encoder", "attention"), ("decoder", "attention"), ("chunk", "k target poses")],
          hot=((0,), (1,), (2, 3))[i])
    f.text(320, 108, "ACT when it is running (the training-only encoder is left out)", "dim")
    f.save(f"{S}/act-{i + 1}")


f = Fig(640, 300)
for y, d, name in [(20, 10, "start: 10 cm to go"), (112, 5, "5 cm to go: the demonstrator waits 6 steps"), (204, 0, "then 5 cm more: at the box")]:
    f.text(20, y + 8, name, "", "start")
    f.line(20, y + 66, 620, y + 66, "axis")
    x = 500 - 34 * d
    f.rect(x - 90, y + 28, 50, 22, "soft", 4)
    f.line(x - 40, y + 39, x - 20, y + 39, "line")
    f.path([(x, y + 24), (x - 20, y + 24), (x - 20, y + 54), (x, y + 54)], "accent")
    f.rect(500, y + 22, 40, 44, "box", 3)
    f.text(520, y + 48, "box", "dim")
f.save(f"{S}/hand")
