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


def point(cx, cy, r, deg):
    return cx + r * math.cos(math.radians(deg)), cy - r * math.sin(math.radians(deg))


# Step-through 1: four pulses move the rotor along by one tooth.
full = 360 / (4 * micro.TEETH)
for k in range(5):
    f = Fig(640, 270)
    a, b = [("+", "+"), ("−", "+"), ("−", "−"), ("+", "−")][k % 4]
    cx, cy = 110, 120
    f.circle(cx, cy, 70, "box")
    f.arrow(cx, cy, *point(cx, cy, 58, 45 + 90 * k), "accent")
    f.text(cx, 30, "field")
    f.text(cx, 218, f"A {a}   B {b}")
    f.text(420, 30, "rotor teeth near one coil, unrolled", "dim")
    pitch = 100
    for i in range(-1, 4):
        x = 270 + pitch * i + pitch / 4 * k
        if 195 <= x < 590:
            f.rect(x, 84, 50, 60, "soft" if i == 0 else "box", 4)
    f.line(190, 144, 640, 144)
    f.line(295, 60, 295, 172, "line dash")
    f.text(295, 190, "shaded tooth started here", "dim")
    f.text(420, 222, f"pulses sent: {k}")
    f.text(420, 244, f"shaft turned {k * full:.1f}°", "t-accent")
    f.save(f"{S}/pulse-{k + 1}")


# Step-through 2: aim the field between the steps, then hang a load on it.
def aim(name, k, load, words):
    f = Fig(640, 280)
    field = 45 + 90 * k / 8
    a, b = micro.AMPS * math.cos(math.radians(field)), micro.AMPS * math.sin(math.radians(field))
    a = 0.0 if abs(a) < 1e-9 else a
    lag = micro.deflection(load) * micro.TEETH
    cx, cy = 170, 150
    f.circle(cx, cy, 96, "box")
    f.arrow(cx, cy, *point(cx, cy, 92, field), "accent")
    if load:
        f.arrow(cx, cy, *point(cx, cy, 70, field - lag), "second")
    else:
        f.circle(*point(cx, cy, 64, field), 7, "second")
    f.text(cx, 28, "electrical angle", "dim")
    for i, (coil, value) in enumerate([("coil A", a), ("coil B", b)]):
        y = 50 + 40 * i
        f.text(360, y + 16, coil, "", "end")
        f.rect(372, y, 150, 22, "box", 3)
        if value:
            f.rect(372, y, round(150 * abs(value) / micro.AMPS, 1), 22, "soft", 3)
        f.text(532, y + 16, f"{value:.2f} A", "", "start")
    f.text(330, 160, f"blue: field, at {field:.0f}°", "t-accent", "start")
    f.text(330, 184, "orange: rotor", "t-second", "start")
    f.text(330, 208, f"load {load:g} N·m", "", "start")
    f.text(330, 232, f"shaft behind by {micro.deflection(load):.3f}°", "", "start")
    f.text(372, 126, "bar: size; sign: direction", "dim", "start")
    f.text(320, 270, words, "dim")
    f.save(f"{S}/aim-{name}")


aim("1", 0, 0, "a full-step position: both coils share equally")
aim("2", 4, 0, "half way to the next full step: all the current in coil B")
aim("3", 8, 0, "the next full step: the field has turned 90° electrical, the shaft 1.8°")
aim("4", 8, micro.LOAD, f"under load the rotor trails the field by {micro.deflection(micro.LOAD) * micro.TEETH:.1f}° electrical")
