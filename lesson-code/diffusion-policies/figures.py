import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain  # noqa: E402

import numpy as np

from _diff import T, add_noise, demos, denoise, sample, signal_share

S = "diffusion-policies"
rng = np.random.default_rng(5)
clean = demos(5)[rng.integers(0, 10, 200)]
noise = rng.normal(0, 1, (200, 1))

# Noising: where 200 demonstrated actions land at three noise levels.
for i, t in enumerate([0, 30, 100]):
    values = add_noise(clean, noise, t)[:, 0]
    counts, edges = np.histogram(values, bins=30, range=(-3, 3))
    f = Fig(640, 230)
    X = lambda a: 320 + 95 * a
    for c, lo in zip(counts, edges[:-1]):
        if c:
            h = 150 * c / 110
            f.rect(round(X(lo), 1), round(180 - h, 1), 17, round(h, 1), "soft", 2)
    f.line(30, 180, 610, 180)
    for a in [-3, -2, -1, 0, 1, 2, 3]:
        f.text(X(a), 198, a, "dim")
    f.text(320, 220, f"noise level {t}: {signal_share(t):.2f} of the clean action is left", "t-accent")
    f.save(f"{S}/noising-{i + 1}")

p = Plot((0, 100), (0, 1), "noise level", "share of the clean action left", xticks=5, yticks=4)
p.series([(t, signal_share(t)) for t in range(T + 1)], "accent")
p.save(f"{S}/schedule")

# The best guess of the clean action against the noisy one, at three levels.
p = Plot((-2, 2), (-1.5, 1.5), "noisy action", "best guess of the clean one", xticks=4, yticks=6)
xs = np.linspace(-2, 2, 161)[:, None]
for t, cls in [(100, "line dash"), (60, "second"), (20, "accent")]:
    p.series(list(zip(xs[:, 0], denoise(xs, demos(5), t)[:, 0])), cls)
p.label(-1.9, 0.14, "level 100", "dim")
p.label(0.75, 0.3, "level 60", "t-second")
p.label(0.3, 1.2, "level 20", "t-accent", "end")
p.save(f"{S}/guess")

# Twenty samples on their way from noise to actions, ten steps.
start = np.random.default_rng(1).normal(0, 1, (20, 1))
stages = np.hstack(sample(start, demos(5), 10))
for i, upto in enumerate([0, 4, 7, 10]):
    p = Plot((0, 10), (-2, 2), "denoising step", "action", xticks=5, yticks=4)
    p.rect(p.l, p.Y(0.5), p.r - p.l, p.Y(-0.5) - p.Y(0.5), "soft", 0)
    p.text(p.r - 8, p.Y(1.7), "shaded band: the post", "dim", "end")
    for row in stages:
        if upto:
            p.series([(k, row[k]) for k in range(upto + 1)], "accent")
        p.circle(p.X(upto), p.Y(min(max(row[upto], -2), 2)), 3, "fill-ink")
    p.save(f"{S}/denoise-{i + 1}")

# Paths denoised together against one step at a time.
left, right = -np.ones(8), np.ones(8)
paths = np.array([left] * 5 + [right] * 5)
noise8 = np.random.default_rng(4).normal(0, 1, (6, 8))
together = sample(noise8, paths, 10)[-1]
alone = np.hstack([sample(noise8[:, i:i + 1], paths[:, i:i + 1], 10)[-1] for i in range(8)])
f = Fig(640, 270)
for x0, rows, title in [(30, together, "eight moves denoised together"), (350, alone, "each move on its own")]:
    f.text(x0 + 130, 22, title)
    f.line(x0 + 130, 40, x0 + 130, 236, "line dash")
    f.text(x0 + 30, 258, "left", "dim")
    f.text(x0 + 230, 258, "right", "dim")
    for row, cls in zip(rows[1:3], ["accent", "second"]):
        f.path([(x0 + 130 + 100 * v, 46 + 26 * k) for k, v in enumerate(row)], cls)
f.text(320, 140, "time runs down", "dim")
f.save(f"{S}/together")

for i, begin in enumerate([0, 8, 16]):
    f = Fig(640, 190)
    for look in range(i + 1):
        y = 30 + 40 * look
        first = 8 * look
        f.text(78, y + 18, f"look {look + 1}", "dim", "end")
        for k in range(16):
            f.rect(90 + 17 * (first + k), y, 15, 26, "soft" if k < 8 else "box", 2)
    f.text(320, 168, "shaded: the 8 moves that are carried out; open: the 8 that are dropped", "dim")
    f.text(320, 20, f"steps {begin} to {begin + 15} predicted at step {begin}", "t-accent")
    f.save(f"{S}/receding-{i + 1}")


def limb(f, pts, cls="accent", width=9):
    """A robot arm seen from the side or above: thick links with round joints."""
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        f.raw(f'<line class="{cls}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke-width:{width}"/>')
    for x, y in pts[:-1]:
        f.circle(x, y, 8, "box")
    f.circle(pts[-1][0], pts[-1][1], 7, "fill-ink")


from math import pi, sin

f = Fig(640, 340)
f.rect(296, 14, 48, 30, "box", 4).text(368, 34, "box", "", "start")
f.circle(320, 140, 40, "soft")
f.text(320, 145, "post")
for side in (-1, 1):
    f.path([(320 + side * 100 * sin(pi * s / 30), 260 - s * 7) for s in range(31)], "accent")
f.line(320, 260, 320, 182, "second")
f.line(310, 172, 330, 190, "second").line(330, 172, 310, 190, "second")
limb(f, [(400, 318), (380, 262), (320, 260)])
f.text(206, 140, "pass left", "t-accent", "end").text(434, 140, "pass right", "t-accent", "start")
f.text(306, 224, "the average", "dim", "end")
f.text(420, 322, "arm, seen from above", "dim", "start")
f.save(f"{S}/post")
