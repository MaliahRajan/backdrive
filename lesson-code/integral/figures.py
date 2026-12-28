import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

hold, wind = import_module("02_hold"), import_module("04_windup")
deg = math.degrees
thin = lambda t: t[::20]

# the loop with its memory
f = Fig(640, 250)
f.box(8, 74, 80, 52, "target", "level")
f.circle(126, 100, 16); f.text(126, 105, "−")
f.box(206, 30, 130, 52, "P", "Kp × error", "soft")
f.box(206, 118, 130, 52, "I", "Ki × total", "soft")
f.circle(384, 100, 16); f.text(384, 105, "+")
f.box(430, 74, 80, 52, "motor", "torque")
f.box(540, 74, 92, 52, "joint", "angle")
f.arrow(88, 100, 110, 100); f.line(142, 100, 174, 100); f.line(174, 56, 174, 144)
f.arrow(174, 56, 206, 56); f.arrow(174, 144, 206, 144)
f.path([(336, 56), (384, 56)], "line"); f.arrow(384, 56, 384, 84)
f.path([(336, 144), (384, 144)], "line"); f.arrow(384, 144, 384, 116)
f.arrow(400, 100, 430, 100); f.arrow(510, 100, 540, 100)
f.path([(586, 126), (586, 208), (126, 208)], "line"); f.arrow(126, 208, 126, 116)
f.text(152, 82, "error", "dim"); f.text(356, 230, "measured angle", "dim")
f.save("integral/loop")

# the integral as an area of thin strips
trace = hold.simulate(5.0, 4.0, seconds=2.0)
err = lambda t: -deg(trace[max(0, round(t / hold.DT) - 1)][1]) if t else 0.0
p = Plot((0, 2), (0, 25), "time (s)", "error (degrees)", xticks=4, yticks=5)
for k in range(40):
    x, v = k * 0.05, err(k * 0.05 + 0.025)
    p.rect(round(p.X(x), 1), round(p.Y(v), 1), round(p.X(x + 0.05) - p.X(x), 1), round(p.Y(0) - p.Y(v), 1), "soft", 0)
p.series([(t / 200, err(t / 200)) for t in range(401)])
p.label(0.5, 22, "total ≈ sum of strips (height × width)")
p.save("integral/area")

p = Plot((0, 8), (-25, 5), "time (s)", "angle (degrees)", xticks=4, yticks=6)
p.hline(0)
for ki, cls in [(0.0, "second"), (4.0, "accent")]:
    p.series([(t, deg(a)) for t, a, *_ in thin(hold.simulate(5.0, ki, seconds=8.0))], cls)
p.label(5.2, -8.5, "P only: stays low", "t-second"); p.label(5.2, 2, "with I: reaches level")
p.save("integral/hold")

trace = thin(hold.simulate(5.0, 4.0, seconds=8.0))
p = Plot((0, 8), (0, 2), "time (s)", "torque (N·m)", xticks=4, yticks=4)
p.hline(0.981)
p.series([(t, pt) for t, _, pt, _ in trace], "second")
p.series([(t, it) for t, _, _, it in trace], "accent")
p.label(5.0, 1.1, "gravity needs 0.98", "dim"); p.label(5.0, 0.8, "I term"); p.label(5.0, 0.15, "P term", "t-second")
p.save("integral/torques")

p = Plot((0, 4), (-60, 40), "time (s)", "angle (degrees)", xticks=4, yticks=5)
p.hline(0)
for ki, cls in [(1.0, "line"), (4.0, "accent"), (15.0, "second")]:
    p.series([(t, deg(a)) for t, a, *_ in thin(hold.simulate(5.0, ki, seconds=4.0))], cls)
p.label(0.6, 32, "Ki 15: grows", "t-second"); p.label(1.7, 32, "Ki 4"); p.label(2.3, 32, "Ki 1 (thin)", "dim")
p.save("integral/ki")

runs = {m: thin(wind.simulate(m, seconds=9.0)) for m in ["none", "clamp", "freeze"]}
styles = {"none": "second", "clamp": "line", "freeze": "accent"}
p = Plot((0, 9), (-30, 120), "time (s)", "angle (degrees)", xticks=9, yticks=5)
p.hline(0)
p.line(p.X(3), p.t, p.X(3), p.b, "line dash")
for m, run in runs.items():
    p.series([(t, deg(a)) for t, a, _ in run], styles[m])
p.label(0.3, -15, "held", "dim"); p.label(3.1, 112, "released", "dim")
p.label(5.6, 100, "no anti-windup", "t-second"); p.label(5.6, 88, "clamped (thin)", "dim"); p.label(5.6, 76, "frozen")
p.save("integral/windup")

p = Plot((0, 9), (0, 7), "time (s)", "I term (N·m)", xticks=9, yticks=7)
p.hline(wind.LIMIT)
p.line(p.X(3), p.t, p.X(3), p.b, "line dash")
for m, run in runs.items():
    p.series([(t, i) for t, _, i in run], styles[m])
p.label(6.3, 2.25, "motor limit 2 N·m", "dim")
p.label(3.7, 6.1, "no anti-windup", "t-second"); p.label(3.7, 5.55, "clamped at 1.2 (thin)", "dim"); p.label(3.7, 5.0, "frozen")
p.save("integral/memory")


# Walk: the load passes from the P term to the I term.
full = hold.simulate(5.0, 4.0, seconds=10.0)
load = hold.MASS * hold.G * hold.LENGTH
for k, t in enumerate([0, 1, 3, 10], 1):
    _, angle, p_t, i_t = full[round(t / hold.DT) - 1] if t else (0, 0.0, 0.0, 0.0)
    f = Fig(640, 260)
    f.line(40, 90, 250, 90, "line dash"); f.text(250, 64, "level", "dim", "end")
    x, y = 40 + 190 * math.cos(angle), 90 - 190 * math.sin(angle)
    f.line(40, 90, x, y, "accent"); f.circle(x, y, 16, "soft"); f.circle(40, 90, 9)
    shown = f"{-deg(angle):.1f}" if abs(deg(angle)) >= 0.05 else "0.0"
    f.text(40, 36, f"time {t} s", "", "start"); f.text(40, 225, f"{shown} deg below level", "", "start")
    for row, (name, value, cls) in enumerate([("P term", p_t, "box"), ("I term", i_t, "soft")]):
        top = 60 + row * 70
        f.text(330, top - 8, f"{name}: {abs(value) if abs(value) < 0.005 else value:.2f} N·m", "", "start")
        if value > 0.005:
            f.rect(330, top, round(value * 200, 1), 22, cls, 3)
    mark = 330 + load * 200
    f.line(mark, 44, mark, 170, "line dash")
    f.text(mark, 190, f"holding level takes {load:.2f}", "dim")
    f.save(f"integral/handover-{k}")

# Walk: three loops of the accumulator (the worked example's numbers).
KI, ERR, PERIOD = 4.0, 0.2, 0.01
for loops in range(4):
    total = ERR * PERIOD * loops
    f = Fig(640, 260)
    f.line(60, 200, 340, 200, "line"); f.line(60, 200, 60, 50, "line")
    f.text(60, 38, "error (rad)", "dim"); f.line(56, 80, 60, 80, "line"); f.text(50, 84, f"{ERR:g}", "dim", "end")
    for i in range(loops):
        f.rect(60 + i * 80, 80, 80, 120, "soft", 0)
        f.text(100 + i * 80, 145, f"{ERR * PERIOD:.3f}")
    for i in range(1, 4):
        f.text(60 + i * 80, 218, f"{i * PERIOD * 1000:.0f}", "dim")
    f.text(200, 244, "time (ms)", "dim")
    f.text(400, 90, f"loops done: {loops}", "", "start")
    f.text(400, 130, f"total: {total:.3f} rad·s", "t-accent", "start")
    f.text(400, 170, f"I term: {KI:g} × {total:.3f}", "", "start")
    f.text(400, 192, f"= {KI * total:.3f} N·m", "", "start")
    f.save(f"integral/tick-{loops + 1}")
