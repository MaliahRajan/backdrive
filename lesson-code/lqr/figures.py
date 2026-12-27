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
