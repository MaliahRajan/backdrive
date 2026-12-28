import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

step, sag, rate = import_module("02_step"), import_module("03_sag"), import_module("04_rate")
thin = lambda t: t[::20]

f = Fig(640, 210)
f.box(16, 56, 92, 52, "target", "30 deg")
f.circle(160, 82, 18); f.text(160, 87, "−")
f.box(216, 56, 120, 52, "controller", "× Kp", "soft")
f.box(378, 56, 100, 52, "motor", "torque")
f.box(520, 56, 104, 52, "joint", "angle")
for a, b in [(108, 142), (178, 216), (336, 378), (478, 520)]:
    f.arrow(a, 82, b, 82)
f.path([(572, 108), (572, 164), (160, 164)], "line"); f.arrow(160, 164, 160, 100)
f.text(197, 72, "error", "dim"); f.text(357, 72, "u", "dim"); f.text(366, 184, "the sensor reports where the joint really is", "dim")
f.save("proportional/loop")

p = Plot((-40, 40), (-1.5, 1.5), "error (degrees)", "torque (N·m)", h=300, xticks=4)
for kp, cls in [(1, "second"), (2, "accent")]:
    p.series([(e, kp * math.radians(e)) for e in range(-40, 41, 5)], cls)
p.label(18, 0.22, "Kp = 1", "t-second"); p.label(2, 1.15, "Kp = 2")
p.save("proportional/push-line")

f = Fig(640, 300)
f.line(60, 40, 60, 240, "line"); f.rect(40, 96, 20, 48, "soft", 3)
f.line(60, 120, 330, 120, "line dash"); f.text(322, 108, "target: level", "dim", "end")
a = math.radians(26); x, y = 60 + 240 * math.cos(a), 120 + 240 * math.sin(a)
f.line(60, 120, x, y, "accent"); f.circle(x, y, 20, "soft"); f.text(x, y + 40, "0.5 kg", "dim")
f.circle(60, 120, 10); f.arrow(x, y - 22, x, y - 74, "second"); f.text(x + 10, y - 48, "motor: Kp × error", "t-second", "start")
f.arrow(x - 34, y - 4, x - 34, y + 54, "line"); f.text(x - 44, y + 40, "gravity", "", "end")
f.path([(60 + 90 * math.cos(math.radians(d)), 120 + 90 * math.sin(math.radians(d))) for d in range(0, 27, 2)], "line")
f.text(170, 145, "error", "dim", "start")
f.save("proportional/arm")

p = Plot((0, 2), (0, 1), "time (s)", "angle (rad)", xticks=4)
p.hline(0.5)
for kp, cls in [(0.5, "line"), (2.0, "accent"), (8.0, "second")]:
    p.series([(t, a) for t, a in thin(step.simulate(kp, seconds=2.0))], cls)
p.label(1.55, 0.93, "Kp 0.5", "dim"); p.label(1.55, 0.86, "Kp 2"); p.label(1.55, 0.79, "Kp 8", "t-second"); p.label(0.02, 0.53, "target", "dim")
p.save("proportional/step")

p = Plot((0, 50), (0, 30), "Kp (N·m per radian)", "sag (degrees)", xticks=5, yticks=3)
p.series([(k, -math.degrees(sag.settle(k, 4.0 if k < 20 else 3.0))) for k in [2, 3, 4, 5, 6, 8, 10, 14, 20, 28, 36, 50]])
for k in [2, 10, 50]:
    v = -math.degrees(sag.settle(k))
    p.circle(p.X(k), p.Y(v), 4.5, "fill-accent"); p.label(k - 1 if k == 50 else k + 1, v + 1.2, f"{v:.1f}°", anchor="end" if k == 50 else "start")
p.save("proportional/sag")

p = Plot((0, 2), (-3, 3), "time (s)", "angle (rad)", xticks=4, yticks=6)
p.hline(0.5)
p.series(thin(rate.run(2.0, 0.01, seconds=2.0)), "accent")
p.series(thin(rate.run(2.0, 0.1, seconds=2.0)), "second")
p.label(0.55, 2.75, "read every 100 ms", "t-second"); p.label(1.35, 0.28, "every 10 ms")
p.save("proportional/rate")
