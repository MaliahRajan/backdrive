import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

decode, speed, absolute = import_module("01_decode"), import_module("02_speed"), import_module("03_absolute")

# 1: slotted disc and two sensors
f = Fig(640, 270)
f.circle(170, 130, 105); f.circle(170, 130, 9)
for i in range(20):
    a = 2 * math.pi * i / 20
    f.line(170 + 78 * math.cos(a), 130 + 78 * math.sin(a), 170 + 98 * math.cos(a), 130 + 98 * math.sin(a), "accent")
f.text(170, 160, "slotted disc", "dim")
for name, deg, y in [("sensor A", -18, 62), ("sensor B", 22.5, 146)]:
    a = math.radians(deg); x, yy = 170 + 88 * math.cos(a), 130 + 88 * math.sin(a)
    f.circle(x, yy, 6, "soft"); f.line(x + 8, yy, 360, y + 26, "line dash")
    f.box(360, y, 110, 52, name, "light: 0 or 1")
    f.arrow(470, y + 26, 530, y + 26)
f.text(230, 252, "B sits a quarter of a slot spacing out of step with A", "dim")
f.text(570, 92, "signal A"); f.text(570, 176, "signal B")
f.save("encoders/disc")

# 2: the two square waves
f = Fig(640, 250)
q, x0 = 62, 80
levels = [decode.ORDER[i % 4] for i in range(8)]
for bit, base, name, cls in [(1, 90, "A", "accent"), (0, 170, "B", "second")]:
    pts = []
    for i, s in enumerate(levels):
        y = base - 46 * ((s >> bit) & 1)
        pts += [(x0 + i * q, y), (x0 + (i + 1) * q, y)]
    f.path(pts, cls); f.text(50, base - 18, name)
for i, s in enumerate(levels):
    f.text(x0 + i * q + q / 2, 204, f"{s:02b}", "dim")
    f.line(x0 + i * q, 26, x0 + i * q, 30, "line")
f.text(50, 204, "AB", "dim")
f.text(x0 + 4 * q, 236, "forward in time: A changes a quarter cycle before B", "dim")
f.save("encoders/waves")

# 3: the four states
f = Fig(640, 280)
pos = [(150, 30), (390, 30), (390, 190), (150, 190)]
for s, (x, y) in zip(decode.ORDER, pos):
    f.box(x, y, 100, 56, f"{s:02b}", "", "soft")
f.arrow(254, 48, 386, 48, "accent"); f.arrow(450, 90, 450, 186, "accent")
f.arrow(386, 228, 254, 228, "accent"); f.arrow(190, 186, 190, 90, "accent")
f.text(320, 36, "+1"); f.text(470, 142, "+1", "", "start"); f.text(320, 250, "+1"); f.text(170, 142, "+1", "", "end")
f.text(320, 130, "clockwise round the square: count up", "dim")
f.text(320, 152, "the other way: count down", "dim")
f.text(320, 174, "across a diagonal: a step was missed", "dim")
f.save("encoders/states")

# 4: speed by counting
p = Plot((0, 100), (0, 5), "time (ms)", "speed estimate (rad/s)", xticks=4, yticks=5)
for period, cls in [(0.001, "second"), (0.01, "accent")]:
    pts = []
    for i, v in enumerate(speed.by_counting(period, round(0.1 / period))):
        pts += [(i * period * 1000, v), ((i + 1) * period * 1000, v)]
    p.series(pts, cls)
p.hline(speed.SPEED)
p.label(8, 3.9, "1 ms windows: 0 or 3.14", "t-second"); p.label(60, 3.9, "10 ms windows")
p.label(60, 4.4, "dashed: true 0.5", "dim")
p.save("encoders/speed")

# 5: binary against Gray
f = Fig(640, 230)
for gx, title, code in [(40, "plain binary", lambda n: n), (360, "Gray code", absolute.gray)]:
    f.text(gx + 120, 24, title)
    for n in range(8):
        for row, bit in enumerate([2, 1, 0]):
            on = (code(n) >> bit) & 1
            f.rect(gx + n * 30, 44 + row * 44, 28, 36, "soft" if on else "box", 3)
            f.text(gx + n * 30 + 14, 67 + row * 44, on)
        f.text(gx + n * 30 + 14, 196, n, "dim")
    f.text(gx + 120, 220, "position", "dim")
f.save("encoders/gray")

# 6: angle error from imperfect signals
p = Plot((0, 360), (-2, 2), "true angle (degrees)", "error (degrees)", xticks=4, yticks=4)
p.series([(d, absolute.angle_error(d, offset=0.02)) for d in range(0, 361, 3)], "accent")
p.series([(d, absolute.angle_error(d, gain=1.02)) for d in range(0, 361, 3)], "second")
p.label(20, 1.45, "2% offset"); p.label(200, 1.45, "2% size mismatch", "t-second")
p.save("encoders/error")


# Walk 1: forward, forward, back, decoded one edge at a time
path = [0, 1, 2, 1]                       # quarter cycles from the start
count = 0
for i, here in enumerate(path):
    f = Fig(640, 280)
    q, x0 = 62, 80
    for bit, base, name, cls in [(1, 90, "A", "accent"), (0, 170, "B", "second")]:
        pts = []
        for k in range(8):
            y = base - 46 * ((decode.ORDER[k % 4] >> bit) & 1)
            pts += [(x0 + k * q, y), (x0 + (k + 1) * q, y)]
        f.path(pts, cls); f.text(50, base - 18, name)
    x = x0 + here * q + q / 2
    f.line(x, 28, x, 188, "line dash")
    f.circle(x, 196, 6, "fill-accent")
    pair = decode.ORDER[here % 4]
    step = 0 if i == 0 else decode.decode(decode.ORDER[path[i - 1] % 4], pair)
    count += step
    f.text(80, 236, f"AB = {pair:02b}", "", "start")
    f.text(240, 236, "start" if i == 0 else f"step {step:+d}", "", "start")
    f.text(380, 236, f"count {count}", "t-accent", "start")
    f.text(80, 264, "the dot marks where the disc is now", "dim", "start")
    f.save(f"encoders/count-{i + 1}")

# Walk 2: a reading that passes the end of the turn
zero, now = 3900, 180
plain = now - zero
short = absolute.change(zero, now)
cx, cy, r = 190, 160, 100


def at(counts, radius):
    a = 2 * math.pi * counts / absolute.COUNTS
    return cx + radius * math.sin(a), cy - radius * math.cos(a)


for i in range(5):
    f = Fig(640, 310)
    f.circle(cx, cy, r)
    f.line(*at(0, r - 8), *at(0, r + 8), "line"); f.text(cx, cy - r - 16, "0 | 4095", "dim")
    for k in (1024, 2048, 3072):
        x, y = at(k, r - 18); f.text(x, y + 4, k, "dim")
    f.circle(*at(zero, r), 7, "fill-ink")
    x, y = at(zero, r + 24); f.text(x - 6, y, f"zero {zero}", "", "end")
    if i >= 1:
        f.circle(*at(now, r), 7, "fill-accent")
        x, y = at(now, r + 22); f.text(x + 8, y, f"now {now}", "t-accent", "start")
    if i == 2:
        pts = [at(zero + plain * k / 60, r - 36) for k in range(61)]
        f.path(pts, "second"); f.arrow(*pts[-2], *pts[-1], "second")
    if i >= 3:
        pts = [at(zero + short * k / 20, r - 36) for k in range(21)]
        f.path(pts, "accent"); f.arrow(*pts[-3], *pts[-1], "accent")
    lines = [[f"stored zero: {zero}"],
             [f"stored zero: {zero}", f"new reading: {now}"],
             [f"{now} − {zero} = {plain}", "the long way round"],
             [f"{plain} + {absolute.COUNTS} = {short:+d}", "the short way round"],
             [f"{short} × 360 / {absolute.COUNTS}", f"= {short * 360 / absolute.COUNTS:.1f}° from level"]][i]
    for k, s in enumerate(lines):
        f.text(390, 140 + k * 28, s, "", "start")
    f.save(f"encoders/wrap-{i + 1}")
