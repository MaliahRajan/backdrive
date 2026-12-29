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


# Walk 1: the two torques during the lift
def lifting(t):
    angle, accel = duty.lift(t, need.MOVE_TIME)
    return angle, grav * math.cos(angle), need.INERTIA * accel


peak_t = max((k * 0.001 for k in range(801)), key=lambda t: sum(lifting(t)[1:]))
moments = [("start, hanging", lifting(0.0)), ("speeding up", lifting(0.25)),
           ("just before the middle", lifting(peak_t)), ("slowing down", lifting(0.55)),
           ("held level", (0.0, n["hold"], 0.0)), ("worst case: start upwards from level", (0.0, n["hold"], n["spin_up"]))]
for i, (title, (angle, g, a)) in enumerate(moments):
    f = Fig(640, 270)
    f.text(20, 24, title, "", "start")
    px, py = 70, 80
    x, y = px + 150 * math.cos(angle), py - 150 * math.sin(angle)
    f.line(px, py, px + 165, py, "line dash")
    f.line(px, py, x, y, "line"); f.circle(px, py, 8); f.circle(x, y, 14, "soft")
    zero = 440
    f.line(zero, 58, zero, 218, "line")
    for k, (name, value, cls) in enumerate([("gravity", g, "box"), ("accelerating", a, "box"), ("motor total", g + a, "soft")]):
        row = 68 + k * 52
        f.text(zero - 36, row + 17, name, "", "end")
        w = abs(value) * 115
        if w > 0.5:
            f.rect(round(zero if value > 0 else zero - w, 1), row, round(w, 1), 24, cls, 2)
        f.text(zero + max(value, 0) * 115 + 8, row + 17, f"{value:.2f}", "dim", "start")
    f.text(zero, 242, "torque (N·m)", "dim")
    f.save(f"choosing-motor/moment-{i + 1}")

# Walk 2: square, average, square root
level, on, whole = 1.0, 2, 4
mean_square = level**2 * on / whole
root = math.sqrt(mean_square)
for i in range(4):
    p = Plot((0, whole), (0, 1.2), "time (s)", ["torque (N·m)", "torque squared", "torque squared", "torque (N·m)"][i], h=280, xticks=4, yticks=4)
    if i in (0, 3):
        p.series([(0, level), (on, level), (on, 0), (whole, 0)], "accent")
    else:
        p.rect(round(p.X(0), 1), round(p.Y(level**2), 1), round(p.X(on) - p.X(0), 1), round(p.b - p.Y(level**2), 1), "soft", 0)
        p.text(p.X(on / 2), p.Y(0.75), f"area {level**2 * on:g}")
    if i == 2:
        p.hline(mean_square, "second dash")
        p.label(2.2, mean_square + 0.07, f"average {mean_square:g}", "t-second")
    if i == 3:
        p.hline(root, "second dash")
        p.label(2.2, root + 0.07, f"RMS {root:.3f}", "t-second")
        p.hline(level * on / whole)
        p.label(2.2, level * on / whole - 0.11, f"plain average {level * on / whole:g}", "dim")
    p.save(f"choosing-motor/rms-{i + 1}")

# Walk 3: put each part's line under or over the need
keys = ["XL330-M288, 5 V", "XL430-W250, 11.1 V", "EC 45 flat + 20:1"]
for i in range(4):
    p = Plot((0, 12), (0, 4), "speed (rad/s)", "torque (N·m)", h=340, xticks=6, yticks=4)
    for k, key in enumerate(keys[:i]):
        cont, peak, free, _ = screen.PARTS[key]
        top = min(peak, 3.2)
        first = min(free * (1 - top / peak), 12)
        end = min(free, 12)
        tail = peak * (1 - end / free) if first < end else top
        p.series([(0, top), (first, top), (end, tail)], "accent" if k == i - 1 else "line")
    p.circle(p.X(n["speed"]), p.Y(n["peak"]), 5.5, "fill-accent")
    p.label(n["speed"] + 0.3, n["peak"] + 0.1, f"need {n['peak']:.2f} N·m at {n['speed']:.2f} rad/s", "")
    if i:
        cont, peak, free, _ = screen.PARTS[keys[i - 1]]
        there = peak * (1 - n["speed"] / free)
        name = ["XL330", "XL430", "EC 45 with 20:1"][i - 1]
        if there < 3.2:
            p.line(p.X(n["speed"]), p.Y(n["peak"]), p.X(n["speed"]), p.Y(max(there, 0)), "second dash")
            text = f"{name}: only {there:.2f} N·m at that speed" if there > 0 else f"{name}: cannot turn that fast"
        else:
            text = f"{name}: passes"
            for x in (1.0, 10.5):
                p.arrow(p.X(x), p.Y(3.2), p.X(x), p.Y(3.75), "accent")
            p.label(1.4, 3.5, f"really starts near {peak:.0f} N·m, off the chart", "t-accent")
        p.label(4.4, 2.4, text, "t-accent")
        p.label(4.4, 2.05, f"continuous {cont:.2f}, needed {screen.CONT:.2f} N·m", "dim")
    p.save(f"choosing-motor/screen-{i + 1}")
