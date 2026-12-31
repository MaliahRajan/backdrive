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
f3.label(0.26, 0.62, "first plan", "dim"); f3.label(0.47, 0.3, "plan after knock", "t-second"); f3.label(0.62, 1.08, "what happened")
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


# Step-through 1: plan, send one torque, plan again.
def replan(name, k_now, x, sent, words, planned=True):
    """Angle so far and the plan made at step k_now, with the planned torques underneath."""
    f = Plot((0, 1.0), (0, 1.2), "", "angle (rad)", h=250, xticks=5, yticks=4)
    f.h = 390
    f.hline(1.0)
    f.series(sent, "accent")
    u = planner.solve(x)[0]
    ahead = [(k_now * T, x[0] + 1)] + timed(m.predict(x, u)[:, 0] + 1, k_now * T)
    if planned:
        f.series(ahead, "second dash")
    f.circle(f.X(k_now * T), f.Y(x[0] + 1), 5, "fill-accent")
    mid = 320
    f.line(f.l, mid, f.r, mid, "axis")
    f.text(f.l - 8, mid + 4, "0", "dim", "end")
    f.text(f.l - 8, mid - 36, "0.2", "dim", "end"); f.text(f.l - 8, mid + 44, "−0.2", "dim", "end")
    f.text(f.l + 6, 268, "planned torques (N·m)", "dim", "start")
    if planned:
        for i, v in enumerate(u):
            left = f.X((k_now + i) * T)
            height = abs(v) / 0.2 * 40
            f.rect(round(left + 1, 1), round(mid - height if v > 0 else mid, 1), 9, round(height, 1),
                   "fill-accent" if i == 0 else "soft", 0)
    f.text(348, 383, words, "dim")
    f.save(f"mpc/replan-{name}")
    return u


x0 = m.START.copy()
u0 = replan("1", 0, x0, [(0, 0.0)], "measured at 0 s: 1 rad short, at rest")
x1 = m.A @ x0 + m.B * u0[0]
replan("2", 1, x1, [(0, 0.0), (T, x1[0] + 1)], "0.02 s later: measure again, plan 25 torques again")
x, sent = m.START.copy(), [(0, 0.0)]
for k in range(12):
    x = m.A @ x + m.B * planner.solve(x)[0][0]
    sent.append(((k + 1) * T, x[0] + 1))
replan("3", 12, x, sent, f"at {12 * T:.2f} s the joint is moving at {x[1]:.2f} rad/s")
knocked = x + np.array([0.0, -2.0])
replan("4", 12, knocked, sent, f"knocked: speed drops to {knocked[1]:.2f} rad/s, and the next plan starts there")
x = knocked
for k in range(12, 40):
    x = m.A @ x + m.B * planner.solve(x)[0][0]
    sent.append(((k + 1) * T, x[0] + 1))
    if k == 23:
        replan("5", 24, x, list(sent), "twelve plans later, following the joint as it really moves")


# Step-through 2: when each controller starts to brake.
def brake_time(rows):
    return next(t - T for t, _, _, v in rows if v < 0)


def race(name, upto, words, speed_limit=False):
    f = Plot((0, 1.2), (0, 3 if speed_limit else 1.2), "", "speed (rad/s)" if speed_limit else "angle (rad)",
             h=240, xticks=6, yticks=3 if speed_limit else 4)
    f.h = 390
    f.hline(2.0 if speed_limit else 1.0)
    column = 2 if speed_limit else 1
    pair = [(mpc, "second"), (slow, "accent")] if speed_limit else [(clip, "second"), (mpc, "accent")]
    mid = 310
    f.line(f.l, mid, f.r, mid, "axis")
    f.text(f.l - 8, mid + 4, "0", "dim", "end")
    f.text(f.l - 8, mid - 36, "0.2", "dim", "end"); f.text(f.l - 8, mid + 44, "−0.2", "dim", "end")
    f.text(f.l + 6, 258, "torque (N·m)", "dim", "start")
    for rows, cls in pair:
        f.series([(0, 0)] + [(row[0], row[column]) for row in rows if row[0] <= upto + 1e-9], cls)
        f.path([(f.X(a), mid - v / 0.2 * 40) for t, _, _, v in rows if t <= upto + 1e-9 for a in (t - T, t)], cls)
    keys = ("MPC, no speed limit", "MPC, 2 rad/s limit") if speed_limit else ("clipped LQR", "MPC")
    colours = ("t-second", "t-accent")
    for i, (key, c) in enumerate(zip(keys, colours)):
        f.text(f.l + 12, 58 + 17 * i - (14 if speed_limit else 0), key, c, "start")
    f.text(348, 383, words, "dim")
    f.save(f"mpc/race-{name}")


b_mpc, b_lqr = brake_time(mpc), brake_time(clip)
race("1", min(b_mpc, b_lqr), "both push with all the motor has")
race("2", b_mpc + T, f"MPC starts braking at {b_mpc:.2f} s; clipped LQR is still pushing")
race("3", b_lqr + T, f"clipped LQR starts braking at {b_lqr:.2f} s")
race("4", 1.2, f"overshoot: clipped LQR {loop.measures(clip)[0]:.1f}%, MPC {loop.measures(mpc)[0]:.1f}%")
race("5", 1.2, "a speed limit added to the plan: the torque eases off to hold 2 rad/s", True)


# Step-through 3: a knock that no plan can satisfy.
speeds = [3.0]
while speeds[-1] > 2.0:
    speeds.append(m.A[1, 1] * speeds[-1] - m.B[1] * 0.2)


def knock(name, shown, words, allowed=False):
    f = Plot((0, 5), (0, 3.5), "periods of 20 ms after the knock", "speed (rad/s)", xticks=5, yticks=7)
    f.h = 350
    f.hline(2.0)
    f.label(0.1, 1.82, "limit 2 rad/s", "dim")
    f.series(list(enumerate(speeds[:shown])), "accent")
    for k, s in enumerate(speeds[:shown]):
        f.circle(f.X(k), f.Y(s), 5, "fill-ink" if s > 2 else "fill-accent")
        f.label(k + 0.08, s + 0.14, f"{s:.2f}")
    f.text(348, 342, words, "dim")
    f.save(f"mpc/knock-{name}")


knock("1", 1, "the knock leaves the joint at 3 rad/s")
knock("2", 2, "the hardest braking the motor has still ends above the limit")
knock("3", 2, "every plan breaks the limit at its first step: infeasible")
knock("4", len(speeds), "limit made soft: the excess is priced, and full braking is a valid plan")

# One plan as arm positions: where the model says each torque of "push all the way" leaves the joint
import math as _m
states = m.predict(m.START, m.PLANS["push all the way"])
f = Fig(640, 260)
x, y, length = 180, 220, 210
f.line(x - 60, y + 22, x + 330, y + 22, "axis")
f.rect(x - 26, y - 4, 52, 26, "soft", 6)


def _tip(a, r=length):
    return x + r * _m.cos(a), y - r * _m.sin(a)


f.line(x, y, *_tip(1.0), "line dash")
f.text(*_tip(1.0, length + 14), "target", "dim")
for k in [4, 9, 14, 19, 24]:
    a = 1.0 + states[k][0]
    f.line(x, y, *_tip(a), "line")
    f.circle(*_tip(a), 6, "box")
    if k in (14, 19, 24):
        f.text(*_tip(a, length + 26), f"{(k + 1) * T:.1f} s", "dim")
f.line(x, y, *_tip(0.0), "accent")
f.circle(*_tip(0.0), 13, "fill-accent")
f.circle(x, y, 9, "box")
f.text(x + length + 24, y + 4, "now", "t-accent", "start")
f.text(480, 60, "25 planned pushes,", "dim")
f.text(480, 80, "half a second ahead", "dim")
f.save("mpc/lookahead")
