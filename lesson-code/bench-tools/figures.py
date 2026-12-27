import sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

across, bench, checks = import_module("02_meter_across"), import_module("03_supply"), import_module("04_checks")

# 1. the bench
f = Fig(640, 300)
f.rect(20, 40, 600, 220, "box", 10)
f.text(320, 30, "a clear, dry, non-metal top", "dim")
f.box(44, 68, 130, 66, "bench supply", "limit set low")
f.box(44, 164, 130, 66, "multimeter", "leads checked")
f.box(234, 100, 160, 100, "your work", "power off", "soft")
f.box(454, 68, 142, 46, "hand tools")
f.box(454, 130, 142, 46, "eye protection")
f.box(454, 192, 142, 46, "off switch", "in reach")
f.arrow(174, 101, 232, 130); f.arrow(174, 197, 232, 170)
f.text(320, 284, "batteries stay away until the checks are done", "dim")
f.save("bench-tools/bench")

# 2. jacks
f = Fig(640, 260)
f.rect(180, 14, 280, 232, "box", 14)
f.rect(204, 32, 232, 54, "soft", 6); f.text(320, 66, "12.00 V")
f.circle(320, 132, 30); f.line(320, 132, 320, 106, "accent"); f.text(320, 180, "dial", "dim")
for x, name in [(222, "10A"), (288, "mA µA"), (354, "COM"), (420, "V Ω")]:
    f.circle(x, 212, 12); f.circle(x, 212, 4, "fill-ink"); f.text(x, 238, name, "dim")
f.text(170, 196, "current only", "t-accent", "end")
f.arrow(120, 204, 208, 212, "line")
f.text(474, 196, "volts, ohms, beep", "", "start")
f.arrow(510, 204, 436, 212, "line")
f.text(474, 240, "black lead stays in COM", "dim", "start")
f.save("bench-tools/meter")

# 3. parallel and series
def circuit(f, x, title):
    f.text(x + 130, 24, title)
    f.box(x, 90, 70, 80, "supply")
    f.box(x + 190, 90, 70, 80, "load", "", "soft")

f = Fig(640, 260)
circuit(f, 20, "voltage: across")
f.path([(55, 90), (55, 60), (245, 60), (245, 90)], "line"); f.path([(55, 170), (55, 200), (245, 200), (245, 170)], "line")
f.circle(150, 130, 24); f.text(150, 135, "V")
f.path([(150, 106), (150, 60)], "accent"); f.path([(150, 154), (150, 200)], "accent")
f.text(150, 232, "circuit left whole", "dim")
circuit(f, 360, "current: in line")
f.path([(395, 90), (395, 60), (466, 60)], "line"); f.path([(514, 60), (585, 60), (585, 90)], "line")
f.path([(395, 170), (395, 200), (585, 200), (585, 170)], "line")
f.circle(490, 60, 24); f.text(490, 65, "A")
f.text(490, 232, "circuit opened, meter fills the gap", "dim")
f.save("bench-tools/series-parallel")

# 4. the current through a meter placed across a supply
cases = [("battery pack", across.current(0.1)), ("supply, limit 3 A", across.current(0.0, 3.0)),
         ("supply, limit 0.1 A", across.current(0.0, 0.1))]
f = Fig(640, 220)
scale = 390 / max(a for _, a in cases)
for i, (name, amps) in enumerate(cases):
    y = 40 + i * 52
    f.text(170, y + 17, name, "", "end")
    f.rect(184, y, round(max(amps * scale, 3), 1), 26, "soft", 3)
    f.text(184 + max(amps, across.FUSE) * scale + 10, y + 17, f"{amps:.2f} A", "dim", "start")
x = 184 + across.FUSE * scale
f.line(x, 26, x, 190, "line dash"); f.text(x + 4, 208, f"meter fuse, {across.FUSE} A", "t-accent", "start")
f.save("bench-tools/meter-across")

# 5. supply output against load current
p = Plot((0, 200), (0, 14), "current drawn (mA)", "output (V)", xticks=4, yticks=7)
pts = [bench.supply(12.0 / (ma / 1000)) for ma in range(1, 101)]
p.series([(0, 12.0)] + [(i * 1000, v) for v, i, _ in pts])
loads = [2400, 240, 120, 60, 30, 12, 4, 1, 0.2]
p.series([(i * 1000, v) for v, i, mode in map(bench.supply, loads) if mode == "CC" or v == 12.0 and i == 0.1], "second")
for ohms in [1000.0, 240.0, 24.0]:
    v, i, mode = bench.supply(ohms)
    p.circle(p.X(i * 1000), p.Y(v), 4.5, "fill-accent")
    p.label(i * 1000 + 6, v + 0.5, f"{ohms:g} Ω {mode}", "dim")
p.label(30, 10.8, "constant voltage", "t-accent"); p.label(106, 7, "constant current", "t-second")
p.save("bench-tools/cv-cc")

# 6. the harness and the three faults
f = Fig(640, 340)
for i, (name, fault) in enumerate([("sound", "none"), ("broken wire", "broken"), ("bridged", "bridge"), ("swapped", "crossed")]):
    x, y = 30 + (i % 2) * 320, 34 + (i // 2) * 160
    f.text(x + 130, y - 10, name)
    f.box(x, y, 50, 100, "plug"); f.box(x + 210, y, 60, 100, "board", "", "soft")
    a, b, t, u = x + 50, x + 210, y + 22, y + 78
    if fault == "broken":
        f.line(a, t, a + 66, t); f.line(a + 94, t, b, t); f.line(a, u, b, u)
    elif fault == "crossed":
        f.path([(a, t), (a + 50, t), (a + 110, u), (b, u)], "accent"); f.path([(a, u), (a + 50, u), (a + 110, t), (b, t)], "line")
    else:
        f.line(a, t, b, t); f.line(a, u, b, u)
    if fault == "bridge":
        f.line(b - 30, t, b - 30, u, "accent")
    r = checks.ohms(fault, 2, 3)
    f.text(x + 130, y + 122, f"across board: {checks.show(r)} Ω", "dim")
f.save("bench-tools/faults")

# 7. order of checks
f = Fig(640, 200)
steps = [("look", "power off"), ("beep", "each wire"), ("ohms", "plus to minus"), ("set supply", "volts, limit"), ("power", "watch it")]
for i, (a, b) in enumerate(steps):
    x = 12 + i * 126
    f.box(x, 56, 108, 64, a, b, "soft" if i == 4 else "box")
    if i < 4:
        f.arrow(x + 108, 88, x + 124, 88, "line", 6)
f.text(320, 160, "any surprise: stop, power off, find out why", "t-accent")
f.save("bench-tools/order")
