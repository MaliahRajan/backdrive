import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

N = "rates-sums"


def position(t):
    return 5 * t * t


curve = [(i / 20, position(i / 20)) for i in range(81)]

items = [("readings", "20 cm, 45 cm"), ("change", "25 cm"), ("time taken", "1 s"), ("rate", "25 cm/s")]
for i, words in enumerate(["two readings, at 2 s and at 3 s", "subtract: later minus earlier", "subtract the times too", "divide the change by the time"], 1):
    f = Fig(640, 130)
    chain(f, 16, items[:i] + [("?", "")] * (4 - i), (i - 1,))
    f.text(320, 108, words, "dim")
    f.save(f"{N}/rate-{i}")

for frame, h in enumerate([2, 1, 0.5, 0], 1):
    p = Plot((0, 4), (0, 80), "time (s)", "position (cm)", xticks=4)
    p.series(curve, "line")
    slope = (position(2 + h) - position(2)) / h if h else 20
    ends = (max(1.0, 2 - 20 / slope), min(4.0, max(3.5, 2 + h)))
    p.series([(t, position(2) + slope * (t - 2)) for t in ends], "accent")
    p.circle(p.X(2), p.Y(20), 4, "fill-accent")
    if h:
        p.circle(p.X(2 + h), p.Y(position(2 + h)), 4, "fill-accent")
    p.label(0.3, 60, f"h = {h} s: slope {slope:g} cm/s" if h else "the tangent: slope 20 cm/s")
    p.save(f"{N}/shrink-{frame}")

for frame, dt in enumerate([1, 0.5, 0.25, 0.1], 1):
    p = Plot((0, 4), (0, 40), "time (s)", "speed (cm/s)", xticks=4)
    total = 0
    for i in range(round(4 / dt)):
        v = 10 * i * dt
        total += v * dt
        p.raw(f'<rect class="soft" x="{p.X(i * dt):.1f}" y="{p.Y(v):.1f}" width="{p.X(dt) - p.X(0):.1f}" height="{p.Y(0) - p.Y(v):.1f}"/>')
    p.series([(0, 0), (4, 40)], "accent")
    p.label(0.3, 30, f"dt = {dt} s: sum {total:g} cm")
    p.save(f"{N}/sum-{frame}")

p = Plot((0, 4), (0, 40), "time (s)", "speed (cm/s)", xticks=4)
p.series([(0, 0), (4, 40)], "accent")
p.label(0.3, 32, "speed = 10 t")
p.label(2.6, 8, "area = distance", "")
p.save(f"{N}/speed")

p = Plot((0, 4), (0, 80), "time (s)", "position (cm)", xticks=4)
p.series(curve, "line")
for t, d in enumerate([0, 5, 20, 45, 80]):
    p.circle(p.X(t), p.Y(d), 4, "fill-accent")
p.label(0.3, 60, "readings once a second")
p.save(f"{N}/position")

# Whole-centimetre readings just after 2 s: two pairs of readings 0.01 s apart.
def whole(t):
    return math.floor(position(t) + 0.5)


for frame, pair in enumerate([None, (2.0, 2.01), (2.02, 2.03)], 1):
    p = Plot((1.98, 2.06), (19, 22), "time (s)", "position (cm)", xticks=4, yticks=3)
    ts = [1.98 + i * 0.0002 for i in range(401)]
    p.series([(t, position(t)) for t in ts], "line")
    p.series([(t, whole(t)) for t in ts], "accent")
    words = "readings in whole cm"
    if pair:
        for t in pair:
            p.circle(p.X(t), p.Y(whole(t)), 5, "fill-ink")
        rate = (whole(pair[1]) - whole(pair[0])) / 0.01
        words = f"{whole(pair[0])} then {whole(pair[1])} cm: {rate:.0f} cm/s"
    p.label(1.99, 21.6, words)
    p.save(f"{N}/steps-{frame}")

p = Plot((0, 60), (0, 30), "time (s)", "error in distance (cm)", xticks=4, yticks=3)
p.series([(0, 0), (60, 30)], "accent")
p.label(4, 24, "sensor 0.5 cm/s high")
p.save(f"{N}/drift")
