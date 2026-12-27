import sys
from importlib import import_module
from pathlib import Path

import numpy as np

sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

m, p, loop, real = (import_module(n) for n in ["01_predict", "02_plan", "03_loop", "05_reality"])
T = m.T


def timed(values, start=0.0):
    return [(start + (i + 1) * T, v) for i, v in enumerate(values)]


def angle(rows):
    return [(0, 0)] + [(t, a) for t, a, _, _ in rows]


# 1. The loop: state in, plan made, first torque out.
f = Fig(640, 230)
f.box(16, 60, 132, 56, "read state", "angle, speed")
f.box(196, 44, 196, 88, "plan N torques", "model + cost + limits", "soft")
f.box(440, 60, 120, 56, "send the first", "drop the rest")
f.arrow(148, 88, 196, 88); f.arrow(392, 88, 440, 88)
f.path([(500, 116), (500, 180), (82, 180)], "line"); f.arrow(82, 180, 82, 118)
f.text(292, 200, "wait one period, then plan again from where the joint really is", "dim")
f.save("mpc/loop")

# 2. Three candidate plans and where each one leads.
p2 = Plot((0, 0.5), (-1.5, 0.5), "time ahead (s)", "angle from target (rad)", xticks=5, yticks=4)
p2.hline(0)
for (name, plan), cls in zip(m.PLANS.items(), ["line", "accent", "second"]):
    p2.series([(0, -1.0)] + timed(m.predict(m.START, plan)[:, 0]), cls)
p2.label(0.34, -0.92, "do nothing", "dim"); p2.label(0.27, -0.22, "push all the way"); p2.label(0.35, -0.72, "push, then brake", "t-second")
p2.save("mpc/plans")

# 3. Receding horizon: the joint is knocked, and the next plan accounts for it.
planner = p.Planner()
x, path, plans = m.START.copy(), [(0, 0.0)], {}
for k in range(40):
    if k == 12:
        x = x + np.array([0.0, -2.0])  # a knock
    u = planner.solve(x)[0]
    if k in (0, 12):
        plans[k] = [(k * T, x[0] + 1)] + timed(m.predict(x, u)[:, 0] + 1, k * T)
    x = m.A @ x + m.B * u[0]
    path.append(((k + 1) * T, x[0] + 1))
f3 = Plot((0, 0.8), (0, 1.2), "time (s)", "angle (rad)", xticks=4, yticks=4)
f3.hline(1.0)
f3.series(path, "accent"); f3.series(plans[0], "line dash"); f3.series(plans[12], "second dash")
f3.line(f3.X(0.24), f3.Y(0.02), f3.X(0.24), f3.Y(0.25), "line"); f3.label(0.25, 0.08, "knock", "dim")
f3.label(0.26, 0.62, "first plan", "dim"); f3.label(0.47, 0.3, "plan after knock (dashed)", "t-second"); f3.label(0.62, 1.08, "what happened")
f3.save("mpc/receding")

# 4 and 5. The same move by clipped LQR and by MPC.
clip, mpc, slow = loop.run(), loop.run(p.Planner()), loop.run(p.Planner(speed=2.0))
a = Plot((0, 1.6), (0, 1.2), "time (s)", "angle (rad)", xticks=4, yticks=4)
a.hline(1.0)
a.series([v for v in angle(clip) if v[0] <= 1.6], "second"); a.series([v for v in angle(mpc) if v[0] <= 1.6], "accent")
a.label(0.62, 1.13, "clipped LQR", "t-second"); a.label(0.66, 0.89, "MPC")
a.save("mpc/angle")

u = Plot((0, 1.0), (-0.3, 0.3), "time (s)", "torque (N·m)", xticks=5, yticks=6)
for level in (0.2, -0.2):
    u.hline(level)
steps = lambda rows: [q for t, _, _, v in rows if t <= 1.0 for q in ((t - T, v), (t, v))]
u.series(steps(clip), "second"); u.series(steps(mpc), "accent")
u.label(0.6, 0.23, "torque limit", "dim"); u.label(0.6, 0.11, "clipped LQR", "t-second"); u.label(0.36, -0.12, "MPC")
u.save("mpc/torque")

v = Plot((0, 1.2), (-1, 4), "time (s)", "speed (rad/s)", xticks=4, yticks=5)
v.hline(2.0)
for rows, cls in [(mpc, "second"), (slow, "accent")]:
    v.series([(0, 0)] + [(t, w) for t, _, w, _ in rows if t <= 1.2], cls)
v.label(0.9, 2.15, "speed limit", "dim"); v.label(0.5, 2.7, "no speed limit", "t-second"); v.label(0.22, 1.15, "limit in the plan")
v.save("mpc/speed")

# 6. Horizon length, without the terminal cost.
h = Plot((0, 1.4), (0, 1.2), "time (s)", "angle (rad)", xticks=7, yticks=4)
h.hline(1.0)
for N, cls in [(3, "second"), (8, "line"), (25, "accent")]:
    h.series([q for q in angle(loop.run(p.Planner(N=N, terminal=False))) if q[0] <= 1.4], cls)
h.label(0.5, 1.15, "N = 3", "t-second"); h.label(0.8, 1.1, "N = 8", "dim"); h.label(0.62, 0.88, "N = 25")
h.save("mpc/horizon")

# 7. An unmodelled load, with and without an estimate of it.
d = Plot((0.8, 2.0), (0.9, 1.04), "time (s)", "angle (rad)", xticks=6, yticks=7)
d.hline(1.0)
for estimate, cls in [(False, "second"), (True, "accent")]:
    d.series([q for q in timed(real.loaded(estimate)[0]) if 0.8 <= q[0] <= 2 and q[1] >= 0.9], cls)
d.label(1.2, 0.975, "no estimate: stays short", "t-second"); d.label(1.2, 1.015, "load estimated")
d.save("mpc/load")
