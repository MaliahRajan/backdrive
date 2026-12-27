import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

out, inertia, lift, play = (import_module(n) for n in ["02_output", "03_inertia", "04_lift", "05_backlash"])
S = "gearing-torque/"


def gear(f, cx, cy, teeth, module, cls="box", phase=0.0):
    r = module * teeth / 2
    pts = []
    for i in range(teeth):
        for frac, rad in [(0, r - module), (0.18, r + module * 0.8), (0.46, r + module * 0.8), (0.64, r - module)]:
            a = phase + 2 * math.pi * (i + frac) / teeth
            pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"
    f.raw(f'<path class="{cls}" d="{d}"/>')
    f.circle(cx, cy, 6, "fill-ink")


# 1: a gear pair
f = Fig(640, 310)
m = 7
gear(f, 200, 142, 12, m, "soft")
gear(f, 200 + m * (12 + 36) / 2, 142, 36, m, "box", math.pi / 36)
f.text(110, 124, "driving", "", "end"); f.text(110, 142, "12 teeth", "dim", "end")
f.text(522, 124, "driven", "", "start"); f.text(522, 142, "36 teeth", "dim", "start")
f.text(320, 302, "3 turns of the small gear for 1 turn of the large one", "dim")
f.save(S + "pair")

# 2: two stages
f = Fig(640, 250)
f.box(16, 90, 90, 56, "motor", "600 rad/s")
f.line(106, 118, 180, 118)
f.rect(180, 98, 22, 40, "soft", 4); f.rect(180, 138, 22, 100, "box", 4)
f.text(191, 88, "12 teeth", "dim"); f.text(170, 200, "60 teeth", "dim", "end")
f.line(202, 188, 330, 188)
f.rect(330, 163, 22, 50, "soft", 4); f.rect(330, 63, 22, 100, "box", 4)
f.text(362, 208, "15 teeth", "dim", "start"); f.text(341, 52, "60 teeth", "dim")
f.line(352, 113, 500, 113)
f.box(500, 85, 124, 56, "joint", "30 rad/s")
f.text(266, 177, "middle shaft", "dim"); f.text(266, 206, "120 rad/s", "dim")
f.text(191, 24, "stage 1, 5:1"); f.text(410, 24, "stage 2, 4:1")
f.save(S + "train")

# 3: torque-speed lines at the output
p = Plot((0, 5), (0, 12), "output torque (N·m)", "speed (rad/s)", h=320, xticks=5, yticks=4)
p.line(p.X(out.HOLD), p.t + 24, p.X(out.HOLD), p.b, "line dash")
p.label(out.HOLD + 0.08, 10.4, "holding the arm level", "dim")
for n, cls in [(50, "line"), (100, "accent"), (200, "second")]:
    stall, free = out.output(n)
    p.series([(0, free), (stall, 0)], cls)
p.label(0.45, 8.6, "50:1", "dim"); p.label(1.55, 2.6, "100:1"); p.label(3.0, 1.45, "200:1", "t-second")
p.save(S + "lines")

# 4: inertia
p = Plot((0, 400), (0, 0.16), "gear ratio", "inertia (kg·m²)", h=300, xticks=4, yticks=4)
p.hline(inertia.J_ARM)
p.series([(n, inertia.reflected(n)) for n in range(0, 401, 10)])
p.label(20, 0.027, "the arm itself", "dim"); p.label(268, 0.115, "motor rotor × N²", anchor="end")
p.save(S + "inertia")

# 5: starting acceleration
p = Plot((0, 500), (0, 60), "gear ratio", "starting acceleration (rad/s²)", h=300, xticks=5, yticks=3)
p.series([(n, inertia.start_accel(n)) for n in range(45, 501, 3)])
best = max(range(46, 501), key=inertia.start_accel)
p.circle(p.X(best), p.Y(inertia.start_accel(best)), 4.5, "fill-accent")
p.label(best + 30, 58.5, f"best at {best}:1")
p.save(S + "accel")

# 6: backlash between two teeth
f = Fig(640, 250)
f.path([(80, 60), (200, 60), (200, 170), (270, 170), (270, 60), (370, 60), (370, 170), (440, 170), (440, 60), (560, 60)], "line")
f.path([(284, 220), (284, 90), (340, 90), (340, 220)], "accent")
f.arrow(342, 130, 368, 130, "second", 6); f.arrow(368, 130, 342, 130, "second", 6)
f.text(382, 134, "", "dim")
f.line(355, 122, 355, 34, "line dash"); f.text(355, 24, "gap: the backlash", "t-second")
f.text(150, 44, "driven gear"); f.text(312, 238, "driving tooth")
f.save(S + "gap")

# 7: output against input, with play
B = play.total
p = Plot((0, 6), (0, 6), "input angle divided by N (degrees)", "output angle (degrees)", h=320, xticks=6, yticks=3)
up = [(0, 0), (B, 0), (6, 6 - B)]
down = [(6, 6 - B), (6 - B, 6 - B), (0, 0)]
p.series(up, "accent"); p.series(down, "second")
p.label(3.4, 1.4, "going forwards"); p.label(1.0, 3.2, "coming back", "t-second")
p.save(S + "loop")
