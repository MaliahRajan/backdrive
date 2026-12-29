import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

damping, kick, noise, filt = (import_module(n) for n in ["01_damping", "02_kick", "03_noise", "04_filter"])
thin = lambda t: t[::10]

f = Fig(640, 240)
f.box(16, 56, 84, 52, "target")
f.circle(142, 82, 18); f.text(142, 87, "−")
f.box(200, 56, 92, 52, "× Kp", "spring", "soft")
f.circle(350, 82, 18); f.text(350, 87, "−")
f.box(410, 56, 84, 52, "motor", "torque")
f.box(536, 56, 88, 52, "joint", "angle")
for a, b in [(100, 124), (160, 200), (292, 332), (368, 410), (494, 536)]:
    f.arrow(a, 82, b, 82)
f.path([(580, 108), (580, 208), (142, 208)], "line"); f.arrow(142, 208, 142, 100)
f.box(400, 136, 108, 46, "rate", "how fast?")
f.box(246, 136, 92, 46, "× Kd", "damper", "soft")
f.arrow(580, 159, 508, 159, "second")
f.arrow(400, 159, 338, 159, "second")
f.path([(292, 136), (292, 122), (350, 122)], "second"); f.arrow(350, 122, 350, 100, "second")
f.text(180, 72, "error", "dim"); f.text(361, 228, "measured angle", "dim")
f.save("derivative/loop")

p = Plot((0, 2), (0, 1), "time (s)", "angle (rad)", xticks=4)
p.hline(0.5)
for kd, cls in [(0.0, "line"), (0.1, "second"), (0.35, "accent")]:
    p.series(thin(damping.simulate(2.0, kd, seconds=2.0)), cls)
p.label(0.36, 0.86, "Kd 0", "dim"); p.label(0.42, 0.67, "Kd 0.1", "t-second"); p.label(0.55, 0.41, "Kd 0.35"); p.label(1.7, 0.54, "target", "dim")
p.save("derivative/damping")

p = Plot((0, 0.6), (0, 0.6), "time (s)", "angle (rad)", xticks=3, yticks=3)
p.hline(0.5)
p.series(thin(kick.run("error", seconds=0.6)[0]), "second")
p.series(thin(kick.run("measurement", seconds=0.6)[0]), "accent")
p.label(0.13, 0.555, "on error", "t-second"); p.label(0.23, 0.26, "on measurement")
p.save("derivative/kick")

period = 0.001
angles = noise.readings(period, seconds=0.1)
times = [i * period for i in range(len(angles) - 1)]
p = Plot((0, 0.1), (-2, 2), "time (s), arm held still", "D torque (N·m)", xticks=5)
p.series(list(zip(times, noise.d_torque(angles, period))), "second")
p.series(list(zip(times, noise.d_torque(angles, period, 0.02))), "accent")
p.label(0.045, 1.7, "unfiltered", "t-second"); p.label(0.07, -1.7, "20 ms filter")
p.save("derivative/noise")

periods = [0.01, 0.008, 0.006, 0.005, 0.004, 0.003, 0.002, 0.0015, 0.001]
p = Plot((0, 10), (0, 0.6), "loop period (ms)", "jitter (N·m rms)", xticks=5, yticks=3)
p.series([(t * 1000, noise.rms(noise.d_torque(noise.readings(t, seconds=20.0), t))) for t in reversed(periods)])
for t in [0.001, 0.002, 0.005, 0.01]:
    v = noise.rms(noise.d_torque(noise.readings(t, seconds=20.0), t))
    p.circle(p.X(t * 1000), p.Y(v), 4.5, "fill-accent"); p.label(t * 1000 - 0.1 if t == 0.01 else t * 1000 + 0.2, v - 0.012 if t == 0.001 else v + 0.025, f"{v:.3f}", anchor="end" if t == 0.01 else "start")
p.save("derivative/rate-noise")

p = Plot((0, 1.5), (0, 0.8), "time (s)", "angle (rad)", xticks=3)
p.hline(0.5)
for tau, cls in [(0.005, "accent"), (0.1, "line"), (0.4, "second")]:
    p.series(thin(filt.step_response(tau, seconds=1.5)), cls)
p.label(0.3, 0.68, "400 ms filter", "t-second"); p.label(0.08, 0.53, "100 ms", "dim"); p.label(0.55, 0.53, "5 ms")
p.save("derivative/lag")

# Walk, part 1: the spring and the damper at one instant (Example 1.1)
target, angle, speed, kp, kd = 0.5, 0.4, 2.0, 2.0, 0.35
spring, damper = kp * (target - angle), -kd * speed
X = lambda a: 60 + a / 0.6 * 520
for k in range(1, 5):
    f = Fig(640, 230)
    f.line(X(0), 80, X(0.6), 80, "axis")
    for a in (0, 0.2, 0.4, 0.6):
        f.line(X(a), 75, X(a), 85, "line"); f.text(X(a), 102, f"{a:g} rad", "dim")
    f.line(X(target), 42, X(target), 80, "line dash"); f.text(X(target) + 8, 48, "target", "dim", "start")
    f.circle(X(angle), 80, 9, "fill-accent"); f.text(X(angle) - 14, 62, "joint", "dim", "end")
    f.text(20, 22, f"error {target - angle:.1f} rad", "", "start")
    if k >= 2:
        f.arrow(X(angle), 134, X(angle) + spring * 300, 134, "accent")
        f.text(X(angle) + spring * 300 + 10, 138, f"spring +{spring:.2f} N·m", "t-accent", "start")
    if k >= 3:
        f.text(620, 22, f"moving at +{speed:g} rad/s", "", "end")
        f.arrow(X(angle), 166, X(angle) + damper * 300, 166, "second")
        f.text(X(angle) + damper * 300 - 10, 170, f"damper {damper:.2f} N·m", "t-second", "end")
    if k >= 4:
        f.arrow(X(angle), 200, X(angle) + (spring + damper) * 300, 200, "line")
        f.text(X(angle) + (spring + damper) * 300 - 10, 204, f"sum {spring + damper:.2f} N·m", "", "end")
    f.save(f"derivative/brake-{k}")

# Walk, part 2: one damper after another
gains = [(0.0, "0"), (0.1, "0.1"), (0.35, "0.35"), (0.8, "0.8")]
for k, (kd, name) in enumerate(gains, 1):
    p = Plot((0, 2), (0, 1), "time (s)", "angle (rad)", h=340, xticks=4)
    p.hline(0.5)
    for old, _ in gains[:k - 1]:
        p.series(thin(damping.simulate(2.0, old, seconds=2.0)), "line dash")
    trace = damping.simulate(2.0, kd, seconds=2.0)
    p.series(thin(trace), "accent")
    over, settled = damping.measures(damping.simulate(2.0, kd))
    p.label(1.97, 0.93, f"Kd {name}: overshoot {over:.0f}%", "t-accent", "end")
    p.label(1.97, 0.85, f"settled after {settled:.2f} s", "t-accent", "end")
    p.label(1.97, 0.04, "dashed: earlier gains" if k > 1 else "", "dim", "end")
    p.save(f"derivative/amounts-{k}")

# Walk, part 3: the first two readings after the target jumps
trace, asked = kick.run("error", seconds=0.01)
a1 = trace[round(kick.PERIOD / kick.DT) - 1][1]
d0 = kick.KD * 0.5 / kick.PERIOD
d1 = kick.KD * ((0.5 - a1) - 0.5) / kick.PERIOD
_, asked_m = kick.run("measurement", seconds=0.01)
heads = ["before the step", "first reading", "1 ms later"]
rows = [("target (rad)", ["0", "0.5", "0.5"]), ("angle (rad)", ["0", "0", f"{a1:.4f}"]),
        ("error (rad)", ["0", "0.5", f"{0.5 - a1:.4f}"])]
for k in range(1, 5):
    f = Fig(640, 306 if k == 4 else 270)
    for i, h in enumerate(heads):
        f.text(250 + i * 150, 24, h, "dim")
    f.line(16, 36, 624, 36, "axis")
    for j, (name, vals) in enumerate(rows):
        f.text(20, 62 + j * 30, name, "", "start")
        for i, v in enumerate(vals[:2 if k < 3 else 3]):
            f.text(250 + i * 150, 62 + j * 30, v)
    if k >= 2:
        f.rect(16, 144, 608, 44, "soft")
        f.text(24, 171, "D on error (N·m)", "", "start")
        f.text(400, 171, f"{d0:.0f}", "t-second")
        if k >= 3:
            f.text(550, 171, f"{d1:.2f}", "t-second")
        f.text(320, 294 if k == 4 else 258, f"request: {asked[0][1]:.0f} N·m" + (f", then {asked[1][1]:.2f} N·m" if k >= 3 else ""), "t-second")
    if k >= 4:
        a1m = kick.run("measurement", seconds=0.01)[0][round(kick.PERIOD / kick.DT) - 1][1]
        f.text(20, 214, "angle, other run (rad)", "", "start")
        for i, v in enumerate(["0", "0", f"{a1m:.5f}"]):
            f.text(250 + i * 150, 214, v)
        f.rect(16, 230, 608, 44, "box")
        f.text(24, 257, "D on measurement (N·m)", "", "start")
        f.text(400, 257, f"{abs(asked_m[0][1] - kick.KP * 0.5):.0f}", "t-accent")
        f.text(550, 257, f"{-kick.KD * a1m / kick.PERIOD:.2f}", "t-accent")
    f.save(f"derivative/jump-{k}")
