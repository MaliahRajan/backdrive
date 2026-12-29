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


def top_view(f, degrees, cx=140, cy=215, r=150):
    """The flat joint seen from above, with the target drawn dashed."""
    for d, cls in ((30, "line dash"), (degrees, "accent")):
        f.line(cx, cy, cx + r * math.cos(math.radians(d)), cy - r * math.sin(math.radians(d)), cls)
    x, y = cx + r * math.cos(math.radians(degrees)), cy - r * math.sin(math.radians(degrees))
    f.circle(x, y, 13, "soft"); f.circle(cx, cy, 9)


# Walk: the open-loop plan played, then knocked.
trace = opened.play(push, brake, nudge=0.2)
at = lambda t: math.degrees(trace[round(t / opened.DT) - 1]) if t else 0.0
moments = [(0.0, "plan made from the model", "no torque sent yet"), ((push + brake) * opened.DT, "planned torques sent", "arm stops on 30 deg"),
           (1.1, "knock, 1.0 to 1.1 s", "nothing reads the angle"), (8.0, "plan long finished", "motor does nothing more")]
for k, (t, a, b) in enumerate(moments, 1):
    f = Fig(640, 250)
    top_view(f, at(t))
    f.text(360, 70, f"time {t:.2f} s", "dim", "start")
    f.text(360, 105, a, "", "start"); f.text(360, 128, b, "", "start")
    f.text(360, 175, f"angle {at(t):.1f} deg", "t-accent", "start")
    f.text(360, 198, "target 30 deg (dashed)", "dim", "start")
    f.save(f"feedback/blind-{k}")

# Walk: one trip round the closed loop, with the worked example's reading.
TARGET_DEG, READ_DEG = 30, 45
error = math.radians(TARGET_DEG - READ_DEG)
u = closed.CORRECT * error
for k in range(1, 6):
    f = Fig(640, 250)
    f.box(8, 72, 84, 52, "target", f"{TARGET_DEG} deg")
    f.circle(136, 98, 18, "soft" if k == 2 else "box"); f.text(136, 103, "−")
    f.box(202, 72, 118, 52, "controller", f"× {closed.CORRECT:g}", "soft" if k == 3 else "box")
    f.box(352, 72, 96, 52, "actuator", "motor", "soft" if k == 4 else "box")
    f.box(488, 72, 92, 52, "plant", "joint", "soft" if k == 4 else "box")
    for a, b in [(92, 118), (154, 202), (320, 352), (448, 488)]:
        f.arrow(a, 98, b, 98)
    f.line(580, 98, 620, 98); f.path([(620, 98), (620, 196), (382, 196)], "line")
    f.box(270, 170, 112, 52, "sensor", "encoder", "soft" if k in (1, 5) else "box")
    f.path([(270, 196), (136, 196)], "line"); f.arrow(136, 196, 136, 116)
    f.text(148, 160, "measured: a new reading" if k == 5 else f"measured {READ_DEG} deg", "t-accent" if k in (1, 5) else "dim", "start")
    if 2 <= k <= 4:
        f.text(178, 52, f"error {TARGET_DEG - READ_DEG} deg = {error:.3f} rad", "t-accent" if k == 2 else "dim")
    if 3 <= k <= 4:
        f.text(352, 144, f"u = {u:.3f} N·m", "t-accent" if k == 3 else "dim")
    if k == 4:
        f.arrow(560, 40, 510, 40, "second"); f.text(500, 44, "pushes back", "t-second", "end")
    if k == 5:
        f.text(326, 240, "read the angle again and repeat", "t-accent")
    f.save(f"feedback/trip-{k}")
