import sys
from pathlib import Path
here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / "_lib"))
sys.path.insert(0, str(here))
from svg import Plot
import numpy as np
from _data import cost, reading, true, u

sys.dont_write_bytecode = True


def base(y=reading):
    p = Plot((0, 6), (0, 6), "true distance (10 cm units)", "reading", xticks=6, yticks=6)
    for x, v in zip(true, y):
        p.circle(p.X(x), p.Y(v), 5, "fill-ink")
    return p


def line(p, a, c, cls="accent"):
    p.series([(x, a * (x - 3) + c) for x in (0.6, 5.4)], cls)


base().save("least-squares/data")

for i, (a, c, say) in enumerate([(1.0, 3.0, "a guess: a = 1.0, c = 3.0"), (1.0, 3.0, "a miss for each reading"), (1.0, 3.0, f"sum of squares {cost(1.0, 3.0):.4f}"), (1.0, 3.2, f"raise c to 3.2: {cost(1.0, 3.2):.4f}")], 1):
    p = base()
    line(p, a, c)
    if i in (2, 3):
        for x, v, ui in zip(true, reading, u):
            fit = a * ui + c
            if i == 2:
                p.line(p.X(x), p.Y(v), p.X(x), p.Y(fit), "second")
            else:
                side = p.X(x) - p.X(x - (v - fit) * 1.0)
                h = p.Y(fit) - p.Y(v)
                p.rect(p.X(x), p.Y(v), abs(h), abs(h), "soft", 0)
    p.label(0.3, 5.3, say)
    p.save(f"least-squares/miss-{i}")

# Cost against the slope alone, with c at its best.
best_a = float(np.sum(u * reading) / np.sum(u ** 2))
best_c = float(np.mean(reading))


def bowl():
    p = Plot((0.4, 1.6), (0, 4), "slope a (c held at its best)", "cost", xticks=6, yticks=4)
    p.series([(0.4 + i / 100, cost(0.4 + i / 100, best_c)) for i in range(121)], "line")
    return p


p = bowl()
p.circle(p.X(best_a), p.Y(cost(best_a, best_c)), 6, "fill-accent")
p.label(best_a, 0.45, "bottom", "t-accent", "middle")
p.save("least-squares/bowl")

for i, (rate, n, say) in enumerate([(0.02, 0, "start at a = 0.5"), (0.02, 1, "one step of size 0.02"), (0.02, 4, "four steps of size 0.02"), (0.11, 1, "one step of size 0.11: higher than before")], 1):
    p = bowl()
    a, seen = 0.5, [0.5]
    for _ in range(n):
        a -= rate * float(np.sum(2 * (a * u + best_c - reading) * u))
        seen.append(a)
    pts = [(x, float(cost(x, best_c))) for x in seen]
    if n:
        p.series(pts, "second" if rate > 0.1 else "accent")
    for x, y in pts:
        if 0.4 <= x <= 1.61 and y <= 4:
            p.circle(p.X(x), p.Y(y), 5, "fill-accent")
    p.label(1.0, 3.6, say, "t-accent", "middle")
    p.save(f"least-squares/down-{i}")

bad = reading.copy()
bad[4] = 2.0
A = np.array([u, np.ones(5)]).T
a2, c2 = np.linalg.lstsq(A, bad, rcond=None)[0]
for i in range(1, 4):
    p = base(reading if i == 1 else bad)
    line(p, best_a, best_c, "accent" if i < 3 else "line dash")
    if i == 3:
        line(p, a2, c2, "second")
    p.label(0.3, 5.3, ["five good readings", "the last echo is wrong", "the line is dragged towards it"][i - 1])
    p.save(f"least-squares/outlier-{i}")


def f(x):
    return x ** 4 - 2 * x ** 2 + 0.3 * x


p = Plot((-1.6, 1.6), (-2, 2), "x", "cost", xticks=4, yticks=4)
p.series([(x / 100, f(x / 100)) for x in range(-160, 161)], "line")
for x, say, cls, dy in [(-1.036, "lowest: x = -1.04", "t-accent", -1.75), (0.960, "local: x = 0.96", "t-second", -1.15)]:
    p.circle(p.X(x), p.Y(f(x)), 6, "fill-accent")
    p.label(x, dy, say, cls, "middle")
p.save("least-squares/valleys")
