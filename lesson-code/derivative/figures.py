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
