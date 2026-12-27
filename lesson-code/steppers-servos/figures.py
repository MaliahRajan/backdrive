import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

micro, lost = import_module("02_micro"), import_module("03_lost")
S = "steppers-servos"

# 1: the four full-step states. The arrow is the direction of the combined coil field.
f = Fig(640, 220)
for i, (a, b) in enumerate([("+", "+"), ("−", "+"), ("−", "−"), ("+", "−")]):
    cx, cy = 85 + i * 157, 100
    f.circle(cx, cy, 48, "box")
    ang = math.radians(45 + 90 * i)
    f.arrow(cx, cy, cx + 38 * math.cos(ang), cy - 38 * math.sin(ang), "accent")
    f.text(cx, 30, f"state {i}")
    f.text(cx, 178, f"A {a}   B {b}")
f.text(320, 208, "arrow: direction of the magnetic field in the electrical cycle", "dim")
f.save(f"{S}/sequence")

# 2: coil currents, full stepping against microstepping.
p = Plot((0, 4), (-2, 2), "full steps", "current (A)", xticks=4, yticks=4)
full = []
for k in range(4):
    v = micro.AMPS * math.cos(math.radians(45 + 90 * k)) 
    full += [(k, v), (k + 1, v)]
p.series(full, "second")
p.series([(k / 16, micro.AMPS * math.cos(math.radians(45 + 90 * k / 16))) for k in range(65)], "accent")
p.label(1.2, 1.65, "coil A, microstepped"); p.label(2.55, -1.75, "coil A, full step", "t-second")
p.save(f"{S}/currents")

# 3: torque against rotor error.
p = Plot((-4, 4), (-2, 2), "error (full steps: target − shaft)", "torque (N·m)", xticks=4, yticks=4)
p.hline(0, "line dash")
p.series([(x / 20, micro.HOLD * math.sin(math.pi / 2 * x / 20)) for x in range(-80, 81)])
for x, y in [(0, 0), (4, 0), (-4, 0)]:
    p.circle(p.X(x), p.Y(y), 5, "fill-accent")
p.circle(p.X(2), p.Y(0), 5, "box"); p.circle(p.X(-2), p.Y(0), 5, "box")
p.label(1.05, 1.68, f"peak {micro.HOLD} N·m", "t-accent", "middle")
p.label(1.9, -0.45, "tipping point", "dim", "end"); p.label(0.15, -0.45, "rest", "dim")
p.save(f"{S}/torque-curve")

# 4: sudden start against ramp.
p = Plot((0, 3), (-2, 8), "time (s)", "angle (rad)", xticks=6, yticks=5)
thin = lambda tr, i: [(r[0], r[i]) for r in tr[::50]]
good, bad = lost.simulate(5, 20, 3.0), lost.simulate(5, None, 3.0)
p.hline(2 * math.pi)
p.series(thin(good, 2), "accent")
p.series(thin(bad, 2), "second")
p.label(1.9, 6.8, "ramped: arrives"); p.label(1.5, 1.4, "sudden start: left behind", "t-second")
p.save(f"{S}/lost")

# 5: inside a hobby servo.
f = Fig(640, 230)
f.box(16, 40, 110, 56, "signal in", "pulses")
f.box(166, 40, 120, 56, "control chip", "compare", "soft")
f.box(326, 40, 100, 56, "DC motor", "")
f.box(466, 40, 100, 56, "gears", "slow, strong")
for a, b in [(126, 166), (286, 326), (426, 466)]:
    f.arrow(a, 68, b, 68)
f.box(466, 150, 100, 52, "output", "horn")
f.arrow(516, 96, 516, 150)
f.box(266, 150, 120, 52, "potentiometer", "measures angle")
f.arrow(466, 176, 386, 176)
f.path([(266, 176), (226, 176), (226, 96)], "line"); f.arrow(226, 110, 226, 96)
f.text(216, 140, "actual angle", "dim", "end")
f.save(f"{S}/servo-inside")

# 6: the pulse signal.
f = Fig(640, 270)
for row, us in enumerate([1000, 1500, 2000]):
    y = 70 + row * 75
    x = lambda ms: 110 + ms * 22
    pts = [(x(0), y)]
    for frame in (0, 1):
        start, end = x(20 * frame + 1), x(20 * frame + 1 + us / 1000)
        pts += [(start, y), (start, y - 34), (end, y - 34), (end, y)]
    pts.append((x(23), y))
    f.path(pts, "accent")
    f.text(96, y - 10, f"{us / 1000:.1f} ms", "", "end")
    f.text(x(11), y - 10, f"{180 * (us - 1000) / 1000:.0f} degrees", "dim")
f.arrow(132, 242, 572, 242); f.arrow(572, 242, 132, 242)
f.text(352, 262, "20 ms from one pulse to the next", "dim")
f.save(f"{S}/pulses")
