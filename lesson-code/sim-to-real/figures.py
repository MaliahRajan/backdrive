import sys
from importlib import import_module
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain
from _rig import ROBOT, SIM, run


def chart(name, xlim, ylim, xlabel, ylabel, series, legend, xticks=5, yticks=4, target=None):
    p = Plot(xlim, ylim, xlabel, ylabel, h=300, xticks=xticks, yticks=yticks)
    if target is not None:
        p.hline(target)
    for points, cls in series:
        p.series(points, cls)
    p.items = ['<g transform="translate(0,26)">', *p.items, "</g>"]
    p.h += 26
    for i, (words, cls) in enumerate(legend):
        x = 64 + i * 190
        p.line(x, 16, x + 24, 16, cls)
        p.text(x + 30, 20, words, "dim", "start")
    p.save(name)


def pts(world, name, closed=False):
    return [(i * 0.005, a) for i, a in enumerate(run(world, name, closed))]


def fitted(delay, scale, friction):
    return dict(SIM, delay=delay, scale=scale, friction=friction)


BOTH = [('"robot" (blue)', "accent"), ("simulator (orange)", "second")]
for n, series in enumerate([[(pts(ROBOT, "quick"), "accent")],
                            [(pts(ROBOT, "quick"), "accent"), (pts(SIM, "quick"), "second")]], 1):
    chart(f"sim-to-real/replay-{n}", (0, 4), (-1.2, 1.2), "seconds", "angle, rad", series, BOTH[:n], 4)
chart("sim-to-real/replay-3", (0, 4), (-1.2, 1.2), "seconds", "angle, rad",
      [(pts(ROBOT, "quick", True), "accent"), (pts(SIM, "quick", True), "second")], BOTH, 4)

for n, (delay, scale, friction) in enumerate([(65, 1.0, 0.0), (0, 0.7, 0.0), (40, 0.8, 0.06)], 1):
    chart(f"sim-to-real/fit-{n}", (0, 4), (-1.2, 1.2), "seconds", "angle, rad",
          [(pts(ROBOT, "quick"), "accent"), (pts(fitted(delay, scale, friction), "quick"), "second")], BOTH, 4)

best = import_module("02_fit").best
chart("sim-to-real/prove", (0, 4), (-2, 2), "seconds", "angle, rad",
      [(pts(ROBOT, "new"), "accent"), (pts(fitted(40, 0.8, 0.06), "new"), "second"),
       (pts(fitted(15, 0.85, 0.08), "new"), "line dash")],
      [('"robot" (blue)', "accent"), ("fit: quick (orange)", "second"), ("fit: slow (dashed)", "line dash")], 4)

f = Fig(640, 150)
chain(f, 20, [("sensor", "reads"), ("computer", "decides"), ("link", "carries"), ("motor", "builds torque")])
f.text(320, 108, "each box takes time: the delays add up", "dim")
f.arrow(20, 128, 620, 128)
f.save("sim-to-real/chain")

stages = [("replay", "in software"), ("supported", "feet off floor"), ("low limits", "slow, weak"), ("free", "step by step")]
for n in range(1, 5):
    f = Fig(640, 110)
    chain(f, 14, stages, (n - 1,))
    f.text(320, 98, "a failed stage sends you back to the simulator", "dim")
    f.save(f"sim-to-real/stages-{n}")

import math
# The joint itself: a 0.5 kg mass 0.2 m below a motor, and the 1 radian target.
f = Fig(640, 260)
f.rect(230, 40, 60, 40, "box")
f.text(214, 58, "motor", "dim", "end")
f.line(260, 60, 260, 200, "accent")
f.line(260, 60, 260 + 140 * math.sin(1), 60 + 140 * math.cos(1), "line dash")
f.circle(260, 60, 9, "box")
f.circle(260, 200, 16, "soft")
f.text(236, 204, "0.5 kg", "", "end")
f.text(268, 140, "0.2 m", "dim", "start")
f.text(260, 240, "hanging: angle 0", "dim")
f.text(260 + 140 * math.sin(1) + 12, 60 + 140 * math.cos(1) + 4, "target: 1 radian", "t-accent", "start")
f.save("sim-to-real/joint")
