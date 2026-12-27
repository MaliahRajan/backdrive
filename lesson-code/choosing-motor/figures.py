import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

need, duty = import_module("01_needs"), import_module("02_duty")
screen, ratio = import_module("03_screen"), import_module("04_ratio")
n = need.needs()

# 1: the order of work
f = Fig(640, 150)
steps = [("joint", "torque, speed"), ("margins", "written down"), ("datasheet", "screen"), ("heat", "and ratio"), ("bench", "test")]
for i, (title, sub) in enumerate(steps):
    x = 8 + i * 128
    f.box(x, 40, 112, 56, title, sub, "soft" if i == 0 else "box")
    if i:
        f.arrow(x - 16, 68, x, 68)
f.text(320, 128, "a failed check sends you back to change the part, or the joint", "dim")
f.save("choosing-motor/flow")

# 2: torque through the lift
trace = duty.cycle(0.0, 0.0)[:800]
grav = need.MASS * need.G * need.LENGTH
p = Plot((0, 0.8), (-0.4, 1.2), "time (s)", "torque (N·m)", h=320, xticks=4, yticks=4)
angles = [(t, duty.lift(t + 0.0005, 0.8)[0]) for t, _ in trace]
p.series([(t, grav * math.cos(a)) for t, a in angles], "line dash")
p.series([(t, need.INERTIA * duty.lift(t + 0.0005, 0.8)[1]) for t, _ in trace], "second")
p.series(trace, "accent")
p.label(0.05, 0.62, "total"); p.label(0.56, 1.07, "gravity part", "dim"); p.label(0.44, -0.33, "accelerating part", "t-second")
p.save("choosing-motor/lift")

# 3: a whole cycle and its RMS
trace = duty.cycle(2.0)
r = duty.rms(trace)
p = Plot((0, 6), (-0.5, 1.5), "time (s)", "torque (N·m)", xticks=6, yticks=4)
p.series(trace[::10], "accent")
p.hline(r, "second dash")
p.label(3.9, r + 0.07, f"RMS {r:.2f} N·m", "t-second")
p.label(0.15, 1.15, "lift"); p.label(1.5, 1.15, "hold level"); p.label(2.95, 1.15, "lower"); p.label(4.6, 0.12, "rest, hanging", "dim")
p.save("choosing-motor/duty")

# 4: torque-speed lines against the need
p = Plot((0, 12), (0, 4), "speed (rad/s)", "torque (N·m)", h=340, xticks=6, yticks=4)
for key, cls in [("XL330-M288, 5 V", "line"), ("XL430-W250, 11.1 V", "second"), ("EC 45 flat + 20:1", "accent")]:
    _, peak, free, _ = screen.PARTS[key]
    top = min(peak, 3.2)
    start = min(free * (1 - top / peak), 12)
    end = min(free, 12)
    tail = peak * (1 - end / free) if start < end else top
    p.series([(0, top), (start, top), (end, tail)], cls)
p.circle(p.X(n["speed"]), p.Y(n["peak"]), 5.5, "fill-accent")
p.label(n["speed"] + 0.3, n["peak"] + 0.1, "need: 1.18 N·m at 3.93 rad/s", "")
p.label(8.2, 3.4, "EC 45 flat, 20:1"); p.label(4.3, 0.68, "XL430", "t-second"); p.label(7.9, 0.24, "XL330", "dim")
p.save("choosing-motor/lines")

# 5: heat against reflected inertia
p = Plot((10, 60), (0, 4), "gear ratio N", "watts ÷ 2.5, or ratio", xticks=5, yticks=4)
p.series([(k, k**2 * ratio.ROTOR / ratio.INERTIA) for k in range(10, 61)], "second")
p.series([(k, ratio.hold_level(k)[1] / 2.5) for k in range(10, 61)], "accent")
p.label(47, 2.9, "rotor inertia ÷ load inertia", "t-second", "end"); p.label(14, 2.0, "heat, watts ÷ 2.5")
p.save("choosing-motor/ratio")

# 6: continuous torque of each candidate against the need
f = Fig(640, 250)
left, scale = 170, 44
for i, (name, (cont, *_)) in enumerate(screen.PARTS.items()):
    y = 30 + i * 46
    f.text(left - 10, y + 17, name, "", "end")
    f.rect(left, y, round(cont * scale, 1), 24, "soft", 3)
    f.text(left + cont * scale + 8, y + 17, f"{cont:.2f}", "dim", "start")
x = left + screen.CONT * scale
f.line(x, 18, x, 212, "second dash")
f.text(x, 232, f"needed: {screen.CONT:.2f} N·m continuous", "t-second")
f.save("choosing-motor/bars")
