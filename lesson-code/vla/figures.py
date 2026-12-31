import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain  # noqa: E402

import numpy as np

from _vla import ROBOT, TEXT, from_token, shares, to_token, train

S = "vla"

for i, say in enumerate(["in: camera pictures, a sentence, joint positions", "one large network relates them by attention",
                         "out: the next actions for the robot"]):
    f = Fig(640, 130)
    chain(f, 24, [("pictures, words", "and joints"), ("large model", "transformer"), ("actions", "a chunk")], hot=(i,))
    f.text(320, 112, say, "t-accent")
    f.save(f"{S}/pipe-{i + 1}")

f = Fig(640, 260)
for x0, table, title in [(20, ROBOT, "own slot for each word"), (340, TEXT, "vectors borrowed from text")]:
    f.text(x0 + 140, 22, title)
    p = shares(train(table), "scarlet", table)
    for k, (name, v) in enumerate(zip(["red", "green", "blue"], p)):
        y = 44 + 56 * k
        f.text(x0 + 50, y + 22, name, "", "end")
        f.rect(x0 + 62, y, max(round(float(v) * 180, 1), 2), 34, "soft", 3)
        f.text(x0 + 68 + float(v) * 180, y + 22, f"{v:.2f}", "dim", "start")
f.text(320, 240, "share of attention for each block when told: scarlet", "dim")
f.save(f"{S}/scarlet")

p = Plot((-20, 20), (-20, 20), "position wanted, cm", "position sent, cm", xticks=8, yticks=8)
xs = np.linspace(-20, 20, 801)
p.series([(x, x) for x in xs], "line dash")
p.series([(x, from_token(to_token(x, 8), 8)) for x in xs], "accent")
p.label(5, -8, "8 bins", "t-accent")
p.label(-9, -16, "dashed: no rounding", "dim")
p.save(f"{S}/bins")

N = 50
t = np.linspace(0, 1, N)
chunk = 20 * (3 * t**2 - 2 * t**3)
waves = np.cos(np.pi / N * (np.arange(N) + 0.5) * np.arange(N)[:, None]) * np.sqrt(2 / N)
waves[0] /= np.sqrt(2)
kept = np.round(waves @ chunk)
for i, n in enumerate([0, 1, 2]):
    p = Plot((0, 50), (-5, 25), "step", "cm", xticks=5, yticks=6)
    p.series(list(enumerate(chunk)), "line dash")
    if n:
        p.series(list(enumerate(waves[:n].T @ kept[:n])), "accent")
        p.label(30, 2, f"rebuilt from {n} wave{'s' if n > 1 else ''}", "t-accent")
    p.label(30, -2, "dashed: the chunk", "dim")
    p.save(f"{S}/waves-{i + 1}")

actions = np.array([-1.1, -1.0, -0.9, 0.9, 1.0, 1.1])
x = np.random.default_rng(1).normal(0, 1, 20)
path = [x.copy()]
for i in range(10):
    tau = i / 10
    score = -(x[:, None] - tau * actions) ** 2 / (2 * (1 - tau) ** 2)
    w = np.exp(score - score.max(1, keepdims=True))
    w /= w.sum(1, keepdims=True)
    x = x + (w @ actions - x) / (1 - tau) / 10
    path.append(x.copy())
path = np.array(path)
for i, upto in enumerate([0, 5, 10]):
    p = Plot((0, 10), (-2, 2), "step (time 0 to 1)", "action", xticks=5, yticks=4)
    for j in range(20):
        if upto:
            p.series(list(enumerate(path[: upto + 1, j])), "accent")
        p.circle(p.X(upto), p.Y(path[upto, j]), 3, "fill-ink")
    p.save(f"{S}/flow-{i + 1}")


def limb(f, pts, cls="accent", width=9):
    """A robot arm seen from the side or above: thick links with round joints."""
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        f.raw(f'<line class="{cls}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke-width:{width}"/>')
    for x, y in pts[:-1]:
        f.circle(x, y, 8, "box")
    f.circle(pts[-1][0], pts[-1][1], 7, "fill-ink")


from _vla import BLOCKS

f = Fig(640, 300)
X = lambda cm: 320 + 13 * cm
f.line(30, 240, 610, 240, "line")
for cm, name in zip(BLOCKS, ["red", "green", "blue"]):
    f.rect(X(cm) - 18, 204, 36, 36, "box", 4)
    f.text(X(cm), 262, f"{name} block")
    f.text(X(cm), 282, f"{cm:g} cm", "dim")
f.rect(292, 214, 56, 26, "soft", 5)
limb(f, [(320, 214), (300, 120), (X(BLOCKS[1]), 178)])
f.rect(360, 30, 250, 44, "box", 12)
f.text(485, 57, "“reach for the green block”")
f.save(f"{S}/blocks")
