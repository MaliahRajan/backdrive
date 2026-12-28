import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot


def loop(f, x, y, w, h, closed=True):
    """A battery on the left, a lamp on the right, and a switch in the top wire."""
    mid, sx = y + h / 2, x + w / 2
    f.path([(x, mid - 24), (x, y), (sx - 25, y)], "line").path([(sx + 25, y), (x + w, y), (x + w, mid - 22)], "line")
    f.path([(x + w, mid + 22), (x + w, y + h), (x, y + h), (x, mid + 24)], "line")
    f.line(sx - 25, y, sx + 25, y if closed else y - 22)
    f.rect(x - 24, mid - 24, 48, 48, "box")
    f.text(x, mid - 6, "+"); f.text(x, mid + 16, "−")
    f.circle(x + w, mid, 22, "soft" if closed else "box")


for i, (closed, shift) in enumerate([(False, 0), (True, 0), (True, 1), (True, 2)], 1):
    f = Fig(640, 240)
    loop(f, 120, 50, 400, 140, closed)
    f.text(68, 124, "battery", "dim", "end"); f.text(572, 124, "lamp", "dim", "start")
    spots = [(120, 80), (170, 50), (250, 50), (410, 50), (480, 50), (520, 80), (520, 170), (430, 190), (330, 190), (230, 190), (140, 190)]
    for k, (cx, cy) in enumerate(spots):
        nx, ny = spots[(k + 1) % len(spots)]
        f.circle(cx + (nx - cx) * shift / 3, cy + (ny - cy) * shift / 3, 6, "fill-accent")
    f.text(320, 225, "switch open: nothing moves" if not closed else "switch closed: charge moves all round", "dim")
    f.save(f"voltage-current/loop-{i}")

f = Fig(640, 240)
loop(f, 170, 50, 320, 140)
f.text(118, 112, "pushes", "dim", "end"); f.text(118, 130, "(voltage)", "dim", "end")
f.text(330, 28, "what moves past here each second (current)", "dim")
f.arrow(290, 74, 370, 74, "accent")
f.text(526, 112, "holds it back", "dim", "start"); f.text(526, 130, "(resistance)", "dim", "start")
f.text(330, 224, "conventional current leaves + and returns to −", "dim")
f.save("voltage-current/names")

for i, (v, r) in enumerate([(5, 10), (10, 10), (10, 20), (10, 5)], 1):
    f = Fig(640, 190)
    amps = v / r
    f.text(40, 32, f"{v} V across {r} Ω", "", "start")
    for j, (name, value, full, unit) in enumerate([("voltage", v, 12, "V"), ("resistance", r, 24, "Ω"), ("current", amps, 2.4, "A")]):
        y = 56 + j * 42
        f.text(120, y + 15, name, "dim", "end")
        f.rect(132, y, round(400 * value / full, 1), 20, "soft" if j == 2 else "box", 3)
        f.text(132 + 400 * value / full + 10, y + 15, f"{value:g} {unit}", "", "start")
    f.save(f"voltage-current/ohm-{i}")

p = Plot((0, 12), (0, 1.2), "voltage (V)", "current (A)", xticks=6)
for r, cls in [(10, "accent"), (20, "second")]:
    p.series([(v, v / r) for v in range(0, 13)], cls)
p.label(9.0, 1.05, "10 Ω", "t-accent", "end"); p.label(11.0, 0.40, "20 Ω", "t-second")
p.save("voltage-current/line")


def resistor(f, x, y, name):
    f.rect(x - 34, y - 14, 68, 28, "soft", 4); f.text(x, y + 5, name)


f = Fig(640, 210)
f.text(160, 24, "series: one path", "dim"); f.text(480, 24, "parallel: two paths", "dim")
f.path([(40, 100), (40, 60), (280, 60), (280, 160), (40, 160), (40, 120)], "line")
resistor(f, 110, 60, "20 Ω"); resistor(f, 210, 60, "30 Ω")
f.path([(360, 100), (360, 60), (600, 60), (600, 160), (360, 160), (360, 120)], "line")
f.line(480, 60, 480, 160)
resistor(f, 480, 110, "20 Ω"); resistor(f, 600, 110, "30 Ω")
for x in (40, 360):
    f.line(x - 14, 100, x + 14, 100); f.line(x - 7, 120, x + 7, 120); f.text(x + 22, 114, "12 V", "dim", "start")
f.text(160, 195, "0.24 A everywhere"); f.text(480, 195, "0.60 A + 0.40 A = 1.00 A")
f.save("voltage-current/series-parallel")

for i, branches in enumerate([[], [("20 Ω", 0.6)], [("20 Ω", 0.6), ("30 Ω", 0.4)], [("20 Ω", 0.6), ("30 Ω", 0.4), ("12 Ω", 1.0)]], 1):
    f = Fig(640, 210)
    total = sum(a for _, a in branches)
    f.text(20, 24, f"12 V source gives {total:.1f} A", "", "start")
    f.line(40, 50, 600, 50); f.line(40, 170, 600, 170)
    f.line(40, 50, 40, 100); f.line(40, 120, 40, 170); f.line(26, 100, 54, 100); f.line(33, 120, 47, 120)
    for k, (name, amps) in enumerate(branches):
        x = 180 + k * 150
        f.line(x, 50, x, 170); resistor(f, x, 110, name)
        f.text(x, 196, f"{amps:.1f} A", "t-accent")
    if not branches:
        f.text(320, 115, "no path yet", "dim")
    f.save(f"voltage-current/branch-{i}")

f = Fig(640, 200)
f.text(20, 24, "current from an 11.1 V source with 0.10 Ω inside it, to scale", "dim", "start")
for j, (name, outside) in enumerate([("lamp, 100 Ω", 100.0), ("stalled motor, 7.4 Ω", 7.4), ("spanner, 0.01 Ω", 0.01)]):
    amps = 11.1 / (0.1 + outside)
    y = 48 + j * 46
    f.text(180, y + 17, name, "", "end")
    f.rect(192, y, round(360 * amps / 101, 1), 24, "soft", 2)
    f.text(192 + 360 * amps / 101 + 8, y + 17, f"{amps:.2f} A" if amps < 10 else f"{amps:.0f} A", "", "start")
f.save("voltage-current/short")
