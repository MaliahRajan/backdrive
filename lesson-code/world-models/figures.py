import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain  # noqa: E402

import numpy as np

from _world import best, drive, features, fit, model, real, record

S = "world-models"
gentle, hard = fit(record(2)), fit(record(8))

for name, size, w in [("gentle", 2, gentle), ("hard", 8, hard)]:
    p = Plot((-8, 8), (-8, 8), "push asked", "change of speed each second", xticks=8, yticks=4)
    rows, change = record(size, n=120)
    for (u, v, *_), c in zip(rows, change):
        p.circle(p.X(u), p.Y(c + 0.5 * v), 2, "fill-ink")
    us = np.linspace(-8, 8, 161)
    p.series([(u, float(features(u, 0)[0] @ w)) for u in us], "accent")
    p.series([(u, np.clip(u, -3, 3)) for u in us], "line dash")
    p.label(1, -5, f"blue: model from {name} pushes", "t-accent")
    p.label(1, -6.4, "dashed: the real motor", "dim")
    p.save(f"{S}/fit-{name}")

for i, (say, hot) in enumerate([("the state now and the action chosen", (0,)), ("the model works out the next state", (1,)),
                                ("that becomes the state now, and round again", (2,))]):
    f = Fig(640, 130)
    chain(f, 24, [("state, action", "now"), ("world model", "learned"), ("next state", "predicted")], hot=hot)
    f.text(320, 112, say, "t-accent")
    f.save(f"{S}/step-{i + 1}")

for i, gains in enumerate([(4, 2), (16, 8), (64, 8)]):
    p = Plot((0, 3), (0, 1.5), "seconds", "position in metres", xticks=6, yticks=3)
    p.hline(1)
    p.series([(k * 0.05, x) for k, x in enumerate(drive(model(gentle), *gains)[0])], "second")
    p.series([(k * 0.05, x) for k, x in enumerate(drive(real, *gains)[0])], "accent")
    p.label(1.6, 0.5, f"kp {gains[0]}, kd {gains[1]}", "dim")
    p.save(f"{S}/bolder-{i + 1}")

for name, w, gains in [("dream-hard", hard, (64, 8))]:
    p = Plot((0, 3), (0, 1.5), "seconds", "position in metres", xticks=6, yticks=3)
    a, b = drive(model(w), *gains)[0], drive(real, *gains)[0]
    p.hline(1)
    p.series([(k * 0.05, x) for k, x in enumerate(a)], "second")
    p.series([(k * 0.05, x) for k, x in enumerate(b)], "accent")
    p.label(1.6, 0.6, "orange: in the model", "t-second")
    p.label(1.6, 0.45, "blue: on the cart", "t-accent")
    p.save(f"{S}/{name}")

rows, change = record(2)
for turn in range(1, 4):
    w = fit((rows, change))
    kp, kd = best(model(w))
    a, b = drive(model(w), kp, kd)[0], drive(real, kp, kd)[0]
    p = Plot((0, 3), (0, 1.5), "seconds", "position in metres", xticks=6, yticks=3)
    p.hline(1)
    p.series([(k * 0.05, x) for k, x in enumerate(a)], "second")
    p.series([(k * 0.05, x) for k, x in enumerate(b)], "accent")
    p.label(1.4, 0.5, f"round {turn}: kp {kp}, kd {kd}", "dim")
    p.save(f"{S}/loop-{turn}")
    x = v = 0.0
    seen_u, seen_v, seen_c = [], [], []
    for _ in range(60):
        u = kp * (1 - x) - kd * v
        x, nv = real(x, v, u)
        seen_u.append(u)
        seen_v.append(v)
        seen_c.append((nv - v) / 0.05)
        v = nv
    rows = np.vstack([rows, features(seen_u, seen_v)])
    change = np.concatenate([change, seen_c])


f = Fig(640, 220)
f.line(30, 170, 610, 170, "line")
f.rect(100, 100, 120, 46, "soft", 8).circle(128, 156, 14, "box").circle(192, 156, 14, "box")
f.text(160, 128, "cart")
f.arrow(30, 123, 96, 123, "accent")
f.text(30, 96, "motor push", "t-accent", "start")
f.line(500, 70, 500, 170, "line dash")
f.path([(500, 70), (540, 84), (500, 98)], "accent")
f.text(500, 58, "the mark")
f.line(160, 196, 500, 196, "line").line(160, 188, 160, 204, "line").line(500, 188, 500, 204, "line")
f.text(330, 214, "1 m", "dim")
f.save(f"{S}/cart")
