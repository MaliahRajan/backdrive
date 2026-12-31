import sys
from importlib import import_module
from pathlib import Path
import numpy as np
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

scalar, lqr, limits = import_module("01_scalar"), import_module("02_riccati"), import_module("05_limits")
thin = lambda t: t[::20]


def gain(max_torque=1.0, max_speed=2.0):
    return lqr.riccati(*lqr.model(), *lqr.weights(max_speed=max_speed, max_torque=max_torque))[0]


def angle(trace):
    return [(t, e + 0.5) for t, e in thin(trace)]


f = Fig(640, 220)
f.box(20, 20, 180, 56, "model", "Ad, Bd")
f.box(20, 144, 180, 56, "cost", "Q and R", "soft")
f.box(264, 82, 150, 56, "Riccati steps", "run once")
f.box(478, 82, 142, 56, "gain K", "u = −K x", "soft")
f.arrow(200, 48, 264, 96); f.arrow(200, 172, 264, 124); f.arrow(414, 110, 478, 110)
f.text(322, 172, "you choose the cost", "dim", "start")
f.save("lqr/pipeline")

p = Plot((0, 1), (0, 0.6), "time (s)", "angle (rad)", xticks=5, yticks=3)
p.hline(0.5)
for torque, cls in [(0.2, "line"), (1.0, "accent"), (5.0, "second")]:
    p.series(angle(limits.run(gain(torque), seconds=1.0)), cls)
p.label(0.6, 0.30, "thin: accept 0.2 N·m", "dim"); p.label(0.6, 0.23, "accept 1 N·m"); p.label(0.6, 0.16, "accept 5 N·m", "t-second")
p.save("lqr/weights")

p = Plot((0.2, 1.4), (1.4, 2.8), "fixed gain", "total cost from x = 1", xticks=6, yticks=4)
p.series([(k, scalar.total_cost(k)) for k in np.linspace(0.2, 1.4, 121) if scalar.total_cost(k) <= 2.8])
p.circle(p.X(0.618), p.Y(scalar.total_cost(0.618)), 5, "fill-accent")
p.label(0.618, 1.5, "lowest: 0.618", "t-accent", "middle")
p.save("lqr/scalar")

history = lqr.riccati(*lqr.model(), *lqr.weights())[2]
p = Plot((0, 40), (0, 10), "steps back from the end", "gain", xticks=4, yticks=5)
p.series([(n + 1, k[0]) for n, k in enumerate(history[:40])], "accent")
p.series([(n + 1, 10 * k[1]) for n, k in enumerate(history[:40])], "second")
p.label(28, 9.0, f"angle gain ends at {history[-1][0]:.2f}"); p.label(28, 5.8, f"10 × speed gain ends at {10 * history[-1][1]:.2f}", "t-second", "middle")
p.save("lqr/converge")

p = Plot((0, 1), (0, 0.8), "time (s)", "angle (rad)", xticks=5, yticks=4)
p.hline(0.5)
K = gain()
for k, cls in [((10, 0.2), "line"), ((10, 1.5), "second"), (K, "accent")]:
    p.series(angle(limits.run(k, seconds=1.0)), cls)
p.label(0.55, 0.3, "thin: PD, Kd 0.2", "dim"); p.label(0.55, 0.22, "PD, Kd 1.5", "t-second"); p.label(0.55, 0.14, "LQR")
p.save("lqr/compare")


def effort_and_error(K, seconds=8.0):
    Ad, Bd = lqr.model()
    x, err, effort = np.array([-0.5, 0.0]), 0.0, 0.0
    for _ in range(int(seconds / lqr.DT)):
        u = -(K[0] * x[0] + K[1] * x[1])
        err += x[0] ** 2 * lqr.DT
        effort += u * u * lqr.DT
        x = Ad @ x + Bd[:, 0] * u
    return effort, err


# Speed weight zero, so the cost holds only these two amounts and the curve is the best possible.
front = [effort_and_error(gain(t, max_speed=np.inf)) for t in np.geomspace(0.15, 8, 40)]
p = Plot((0, 1.6), (0, 0.04), "effort: sum of torque² × time", "error² × time", xticks=4, yticks=4)
p.series([pt for pt in front if pt[0] <= 1.6 and pt[1] <= 0.04])
for k, name, dx, dy in [((2, 0.2), "PD 2, 0.2", 0.035, -0.0008), ((5, 1.0), "PD 5, 1", 0.03, 0.001), ((10, 0.2), "PD 10, 0.2", 0.0, 0.0025)]:
    x, y = effort_and_error(k)
    assert x < 1.6 and y < 0.04, (name, x, y)
    p.circle(p.X(x), p.Y(y), 4.5, "fill-second"); p.label(x + dx, y + dy, name, "t-second")
p.label(0.6, 0.008, "LQR, many values of r", "t-accent")
p.save("lqr/front")


# Step-through 1: the price of one instant, then of a whole run.
Q, R = lqr.weights()
limit = [Q[0, 0] ** -0.5, Q[1, 1] ** -0.5, R[0, 0] ** -0.5]
names = [("angle error e", "rad"), ("speed", "rad/s"), ("torque u", "N·m")]


def instant(values, stage):
    f = Fig(640, 270)
    total = 0.0
    for i, (v, top, (name, unit)) in enumerate(zip(values, limit, names)):
        y = 40 + 62 * i
        price = (v / top) ** 2
        total += price
        f.text(150, y + 17, name, "", "end")
        f.rect(164, y, 220, 24, "box", 3)
        f.rect(164, y, 220 * v / top, 24, "soft", 3)
        f.text(164, y + 41, f"{v:g} of {top:g} {unit} accepted", "dim", "start")
        if stage >= 2:
            f.text(410, y + 17, f"({v:g} / {top:g})² = {price:.2f}", "t-accent", "start")
    f.text(164, 24, "how much of the limit is used", "dim", "start")
    if stage >= 2:
        f.text(410, 24, "price", "dim", "start")
    if stage >= 3:
        f.line(410, 222, 600, 222)
        f.text(410, 244, f"this instant: {total:.2f}", "t-accent", "start")
    return f


half = [0.05, 1.0, 0.5]
instant(half, 1).save("lqr/price-1")
instant(half, 2).save("lqr/price-2")
instant(half, 3).save("lqr/price-3")
instant([0.1, 1.0, 0.5], 3).save("lqr/price-4")

Ad, Bd = lqr.model()
K = gain()
x, prices = np.array([-0.5, 0.0]), []
for _ in range(400):
    u = -float(K @ x)
    prices.append(float(x @ Q @ x + R[0, 0] * u * u))
    x = Ad @ x + Bd[:, 0] * u
p = Plot((0, 30), (0, 50), "step of 10 ms", "price of each step", xticks=6, yticks=5)
for n, price in enumerate(prices[:30]):
    p.rect(round(p.X(n) + 2, 1), round(p.Y(price), 1), 14, round(p.b - p.Y(price), 1), "soft", 0)
p.label(9, 36, f"every bar added: {sum(prices):.0f}")
p.label(9, 31, "a run starting 0.5 rad short, the gain found for this arm", "dim")
p.save("lqr/price-5")


# Step-through 2: one state, worked from the end.
def backwards(shown):
    f = Fig(640, 230)
    P = [1.0]
    gains = [None]
    for _ in range(3):
        g = P[-1] / (scalar.r + P[-1])
        gains.append(g)
        P.append(scalar.q + P[-1] - P[-1] ** 2 / (scalar.r + P[-1]))
    titles = ["at the end", "1 step before", "2 steps before", "3 steps before"]
    for n in range(4):
        x = 484 - 156 * n
        known = n < shown
        f.rect(x, 44, 140, 86, "soft" if n == shown - 1 else "box")
        f.text(x + 70, 66, titles[n])
        f.text(x + 70, 92, f"P = {P[n]:.3f}" if known else "P = ?", "t-accent" if known else "dim")
        if n:
            f.text(x + 70, 116, f"gain {gains[n]:.3f}" if known else "gain ?", "" if known else "dim")
            f.arrow(x + 155, 87, x + 141, 87, "line", 5)
    f.text(320, 24, "cost-to-go = P × x²", "dim")
    f.arrow(560, 154, 80, 154, "line dash")
    f.text(320, 172, "the order of calculation: from the end towards now", "dim")
    n = shown - 1
    if n == 0:
        f.text(320, 210, "no nudge left, so the cost is just x²")
    else:
        old = P[n - 1]
        f.text(320, 200, f"gain = {old:.3f} / (1 + {old:.3f}) = {gains[n]:.3f}")
        f.text(320, 220, f"new P = 1 + {old:.3f} − {old:.3f}² / (1 + {old:.3f}) = {P[n]:.3f}")
    return f


for i in range(1, 5):
    backwards(i).save(f"lqr/backwards-{i}")
P = 1.0
for _ in range(100):
    P = scalar.q + P - P * P / (scalar.r + P)
pts, q = [], 1.0
for n in range(9):
    pts.append((n, q))
    q = scalar.q + q - q * q / (scalar.r + q)
pl = Plot((0, 8), (0, 2), "steps before the end", "P, the number in the cost-to-go", xticks=8, yticks=4)
pl.hline(P)
pl.series(pts)
for n, v in pts:
    pl.circle(pl.X(n), pl.Y(v), 4, "fill-accent")
pl.label(4, P + 0.13, f"settles at P = {P:.3f}, gain {P / (scalar.r + P):.3f}")
pl.save("lqr/backwards-5")


# Step-through 3: the same gain on arms that differ from the model.
def mismatch(name, words, **extra):
    p = Plot((0, 4), (-1.0, 2.0), "time (s)", "angle error (rad)", xticks=4, yticks=6)
    p.hline(0)
    trace = limits.run(K, **extra)
    p.series([(0, extra.get("start", -0.5))] + trace[::20], "accent")
    p.label(1.0, 1.65, words)
    p.save(f"lqr/mismatch-{name}")
    return trace


mismatch("1", "as designed")
mismatch("2", "torque limited to 1 N·m", limit=1.0)
t = mismatch("3", "twice the inertia", inertia=2 * lqr.J)
mismatch("4", "loop every 100 ms, torque limit 6 N·m", period=0.1, limit=6.0)
mismatch("5", "gravity, asked to hold level", start=0.0, gravity=True)

# The gravity the model left out: the arm asked to hold level, and where it comes to rest
import math as _m
K = gain()
rest = limits.run(K, start=0.0, seconds=8.0, gravity=True)[-1][1]
f = Fig(640, 210)
x, y, length = 170, 80, 260
f.rect(x - 30, y + 10, 60, 110, "soft", 6)
f.line(x, y, x + 320, y, "line dash")
f.text(x + 330, y + 4, "asked: level", "dim", "start")
ex, ey = x + length * _m.cos(rest), y - length * _m.sin(rest)
f.line(x, y, ex, ey, "accent")
f.circle(x, y, 10, "box").circle(ex, ey, 17, "fill-accent")
f.arrow(ex, ey + 22, ex, ey + 80, "second")
f.text(ex + 10, ey + 65, "gravity", "t-second", "start")
f.text(x + 160, 190, f"rests {abs(_m.degrees(rest)):.1f} deg low", "dim")
f.save("lqr/sag")
