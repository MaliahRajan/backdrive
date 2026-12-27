import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

arm, ult, rules = import_module("01_measures"), import_module("03_ultimate"), import_module("04_rules")
thin = lambda t: t[::20]


def chart(seconds, ylim, ylabel, curves, yticks, target=30, legend=True, gap=190):
    """curves: (label, class, trace). The legend sits under the axis so it cannot cover a curve."""
    p = Plot((0, seconds), ylim, "time (s)", ylabel, xticks=4, yticks=yticks)
    p.hline(target)
    for i, (label, cls, trace) in enumerate(curves):
        p.series(thin([q for q in trace if q[0] <= seconds]), cls)
        if legend:
            x = 70 + i * gap
            p.line(x, 338, x + 26, 338, cls)
            p.text(x + 34, 342, label, "", "start")
    if legend:
        p.h = 352
    return p


# 1. the loop
f = Fig(640, 210)
f.box(12, 56, 76, 52, "target", "30 deg")
f.circle(126, 82, 16); f.text(126, 87, "−")
f.box(190, 56, 96, 52, "PID", "Kp Ki Kd", "soft")
f.box(314, 56, 92, 52, "motor", "20 ms lag")
f.box(442, 56, 86, 52, "joint", "J, b")
f.box(564, 56, 66, 52, "angle")
for a, b in [(88, 110), (142, 190), (286, 314), (406, 442), (528, 564)]:
    f.arrow(a, 82, b, 82)
f.path([(597, 108), (597, 164), (126, 164)], "line"); f.arrow(126, 164, 126, 98)
f.arrow(485, 16, 485, 56, "second"); f.text(497, 34, "gravity", "t-second", "start")
f.text(166, 72, "error", "dim"); f.text(300, 72, "u", "dim"); f.text(424, 46, "torque", "dim")
f.text(360, 186, "the sensor reports the angle every 1 ms", "dim")
f.save("pid-tuning/loop")

# 2. the four measures, taken from a real run
trace = arm.simulate(6, 16, 0.2, seconds=3.0)
rise, over, settle, gap = arm.measure(trace)
t10 = next(t for t, a in trace if a >= 3)
t90 = next(t for t, a in trace if a >= 27)
peak_t, peak = max(trace, key=lambda q: q[1])
p = chart(2, (0, 50), "angle (deg)", [("angle", "accent", trace)], 5, legend=False)
for level in (29.4, 30.6):
    p.hline(level, "axis")
for t, a in [(t10, 3), (t90, 27)]:
    p.line(p.X(t), p.Y(a), p.X(t), p.Y(0), "line dash")
p.arrow(p.X(t10), p.Y(8), p.X(t90), p.Y(8), "second", 5)
p.label(t90 + 0.04, 7, f"rise time {rise:.2f} s", "t-second")
p.circle(p.X(peak_t), p.Y(peak), 4.5, "fill-accent")
p.label(peak_t + 0.06, peak + 1, f"peak: overshoot {over:.0f}%")
p.line(p.X(settle), p.Y(30), p.X(settle), p.Y(18), "line dash")
p.label(settle, 15, f"settled at {settle:.2f} s", "dim", "middle")
p.label(1.98, 33, "target ± 2%", "dim", "end")
p.save("pid-tuning/measures")

# 3 to 5. the manual method
chart(2, (-60, 60), "angle (deg)", [
    ("Kp 1", "line", arm.simulate(1)), ("Kp 2", "accent", arm.simulate(2)),
    ("Kp 4", "second", arm.simulate(4))], 4).save("pid-tuning/p-sweep")
chart(1, (0, 50), "angle (deg)", [
    ("Kd 0.1", "line", arm.simulate(6, 0, 0.1)), ("Kd 0.2", "second", arm.simulate(6, 0, 0.2)),
    ("Kd 0.3", "accent", arm.simulate(6, 0, 0.3))], 5).save("pid-tuning/d-sweep")
chart(2, (0, 50), "angle (deg)", [
    ("Ki 4", "line", arm.simulate(6, 4, 0.3)), ("Ki 12", "accent", arm.simulate(6, 12, 0.3)),
    ("Ki 40", "second", arm.simulate(6, 40, 0.3))], 5).save("pid-tuning/i-sweep")

# 6. either side of the ultimate gain
ku, tu = ult.ultimate()
chart(4, (-60, 120), "angle (deg)", [
    ("Kp 2.0: dies away", "line", ult.swings(2.0)), (f"Kp {ku:.2f}: steady", "accent", ult.swings(ku)),
    ("Kp 3.2: grows", "second", ult.swings(3.2))], 4).save("pid-tuning/ultimate")

# 7. the classic rule against the hand tune, upright
chart(4, (-10, 50), "angle (deg)", [
    ("classic Ziegler-Nichols", "second", arm.simulate(*rules.gains("classic", ku, tu))),
    ("tuned by hand", "accent", arm.simulate(6, 12, 0.3))], 6, gap=260).save("pid-tuning/rules")

# 8. the same gains, heavier weights
chart(4, (-20, 40), "angle (deg)", [
    ("0.5 kg", "accent", arm.simulate(6, 12, 0.3)), ("1.0 kg", "line", arm.simulate(6, 12, 0.3, load=2)),
    ("1.5 kg", "second", arm.simulate(6, 12, 0.3, load=3))], 6).save("pid-tuning/loads")
