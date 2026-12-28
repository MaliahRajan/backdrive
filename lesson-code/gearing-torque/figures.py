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
f.box(16, 90, 90, 56, "motor", "400 rad/s")
f.line(106, 118, 180, 118)
f.rect(180, 98, 22, 40, "soft", 4); f.rect(180, 138, 22, 100, "box", 4)
f.text(191, 88, "12 teeth", "dim"); f.text(170, 200, "60 teeth", "dim", "end")
f.line(202, 188, 330, 188)
f.rect(330, 163, 22, 50, "soft", 4); f.rect(330, 63, 22, 100, "box", 4)
f.text(362, 208, "15 teeth", "dim", "start"); f.text(341, 52, "60 teeth", "dim")
f.line(352, 113, 500, 113)
f.box(500, 85, 124, 56, "joint", "20 rad/s")
f.text(266, 177, "middle shaft", "dim"); f.text(266, 206, "80 rad/s", "dim")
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
f.path([(270, 220), (270, 90), (326, 90), (326, 220)], "accent")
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


# Walk 1: teeth passing through the mesh
SMALL_T, BIG_T = 12, 36
RATIO = BIG_T / SMALL_T
for i, turns in enumerate([0, 1, RATIO, RATIO]):
    f = Fig(640, 310)
    m = 7
    a, b = 200, 200 + m * (SMALL_T + BIG_T) / 2
    spin_a, spin_b = 2 * math.pi * turns, -2 * math.pi * turns / RATIO
    gear(f, a, 142, SMALL_T, m, "soft", spin_a)
    gear(f, b, 142, BIG_T, m, "box", math.pi / BIG_T + spin_b)
    for cx, rad, spin in [(a, 26, spin_a), (b, 100, spin_b)]:
        x, y = cx + rad * math.sin(spin), 142 - rad * math.cos(spin)
        f.line(cx, 142, x, y, "line")
        f.circle(x, y, 6, "fill-accent")
    f.text(130, 118, f"{SMALL_T} teeth", "dim", "end")
    f.text(515, 118, f"{BIG_T} teeth", "dim", "start")
    if i < 3:
        passed = round(turns * SMALL_T)
        f.text(130, 142, f"turns: {turns:g}", "t-accent", "end")
        f.text(515, 142, f"turns: {['0', '1/3', '1'][i]}", "t-accent", "start")
        f.text(320, 300, f"teeth passed through the meeting point: {passed}")
    else:
        mesh = a + m * SMALL_T / 2
        f.line(a, 142, mesh, 142, "accent")
        f.line(mesh, 142, b, 142, "second")
        f.arrow(mesh, 100, mesh, 140, "line")
        f.text(130, 142, "radius 1", "t-accent", "end")
        f.text(515, 142, f"radius {RATIO:g}", "t-second", "start")
        f.text(320, 300, f"same force, {RATIO:g} times the radius: {RATIO:g} times the torque")
    f.save(f"{S}teeth-{i + 1}")

# Walk 2: from too weak to strong enough
ideal = out.HOLD / out.STALL
least = math.ceil(out.HOLD / (out.ETA * out.STALL))
rows = [("motor alone", out.STALL), (f"{ideal:.0f}:1, no losses", out.output(round(ideal), 1.0)[0]),
        (f"{ideal:.0f}:1, with losses", out.output(round(ideal))[0]), (f"{least}:1, with losses", out.output(least)[0]),
        ("100:1, with losses", out.output(100)[0])]
for i in range(len(rows)):
    f = Fig(640, 260)
    left, scale = 190, 165
    for k, (name, torque) in enumerate(rows[:i + 1]):
        y = 34 + k * 40
        f.text(left - 10, y + 17, name, "", "end")
        f.rect(left, y, round(torque * scale, 1), 24, "soft" if k == i else "box", 3)
        end = left + torque * scale
        at_x = max(end + 8, left + out.HOLD * scale + 10) if -60 < end - left - out.HOLD * scale < 20 else end + 8
        f.text(at_x, y + 17, f"{torque:.2f} N·m", "dim", "start")
    x = left + out.HOLD * scale
    f.line(x, 26, x, 234, "second dash")
    f.text(x, 18, f"needed to hold: {out.HOLD:.3f} N·m", "t-second")
    f.text(left, 252, "stall torque at the joint", "dim", "start")
    f.save(f"{S}choose-{i + 1}")

# Walk 3: crossing the gap when the motor turns back
K, W, X0 = 50, 90, 40
for i, (motor, joint, way) in enumerate([(6, 6 - play.total, 1), (6 - play.total / 2, 6 - play.total, -1),
                                         (6 - play.total, 6 - play.total, -1), (3, 3, -1)]):
    f = Fig(640, 280)
    s, t = X0 + K * joint, X0 + K * motor
    e = s + W + K * play.total
    f.path([(s - 100, 190), (s, 190), (s, 80), (e, 80), (e, 190), (e + 100, 190)], "line")
    f.path([(t, 236), (t, 100), (t + W, 100), (t + W, 236)], "accent")
    f.text(t + W / 2, 140, "driving", "t-accent"); f.text(t + W / 2, 156, "tooth", "t-accent")
    f.text(s - 56, 176, "driven gear")
    f.arrow(t + W / 2 - 26 * way, 216, t + W / 2 + 26 * way, 216, "accent")
    if i in (0, 3):
        f.arrow((s + e) / 2 - 26 * way, 30, (s + e) / 2 + 26 * way, 30, "second")
        f.text((s + e) / 2, 20, "joint moves", "t-second")
    else:
        f.text((s + e) / 2, 30, "joint stays still", "t-second")
    f.text(40, 262, f"motor angle ÷ N: {motor:.2f}°", "t-accent", "start")
    f.text(600, 262, f"joint angle: {joint:.2f}°", "t-second", "end")
    f.save(f"{S}play-{i + 1}")
