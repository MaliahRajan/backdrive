import math, sys, runpy, contextlib, io
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
from svg import Fig, Plot, chain

with contextlib.redirect_stdout(io.StringIO()):
    m = runpy.run_path(str(HERE / "02_filter.py"))
G, DT, true_tilt, accel_tilt = m["G"], m["DT"], m["true_tilt"], m["accel_tilt"]


def trace(tau=None, bias=1.0, push=True):
    """Angle every 0.05 s. tau None: gyro alone. tau 0: accelerometer alone."""
    alpha = 1.0 if tau is None else tau / (tau + DT)
    angle, out = 0.0, [(0.0, 0.0)]
    for i in range(1, 2001):
        t = i / 100
        rate = (true_tilt(t) - true_tilt((i - 1) / 100)) / DT + bias
        acc = accel_tilt(true_tilt(t), 3.0 if push and 1000 < i <= 1300 else 0.0)
        angle = alpha * (angle + rate * DT) + (1 - alpha) * acc
        if i % 5 == 0:
            out.append((t, angle))
    return out


truth = [(i / 20, true_tilt(i / 20)) for i in range(401)]

f = Plot((0, 20), (-5, 45), "seconds", "degrees", xticks=4, yticks=5)
f.series(truth, "line dash")
f.series(trace(None, push=False))
f.series(trace(0.0, bias=0.0), "second")
f.label(13.5, 40, "gyro alone, biased", "t-accent")
f.label(13.2, 8, "accelerometer alone", "t-second")
f.label(3, 23, "truth (dashed)", "dim", "middle")
f.save("complementary-filter/two")

# One step of the blend, by numbers
for k in (1, 2, 3):
    f = Fig(640, 200)
    f.box(20, 20, 180, 56, "old angle 10.00°", "gyro rate 20°/s")
    f.box(20, 120, 180, 56, "accelerometer", "12.00°", "soft" if k == 1 else "box")
    f.box(240, 20, 180, 56, "gyro side", "10 + 20 × 0.01 = 10.20°", "soft" if k == 1 else "box")
    f.arrow(204, 48, 236, 48)
    if k >= 2:
        f.box(240, 120, 180, 56, "take shares", "0.98 and 0.02", "soft" if k == 2 else "box")
        f.arrow(204, 148, 236, 148)
        f.arrow(330, 80, 330, 116)
    if k >= 3:
        f.box(460, 70, 160, 56, "new angle", "10.236°", "soft")
        f.arrow(424, 148, 456, 110)
    f.save(f"complementary-filter/step-{k}")

f = Plot((0, 10), (0, 20), "time constant tau (seconds)", "degrees", xticks=5, yticks=4)
rows = [(t / 10, m["run"](t / 10, 0.0, True)[0], m["run"](t / 10, 1.0, False)[1]) for t in range(1, 101)]
f.series([(t, p) for t, p, b in rows], "second")
f.series([(t, b) for t, p, b in rows])
f.label(3.4, 15, "error caused by the push", "t-second")
f.label(6.4, 3.5, "error left by gyro bias", "t-accent")
f.save("complementary-filter/tradeoff")

for k, (tau, words) in enumerate([(0.1, "tau 0.1 s: jumps with the push"), (10, "tau 10 s: ignores the push, drifts"), (4, "tau 4 s: some of each")], 1):
    f = Plot((0, 20), (-5, 45), "seconds", "degrees", xticks=4, yticks=5)
    f.series(truth, "line dash")
    f.series(trace(tau))
    f.label(1, 40, words, "t-accent")
    f.save(f"complementary-filter/tau-{k}")

f = Plot((0, 5), (0, 1.2), "seconds after a sudden change", "share", xticks=5, yticks=4)
a = 1 / (1 + DT)
f.series([(i / 100, 1 - a ** i) for i in range(501)], "second")
f.series([(i / 100, a ** i) for i in range(501)])
f.label(2.4, 1.05, "low-pass: the accelerometer's say", "t-second")
f.label(2.4, 0.2, "high-pass: the gyro's say", "t-accent")
f.save("complementary-filter/passes")

# The size check, on a number line from 9.75 to 10.35 m/s^2
X = lambda v: 40 + (v - 9.75) / 0.6 * 560
cases = [(0.5, "0.5"), (1.0, "1"), (2.0, "2"), (3.0, "3")]
for k in (1, 2, 3):
    f = Fig(640, 180)
    f.line(40, 110, 600, 110, "line")
    for v in (9.8, 9.9, 10.0, 10.1, 10.2, 10.3):
        f.line(X(v), 106, X(v), 114, "line")
        f.text(X(v), 132, f"{v:.1f}", "dim")
    f.text(320, 165, "total size of the reading, m/s²", "dim")
    f.circle(X(G), 110, 6, "fill-ink")
    f.text(X(G), 150, "at rest", "dim")
    if k >= 2:
        f.line(X(G + 0.15), 50, X(G + 0.15), 120, "second")
        f.text(X(G + 0.15) + 8, 56, "limit 9.96", "t-second", "start")
    if k >= 3:
        for a, name in cases:
            size = math.hypot(a, G)
            f.circle(X(size), 110, 6, "fill-accent")
            y = 40 if a == 0.5 else 70 if a == 1.0 else 90
            f.line(X(size), y + 6, X(size), 102, "axis")
            f.text(X(size), y, f"push {name}", "t-accent")
    f.save(f"complementary-filter/gate-{k}")

f = Fig(640, 260)
cx, cy, r = 260, 130, 90
f.circle(cx, cy, r, "box")
for deg, name, cls in [(179, "+179°", "line"), (-179, "−179°", "line"), (0, "plain average: 0°", "second")]:
    x, y = cx + r * math.cos(math.radians(deg)), cy - r * math.sin(math.radians(deg))
    f.arrow(cx, cy, x, y, cls)
f.text(cx - r - 12, cy - 12, "+179°", "", "end")
f.text(cx - r - 12, cy + 24, "−179°", "", "end")
f.text(cx + r + 14, cy + 4, "plain average: 0°", "t-second", "start")
f.text(320, 248, "two readings 2° apart, and an average that points the opposite way", "dim")
f.save("complementary-filter/wrap")

f = Fig(640, 260)
f.line(120, 232, 520, 232, "axis")
f.raw('<g transform="rotate(14 320 210)"><rect class="soft" x="290" y="60" width="60" height="140" rx="10"/><rect class="box" x="300" y="84" width="40" height="28" rx="3"/></g>')
f.circle(320, 210, 22)
f.line(320, 210, 320, 40, "line dash")
f.text(352, 44, "lean angle", "t-accent", "start")
f.text(420, 100, "IMU: gyro and accelerometer", "", "start")
f.line(414, 97, 362, 100, "line")
f.text(320, 254, "a two-wheeled robot that must know how far it leans", "dim")
f.save("complementary-filter/robot")
