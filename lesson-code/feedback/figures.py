import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

opened, closed, sign = import_module("01_open"), import_module("02_closed"), import_module("03_sign")
push, brake = opened.plan()


def curve(trace, dt, every=40):
    return [(0, 0)] + [((i + 1) * dt, math.degrees(trace[i])) for i in range(every - 1, len(trace), every)]


def legend(p, rows, x, y):
    for i, (name, cls) in enumerate(rows):
        p.line(x, y + 18 * i, x + 24, y + 18 * i, cls)
        p.text(x + 32, y + 4 + 18 * i, name, "dim", "start")


# Figure 1: open loop
f = Fig(640, 180)
f.box(16, 56, 104, 52, "target", "30 deg")
f.box(168, 56, 136, 52, "plan", "uses a model", "soft")
f.box(360, 56, 104, 52, "motor", "torque")
f.box(520, 56, 104, 52, "joint", "angle")
for a, b in [(120, 168), (304, 360), (464, 520)]:
    f.arrow(a, 82, b, 82)
f.arrow(572, 20, 572, 56); f.text(560, 30, "disturbance", "dim", "end")
f.arrow(572, 108, 572, 140); f.text(572, 160, "nobody looks", "dim")
f.save("feedback/open")

# Figure 2: the same plan played on different joints
p = Plot((0, 3), (0, 60), "time (s)", "angle (deg)", xticks=6)
p.hline(30)
for trace, cls in [(opened.play(push, brake, seconds=3), "line"),
                   (opened.play(push, brake, friction=0.10, seconds=3), "second"),
                   (opened.play(push, brake, nudge=0.2, seconds=3), "accent")]:
    p.series(curve(trace, opened.DT), cls)
legend(p, [("as planned", "line"), ("friction doubled", "second"), ("knocked at 1 s", "accent")], 430, 224)
p.save("feedback/drift")

# Figure 3: closed loop
f = Fig(640, 250)
f.box(8, 72, 84, 52, "target", "30 deg")
f.circle(136, 98, 18); f.text(136, 103, "−")
f.box(202, 72, 108, 52, "controller", "correct", "soft")
f.box(350, 72, 96, 52, "actuator", "motor")
f.box(488, 72, 92, 52, "plant", "joint")
for a, b in [(92, 118), (154, 202), (310, 350), (446, 488)]:
    f.arrow(a, 98, b, 98)
f.arrow(534, 28, 534, 72); f.text(522, 40, "disturbance", "dim", "end")
f.line(580, 98, 628, 98); f.text(606, 88, "angle", "dim")
f.path([(628, 98), (628, 196), (382, 196)], "line")
f.box(270, 170, 112, 52, "sensor", "encoder")
f.path([(270, 196), (136, 196)], "line"); f.arrow(136, 196, 136, 116)
f.text(176, 88, "error", "dim"); f.text(330, 88, "u", "dim")
f.text(148, 160, "measured", "dim", "start")
f.save("feedback/loop")

# Figure 4: knock, open against closed
p = Plot((0, 8), (0, 60), "time (s)", "angle (deg)", xticks=8)
p.hline(30)
p.series(curve(opened.play(push, brake, nudge=0.2), opened.DT), "second")
p.series(curve(closed.run(), closed.DT), "line")
p.series(curve(closed.run(nudge=0.2), closed.DT), "accent")
legend(p, [("open loop, knocked", "second"), ("closed loop, knocked", "accent"), ("closed loop, no knock", "line")], 430, 204)
p.save("feedback/knock")

# Figure 5: a sensor that lies
p = Plot((0, 8), (0, 50), "time (s)", "true angle (deg)", xticks=8, yticks=5)
p.hline(30); p.hline(27, "axis dash")
p.series(curve(closed.run(), closed.DT), "accent")
p.series(curve(closed.run(sensor_offset=math.radians(3)), closed.DT), "second")
legend(p, [("true sensor", "accent"), ("reads 3 deg high", "second")], 430, 208)
p.save("feedback/sensor")

# Figure 6: the sign of the correction
p = Plot((0, 1.2), (-10, 50), "time (s)", "error (deg)", xticks=6, yticks=6)
p.hline(0)
for s, cls in [(+1, "accent"), (-1, "second")]:
    trace = sign.drift(s, seconds=1.2)
    pts = [(0, 1.0)] + [((i + 1) * sign.DT, trace[i]) for i in range(19, len(trace), 20)]
    p.series([q for q in pts if q[1] <= 50], cls)
legend(p, [("right sign: negative feedback", "accent"), ("reversed: positive feedback", "second")], 90, 60)
p.save("feedback/sign")
