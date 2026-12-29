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


# 7. Walk: a spanner dropped across a battery (the worked example's illustrative values).
VOLTS, INSIDE, SPANNER = 12.0, 0.1, 0.01
amps = VOLTS / (INSIDE + SPANNER)
heat = amps ** 2 * SPANNER
for k in range(1, 5):
    f = Fig(640, 270)
    f.rect(60, 120, 200, 110, "soft")
    f.text(160, 168, f"{VOLTS:g} V battery")
    f.text(160, 190, f"{INSIDE:g} Ω inside", "dim")
    for x, sign in ((95, "+"), (225, "−")):
        f.rect(x - 12, 100, 24, 20, "box", 2); f.text(x, 140, sign)
    if k == 1:
        f.text(320, 40, "nothing joins the terminals: no current flows", "dim")
    else:
        f.rect(80, 58, 160, 18, "box", 8); f.text(160, 50, f"spanner, {SPANNER:g} Ω")
        f.line(95, 76, 95, 100, "line"); f.line(225, 76, 225, 100, "line")
    if k >= 3:
        f.path([(95, 100), (95, 67), (225, 67), (225, 100)], "second")
        f.text(300, 120, f"loop: {INSIDE:g} + {SPANNER:g} = {INSIDE + SPANNER:.2f} Ω", "", "start")
        f.text(300, 145, f"current: {VOLTS:g} / {INSIDE + SPANNER:.2f} = {amps:.0f} A", "", "start")
    if k == 4:
        f.text(300, 180, f"heat in the spanner: {heat:.0f} W", "t-second", "start")
        f.text(300, 205, "very hot, very quickly", "t-second", "start")
        f.text(320, 258, "rings and watches off, terminals covered, eye protection on", "dim")
    f.save(f"bench-tools/spanner-{k}")

# 8. Walk: putting the meter in line. Red goes to the supply side of the gap, so the reading is positive.
board = 1000.0
reading = across.VOLTS / (board + across.METER + across.LEADS) * 1000
titles = ["supply off, stored charge gone", "red lead to the mA jack, dial on DC current", "supply off: open the plus wire",
          "clip the meter into the gap", "switch on, read, switch off", "disconnect, and move the red lead"]
for k in range(1, 7):
    f = Fig(640, 310)
    on = k == 5
    f.text(320, 30, titles[k - 1])
    f.box(40, 60, 100, 100, "supply", "on" if on else "off", "soft" if on else "box")
    f.box(500, 60, 100, 100, "board")
    f.line(140, 140, 500, 140, "line"); f.text(320, 158, "minus wire", "dim")
    if k <= 2:
        f.line(140, 80, 500, 80, "line")
    else:
        f.line(140, 80, 260, 80, "line"); f.line(380, 80, 500, 80, "line")
    f.text(200, 68, "plus wire", "dim")
    f.rect(230, 192, 180, 104, "box", 10)
    f.rect(266, 204, 108, 30, "soft", 4)
    f.text(320, 224, f"{reading:.1f} mA" if on else "")
    red = 265 if 2 <= k <= 5 else 375
    for x, name in ((265, "mA µA"), (320, "COM"), (375, "V Ω")):
        f.circle(x, 262, 8, "fill-accent" if x == red else "box"); f.text(x, 286, name, "dim")
    if k in (4, 5):
        f.path([(265, 254), (265, 244), (200, 244), (200, 80), (260, 80)], "accent")
        f.path([(320, 254), (320, 244), (440, 244), (440, 80), (380, 80)], "line")
        for x in (260, 380):
            f.rect(x - 7, 73, 14, 14, "fill-ink", 2)
        f.text(320, 62, "clipped, nothing held", "dim")
        f.text(188, 230, "red", "t-accent", "end"); f.text(452, 230, "black", "", "start")
        if k == 4:
            f.text(320, 120, "nothing bare touching", "dim")
    elif k == 3:
        f.text(320, 84, "gap", "t-accent")
    if k == 2:
        f.text(430, 230, "red to mA jack", "t-accent", "start")
    if k == 6:
        f.text(430, 230, "red lead back", "t-accent", "start")
        f.text(430, 248, "in V Ω", "t-accent", "start")
    f.save(f"bench-tools/inline-{k}")

# 9. Walk: the checks in order, on the sound harness.
wire = checks.ohms("none", 0, 2)
plus_minus = checks.ohms("none", 0, 1)
LIMIT = 0.05
v, i, mode = bench.supply(1000.0, limit=LIMIT)
titles = ["look, with the power off", "beep each wire from end to end", "read ohms from plus to minus",
          "set the supply, output off", "connect, power on and watch"]
for k in range(1, 6):
    f = Fig(640, 270)
    f.text(320, 26, titles[k - 1])
    f.box(40, 80, 70, 100, "plug"); f.box(440, 80, 90, 100, "board", "", "soft")
    f.line(110, 102, 440, 102, "line"); f.line(110, 158, 440, 158, "line")
    f.text(130, 94, "+", "dim"); f.text(130, 150, "−", "dim")
    if k == 1:
        f.text(320, 220, "stray wire ends, solder blobs, reversed connectors", "dim")
    elif k == 2:
        for x in (112, 438):
            f.circle(x, 102, 7, "fill-accent")
        f.path([(112, 102), (112, 60), (240, 60)], "accent"); f.path([(438, 102), (438, 60), (336, 60)], "accent")
        f.box(240, 44, 96, 32, f"{wire:.2f} Ω")
        f.text(320, 220, "it beeps; then repeat for the minus wire", "dim")
        f.text(320, 240, "and check that neither reaches the other side", "dim")
    elif k == 3:
        f.circle(200, 102, 7, "fill-accent"); f.circle(200, 158, 7, "fill-accent")
        f.path([(200, 102), (240, 130)], "accent"); f.path([(200, 158), (240, 130)], "accent")
        f.box(240, 114, 110, 32, f"{plus_minus:.0f} Ω")
        f.text(320, 220, "near zero would mean stop", "dim")
    elif k == 4:
        f.rect(34, 72, 82, 114, "line dash")
        f.box(190, 56, 200, 34, f"set 12 V, {LIMIT * 1000:.0f} mA", "", "soft")
        f.text(320, 220, "check the voltage at the output leads with the meter", "dim")
        f.text(320, 240, "then switch the output off again", "dim")
    else:
        f.box(190, 56, 200, 34, f"{v:.1f} V, {i * 1000:.0f} mA, {mode}", "", "soft")
        f.text(320, 214, "motor connected? first clamp it or lift the wheels clear;", "dim")
        f.text(320, 232, "keep fingers, hair and loose leads away", "dim")
        f.text(320, 258, "CC, a smell, smoke or a click: switch off", "t-accent")
    f.text(75, 200, "supply end", "dim")
    f.save(f"bench-tools/order-{k}")
