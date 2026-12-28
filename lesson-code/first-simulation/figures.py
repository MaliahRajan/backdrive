import sys
from importlib import import_module
from pathlib import Path
here = Path(__file__).parent
sys.path[:0] = [str(here), str(here.parents[0] / "_lib")]
from svg import Fig, Plot

sim = import_module("02_speed_up")
drive = import_module("03_turn").drive

for i in range(1, 6):
    f = Fig(640, 170)
    f.line(40, 110, 600, 110, "line")
    for k in range(5):
        x = 40 + k * 0.25 * 560
        f.line(x, 106, x, 114); f.text(x, 134, f"{k * 0.25:g} m", "dim")
    for k in range(i):
        x = 40 + k * 0.25 * 560
        f.circle(x, 110, 6, "fill-accent" if k == i - 1 else "fill-ink")
        if k:
            f.path([(x - 140, 100), (x - 70, 66), (x, 100)], "accent" if k == i - 1 else "line dash")
    f.text(320, 30, f"time {(i - 1) * 0.5:g} s, position {(i - 1) * 0.25:.2f} m", "")
    f.text(320, 160, "each step adds 0.5 m/s × 0.5 s = 0.25 m", "dim")
    f.save(f"first-simulation/steps-{i}")

f = Fig(640, 200)
for x, title, note, hot in [(16, "speed", "old speed + acceleration × dt", True), (336, "position", "old position + speed × dt", False)]:
    f.box(x, 40, 288, 70, title, note, "soft" if hot else "box")
f.box(176, 140, 288, 40, "next time step", "")
f.arrow(306, 75, 334, 75); f.path([(480, 112), (480, 160), (466, 160)], "line"); f.path([(174, 160), (160, 160), (160, 114)], "line"); f.arrow(160, 130, 160, 112)
f.save("first-simulation/update")

p = Plot((0, 2), (0, 1.4), "time (s)", "distance (m)", xticks=4, yticks=7)
p.series([(t / 50, 0.25 * (t / 50) ** 2) for t in range(101)], "line")
for steps, cls in [(4, "second"), (20, "accent")]:
    dt, v, x, pts = 2 / steps, 0.0, 0.0, [(0, 0)]
    for k in range(steps):
        v += 0.5 * dt; x += v * dt; pts.append(((k + 1) * dt, x))
    p.series(pts, cls)
p.label(1.4, 1.2, "4 steps", "t-second"); p.label(1.6, 0.5, "exact", "dim"); p.label(1.0, 0.55, "20 steps")
p.save("first-simulation/compare")

p = Plot((0, 0.5), (0, 30), "time step (s)", "error (cm)", xticks=5, yticks=3)
p.series([(2 / n, (sim.simulate(n) - sim.TRUTH) * 100) for n in range(4, 401)])
p.save("first-simulation/error")

f = Fig(640, 220)
f.rect(250, 60, 140, 100, "soft")
for y, label in [(44, "left wheel"), (160, "right wheel")]:
    f.rect(280, y, 80, 16, "box", 4)
    f.text(320, y - 8 if y < 100 else y + 34, label, "dim")
f.arrow(390, 110, 470, 110, "accent"); f.text(430, 100, "forward", "t-accent")
f.line(200, 52, 200, 168, "line"); f.line(194, 52, 206, 52); f.line(194, 168, 206, 168); f.text(190, 114, "width", "dim", "end")
f.save("first-simulation/wheels")

cases = [(0.3, 0.3), (0.2, 0.3), (0.0, 0.3), (-0.1, 0.1)]
for i, (l, r) in enumerate(cases, 1):
    f = Fig(640, 280)
    X, Y = lambda x: 140 + x * 500, lambda y: 230 - y * 500
    x, y, heading, path = drive(l, r)
    f.line(40, Y(0), 620, Y(0), "axis"); f.line(X(0), 20, X(0), 260, "axis")
    f.path([(X(a), Y(b)) for a, b in path], "accent")
    f.circle(X(0), Y(0), 6, "fill-ink"); f.circle(X(x), Y(y), 10, "soft")
    import math
    f.arrow(X(x), Y(y), X(x) + 30 * math.cos(math.radians(heading)), Y(y) - 30 * math.sin(math.radians(heading)), "line")
    f.text(620, 40, f"left {l:g} m/s, right {r:g} m/s", "", "end")
    f.save(f"first-simulation/turn-{i}")

rows = [("start", 0.0, 0.0), ("step 1", 0.25, 0.125), ("step 2", 0.50, 0.375), ("step 3", 0.75, 0.75), ("step 4", 1.00, 1.25)]
for i in range(1, len(rows) + 1):
    f = Fig(640, 250)
    for x, head in [(100, "after"), (300, "speed (m/s)"), (500, "position (m)")]:
        f.text(x, 28, head, "dim")
    for k, (name, v, x) in enumerate(rows[:i]):
        y = 44 + k * 40
        f.rect(20, y, 600, 32, "soft" if k == i - 1 else "box", 6)
        f.text(100, y + 21, name); f.text(300, y + 21, f"{v:.2f}"); f.text(500, y + 21, f"{x:.3f}", "t-accent")
    f.save(f"first-simulation/accel-{i}")
