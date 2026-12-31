import contextlib, io, runpy, statistics, sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
from svg import Fig, Plot


def program(name):
    with contextlib.redirect_stdout(io.StringIO()):
        return runpy.run_path(str(HERE / name))


data = program("01_readings.py")["readings"]
mean, sd = statistics.mean(data), statistics.stdev(data)

f = Plot((0, 50), (47, 54), "reading number", "cm", xticks=5, yticks=7)
f.hline(50)
for i, r in enumerate(data):
    f.circle(f.X(i + 1), f.Y(r), 3.2, "fill-ink")
f.label(50, 53.6, "dashed line: the true 50 cm", "dim", "end")
f.save("sensor-noise/dots")


def histogram(f, values, top=200, unit=12, counts=True):
    """Bars for bins 0.5 cm wide, centred on 48, 48.5, ... 53.5."""
    for k in range(12):
        centre = 48 + k * 0.5
        count = sum(1 for v in values if centre - 0.25 <= v < centre + 0.25)
        x = 50 + k * 46
        if count:
            f.rect(x, top - count * unit, 40, count * unit, "soft", 2)
            if counts:
                f.text(x + 20, top - count * unit - 6, str(count), "dim")
        f.text(x + 20, top + 18, f"{centre:g}", "dim")
    f.line(40, top, 610, top)
    f.text(325, top + 38, "reading, cm (each bar is 0.5 cm wide)", "dim")


for i, n in enumerate([5, 15, 50], 1):
    f = Fig(640, 250)
    histogram(f, data[:n], top=200, unit=12)
    f.text(50, 20, f"first {n} readings", "", "start")
    f.save(f"sensor-noise/pile-{i}")

f = Fig(640, 260)
histogram(f, data, top=200, unit=11, counts=False)
X = lambda cm: 50 + 20 + (cm - 48) * 92
for cm, cls in [(mean, "accent"), (mean - sd, "second dash"), (mean + sd, "second dash")]:
    f.line(X(cm), 34, X(cm), 200, cls)
f.text(X(mean), 24, f"mean {mean:.2f}", "t-accent")
f.text(X(mean + sd) + 6, 48, f"+ {sd:.2f}", "t-second", "start")
f.text(X(mean - sd) - 6, 48, f"- {sd:.2f}", "t-second", "end")
f.save("sensor-noise/spread")

four = data[:4]
m4 = sum(four) / 4
squares = [(v - m4) ** 2 for v in four]
for step in range(1, 5):
    f = Fig(640, 250)
    X = lambda cm: 60 + (cm - 48.5) * 180
    for k, v in enumerate(four):
        y = 44 + k * 38
        f.circle(X(v), y, 6, "fill-ink")
        f.text(X(v), y - 11, f"{v:.1f}", "dim")
        if step >= 2:
            f.line(X(m4), y, X(v), y, "second")
            d = v - m4
            f.text(590, y + 4, f"{d:+.3f}" if step == 2 else f"{d * d:.3f}", "t-second", "end")
    f.line(X(m4), 24, X(m4), 176, "accent")
    f.text(X(m4), 194, f"mean {m4:.3f} cm", "t-accent")
    if step >= 2:
        f.text(590, 20, "distance from mean" if step == 2 else "squared", "dim", "end")
    words = ["Four readings and their mean.", "How far each one is from the mean.",
             f"Squared, so that no minus signs cancel. Sum: {sum(squares):.3f}",
             f"Divide by 3: {sum(squares) / 3:.3f}. Square root: {(sum(squares) / 3) ** 0.5:.2f} cm."][step - 1]
    f.text(320, 232, words, "")
    f.save(f"sensor-noise/sd-{step}")

f = Plot((0, 64), (0, 1.2), "readings in each average", "spread, cm", xticks=8, yticks=6)
f.series([(n, sd and 1 / n ** 0.5) for n in [x / 2 for x in range(2, 129)]])
for n, v in [(1, 0.971), (4, 0.496), (16, 0.254), (64, 0.124)]:
    f.circle(f.X(n), f.Y(v), 4.5, "fill-ink")
f.label(20, 0.75, "curve: 1 / square root of n", "t-accent")
f.label(20, 0.62, "dots: the program's 2000 trials", "dim")
f.save("sensor-noise/average")

wild = program("03_outlier.py")["readings"]
order = sorted(wild)
for step in range(1, 5):
    f = Fig(640, 170)
    shown = wild if step == 1 else order
    for k, v in enumerate(shown):
        x = 24 + k * 86
        out = step >= 3 and (k < step - 2 or k > 6 - (step - 2))
        if step == 4:
            out = k != 3
        f.rect(x, 50, 74, 42, "soft" if step == 4 and k == 3 else "box")
        f.text(x + 37, 76, f"{v:.1f}", "dim" if out else "")
        if out:
            f.line(x + 14, 98, x + 60, 98, "second")
    words = ["As they arrived, in cm.", "Sorted from smallest to largest.",
             "Cross off one from each end.", f"Keep going until one is left: the median, {order[3]:.1f} cm."][step - 1]
    f.text(320, 140, words)
    f.save(f"sensor-noise/median-{step}")

f = Fig(640, 210)
for row, (title, shift, wide) in enumerate([("noisy, no bias", 0.0, 1.0), ("little noise, biased", 2.0, 0.25)]):
    y = 66 + row * 84
    X = lambda cm: 200 + (cm - 47) * 72
    f.line(X(47), y, X(53), y, "axis")
    f.line(X(50), y - 34, X(50), y + 10, "line dash")
    for k, v in enumerate(data[:30]):
        f.circle(X(50 + shift + (v - 50) * wide), y - 8 - (k % 3) * 7, 3, "fill-ink")
    f.text(20, y - 8, title, "", "start")
for cm in [47, 48, 49, 50, 51, 52, 53]:
    f.text(200 + (cm - 47) * 72, 184, f"{cm}", "dim")
f.text(416, 204, "cm; the dashed line is the truth", "dim")
f.save("sensor-noise/bias")


def side_robot(f, x, floor, cls="soft"):
    f.rect(x - 34, floor - 50, 68, 34, cls)
    f.circle(x - 18, floor - 11, 11)
    f.circle(x + 18, floor - 11, 11)

f = Fig(640, 230)
f.line(20, 190, 620, 190, "axis")
side_robot(f, 90, 190)
f.line(520, 40, 520, 190, "line")
f.text(520, 30, "wall, 50 cm from the sensor", "dim")
for i, r in enumerate(data[:3]):
    y = 70 + 30 * i
    x = 124 + (r - 46) * 99
    f.arrow(124, y, x, y, "second")
    f.text(300, y - 7, f"reading {i + 1}: {r} cm", "t-second")
f.text(320, 215, "same robot, same wall, three answers (ends stretched to show the gap)", "dim")
f.save("sensor-noise/robot")
