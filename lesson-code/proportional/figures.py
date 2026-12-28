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


# Walk: the torque at five angles, as 01_push.py computes it.
KP, TARGET = 2.0, 30
for k, angle in enumerate([0, 15, 29, 30, 45], 1):
    torque = KP * math.radians(TARGET - angle)
    f = Fig(640, 310)
    cx, cy, r = 110, 260, 190
    at = lambda d, rr=r: (cx + rr * math.cos(math.radians(d)), cy - rr * math.sin(math.radians(d)))
    f.line(cx, cy, *at(TARGET), "line dash")
    x, y = at(angle)
    f.line(cx, cy, x, y, "accent"); f.circle(x, y, 13, "soft"); f.circle(cx, cy, 9)
    if torque:
        # arrow along the direction of the push, its length in proportion to the torque
        s = 1 if torque > 0 else -1
        length = 80 * abs(torque)
        ux, uy = -s * math.sin(math.radians(angle)), -s * math.cos(math.radians(angle))
        sx, sy = x + 18 * ux, y + 18 * uy
        f.arrow(sx, sy, sx + max(length, 5) * ux, sy + max(length, 5) * uy, "second", 6)
    f.text(360, 90, f"angle {angle} deg", "", "start")
    f.text(360, 120, f"error {TARGET} − {angle} = {TARGET - angle:+d} deg", "", "start")
    f.text(360, 150, f"torque {torque:+.3f} N·m", "t-second", "start")
    f.text(360, 200, "target 30 deg (dashed)", "dim", "start")
    f.text(360, 220, f"Kp = {KP:g} N·m per radian", "dim", "start")
    f.save(f"proportional/push-{k}")

# Walk: where the motor's push meets gravity.
load = sag.MASS * sag.G * sag.LENGTH
low2, low5 = (-math.degrees(sag.settle(kp)) for kp in (2, 5))
for k, (kp, down) in enumerate([(2, 0.0), (2, 10.0), (2, low2), (5, low5)], 1):
    motor = kp * math.radians(down)
    gravity = load * math.cos(math.radians(down))
    f = Fig(640, 270)
    f.line(60, 90, 300, 90, "line dash"); f.text(300, 66, "level", "dim", "end")
    x, y = 60 + 220 * math.cos(math.radians(down)), 90 + 220 * math.sin(math.radians(down))
    f.line(60, 90, x, y, "accent"); f.circle(x, y, 16, "soft"); f.circle(60, 90, 9)
    f.text(60, 40, f"Kp = {kp}", "", "start")
    f.text(60, 240, f"{down:.1f} deg below level", "", "start")
    for row, (name, value, cls) in enumerate([("motor, up", motor, "soft"), ("gravity, down", gravity, "box")]):
        top = 80 + row * 70
        f.text(360, top - 8, f"{name}: {value:.2f} N·m", "", "start")
        if value:
            f.rect(360, top, round(value * 200, 1), 22, cls, 3)
    verdict = "equal: the arm can rest here" if abs(motor - gravity) < 0.005 else "gravity wins: the arm falls further"
    f.text(340, 230, verdict, "t-accent", "start")
    f.save(f"proportional/balance-{k}")
