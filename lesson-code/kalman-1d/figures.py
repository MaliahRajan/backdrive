import math, sys, random, runpy, contextlib, io
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
from svg import Fig, Plot, chain

with contextlib.redirect_stdout(io.StringIO()):
    f2 = runpy.run_path(str(HERE / "02_filter.py"))


def bell(x, mean, var):
    return math.exp(-((x - mean) ** 2) / (2 * var)) / math.sqrt(2 * math.pi * var)


def curves(name, items, xlim=(40, 66), ymax=0.45, words=()):
    f = Plot(xlim, (0, ymax), "distance, cm", "", xticks=13 if xlim == (40, 66) else 6, yticks=3)
    for mean, var, cls in items:
        f.series([(xlim[0] + i * (xlim[1] - xlim[0]) / 400, bell(xlim[0] + i * (xlim[1] - xlim[0]) / 400, mean, var)) for i in range(401)], cls)
    for x, y, s, cls in words:
        f.label(x, y, s, cls)
    f.save(f"kalman-1d/{name}")


curves("bell", [(50, 4, "accent"), (50, 16, "second")], words=[(52.6, 0.17, "variance 4", "t-accent"), (58, 0.07, "variance 16", "t-second")])
a, b = (50, 4, "second"), (54, 4, "line dash")
curves("combine-1", [a], words=[(40.5, 0.4, "first estimate: 50, variance 4", "t-second")])
curves("combine-2", [a, b], words=[(40.5, 0.4, "first: 50, variance 4", "t-second"), (55, 0.4, "second: 54", "dim")])
curves("combine-3", [a, b, (52, 2, "accent")], words=[(40.5, 0.4, "combined: 52, variance 2", "t-accent")])
curves("unequal", [(50, 1, "second"), (54, 9, "line dash"), (50.4, 0.9, "accent")],
       words=[(53, 0.4, "50 (variance 1) and 54 (variance 9)", "dim"), (53, 0.34, "gives 50.4", "t-accent")])

lim = (80, 110)
for k, (items, words) in enumerate([
        ([(100, 25, "second")], "before driving: 100, variance 25"),
        ([(100, 25, "line dash"), (95, 26, "second")], "predict: slide 5 cm and widen to 26"),
        ([(95, 26, "second"), (96.2, 16, "line dash")], "a reading arrives: 96.2, variance 16"),
        ([(95, 26, "line dash"), (95.74, 9.9, "accent")], "update: 95.74, variance 9.9")], 1):
    curves(f"cycle-{k}", items, xlim=lim, ymax=0.18, words=[(81, 0.16, words, "t-accent")])

# Gain and variance settling
x, p, hist = 100.0, 25.0, [(0, 25.0)]
ks = []
for i in range(1, 21):
    p += f2["Q"]
    k = p / (p + f2["R"])
    p = (1 - k) * p
    ks.append((i, k))
    hist.append((i, p))
f = Plot((1, 20), (0, 0.8), "step", "K", xticks=19 if False else 1, yticks=4)
f.series(ks)
f.hline(0.2207)
f.label(8, 0.29, "settles near 0.22", "t-accent")
f.save("kalman-1d/gain")


def slip(q, gate):
    random.seed(3)
    truth, x, p = 250.0, 250.0, 1.0
    t, est = [(0, truth)], [(0, x)]
    for i in range(1, 41):
        truth += -(0.0 if 20 < i <= 30 else 5.0) + random.gauss(0, 0.5)
        z = truth + random.gauss(0, 4.0)
        x, p = x - 5, p + q
        if not (gate and abs(z - x) > 3 * (p + 16) ** 0.5):
            k = p / (p + 16)
            x, p = x + k * (z - x), (1 - k) * p
        t.append((i / 2, truth)); est.append((i / 2, x))
    return t, est


for k, (q, gate, words) in enumerate([(0.25, False, "small Q: lags far behind after the slip"),
                                      (25, False, "large Q: follows, but jittery"),
                                      (0.25, True, "small Q with a gate: never comes back")], 1):
    t, est = slip(q, gate)
    f = Plot((0, 20), (0, 260), "seconds", "cm from wall", xticks=4, yticks=4)
    f.series(t, "line dash")
    f.series(est)
    f.label(5, 245, words, "t-accent")
    f.save(f"kalman-1d/slip-{k}")


def side_robot(f, x, floor, cls="soft"):
    f.rect(x - 34, floor - 50, 68, 34, cls)
    f.circle(x - 18, floor - 11, 11)
    f.circle(x + 18, floor - 11, 11)

f = Fig(640, 220)
f.line(20, 180, 620, 180, "axis")
f.line(580, 50, 580, 180, "line")
f.text(580, 40, "wall", "dim")
side_robot(f, 150, 180)
side_robot(f, 205, 180, "accent dash")
f.arrow(184, 105, 576, 105, "second")
f.text(390, 96, "sensor: 96.2 cm to the wall", "t-second")
f.text(205, 115, "plan: 95 cm", "t-accent")
f.text(320, 208, "two answers that disagree a little (gap between the robots exaggerated)", "dim")
f.save("kalman-1d/robot")
