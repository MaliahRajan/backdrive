import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

# A 2-bit and finer converter: the same voltage, more steps
for i, bits in enumerate((1, 2, 3, 4), 1):
    f = Fig(640, 270)
    n = 2 ** bits
    value = 2.0
    reading = int(value / 3.3 * n)
    Y = lambda v: 220 - v * 55
    for k in range(n + 1):
        f.line(200, Y(3.3 * k / n), 300, Y(3.3 * k / n), "axis")
    f.rect(200, Y(3.3 * (reading + 1) / n), 100, 55 * 3.3 / n, "soft", 0)
    f.line(160, Y(value), 340, Y(value), "accent")
    f.text(150, Y(value) + 4, "2.0 V", "t-accent", "end")
    f.text(360, Y(3.3) + 4, "3.3 V", "dim", "start"); f.text(360, Y(0) + 4, "0 V", "dim", "start")
    f.text(450, 120, f"{bits} bit{'s' if bits > 1 else ''}: {n} steps", "", "start")
    f.text(450, 144, f"reading {reading}", "", "start")
    f.text(450, 168, f"step {3.3 / n:.3f} V", "dim", "start")
    f.text(320, 258, "the shaded step is all the number can tell you", "dim")
    f.save(f"analogue-signals/steps-{i}")

p = Plot((0, 3.3), (0, 8), "voltage on the pin (V)", "reading, 3 bits", xticks=3, yticks=4)
pts = []
for k in range(8):
    pts += [(3.3 * k / 8, k), (3.3 * (k + 1) / 8, k)]
p.series(pts)
p.save("analogue-signals/staircase")

f = Fig(640, 240)
f.box(30, 90, 140, 56, "battery +", "up to 12.6 V")
f.line(170, 118, 230, 118); f.box(230, 100, 120, 36, "100 kΩ")
f.line(350, 118, 490, 118); f.circle(400, 118, 4, "fill-ink")
f.box(490, 90, 140, 56, "analogue pin", "up to 2.68 V", "soft")
f.line(400, 118, 400, 146); f.box(340, 146, 120, 36, "27 kΩ")
f.line(400, 182, 400, 206); f.line(370, 206, 430, 206)
f.text(400, 228, "ground, shared with battery minus", "dim")
f.save("analogue-signals/divider")

f = Fig(640, 160)
f.text(20, 22, "12.6 V shared between the two resistors, to scale", "dim", "start")
scale = 45
top = 12.6 * 100 / 127
f.rect(30, 44, top * scale, 44, "box", 3); f.text(30 + top * scale / 2, 71, f"across 100 kΩ: {top:.2f} V")
f.rect(30 + top * scale, 44, (12.6 - top) * scale, 44, "soft", 3)
f.line(30 + top * scale + (12.6 - top) * scale / 2, 88, 500, 120, "line dash")
f.text(500, 138, f"across 27 kΩ: {12.6 - top:.2f} V", "t-accent")
f.save("analogue-signals/share")

def wave(upto_samples, lines, words):
    p = Plot((0, 1), (-1.5, 1.5), "time (s)", "", h=260, xticks=5, yticks=2)
    p.series([(i / 600, math.cos(2 * math.pi * 9 * i / 600)) for i in range(601)], "line dash")
    if lines:
        p.series([(i / 600, math.cos(2 * math.pi * i / 600)) for i in range(601)], "second")
    for i in range(upto_samples):
        t = i / 10
        p.circle(p.X(t), p.Y(math.cos(2 * math.pi * 9 * t)), 4, "fill-ink")
    p.text(320, 14, words, "dim")
    return p
for i, (n, lines, words) in enumerate([
    (0, False, "a 9 Hz wave (dashed)"),
    (4, False, "read it 10 times a second"),
    (11, False, "one second of readings"),
    (11, True, "the readings also fit a 1 Hz wave exactly"),
], 1):
    wave(n, lines, words).save(f"analogue-signals/alias-{i}")

p = Plot((0, 20), (0, 6), "true frequency (Hz)", "frequency seen (Hz)", xticks=4, yticks=3)
p.series([(i / 10, abs(i / 10 - math.floor(i / 100 + 0.5) * 10)) for i in range(201)])
p.hline(5)
p.label(20, 5.3, "half the sample rate", "dim", "end")
p.save("analogue-signals/folding")
