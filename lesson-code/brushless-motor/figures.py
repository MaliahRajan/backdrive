import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

step, kv, ripple = import_module("01_sixstep"), import_module("02_kv"), import_module("03_ripple")
NAME = "brushless-motor/"


def polar(cx, cy, r, deg):
    return cx + r * math.cos(math.radians(deg)), cy - r * math.sin(math.radians(deg))


# 1: cross-section, one pole pair. Coils sit still outside, the magnet turns inside.
f = Fig(640, 320)
f.circle(230, 160, 140, "box")
for name, at in zip("ABC", (0, 120, 240)):
    for side, mark in ((at, name), (at + 180, name + "′")):
        x, y = polar(230, 160, 108, side)
        f.circle(x, y, 20, "soft"); f.text(x, y + 5, mark)
f.circle(230, 160, 62, "box")
f.arrow(*polar(230, 160, 30, 210), *polar(230, 160, 30, 30), "accent")
f.text(*polar(230, 165, 46, 30), "N"); f.text(*polar(230, 165, 46, 210), "S")
f.text(410, 90, "stator: three coils, fixed", "", "start")
f.text(410, 112, "A, B, C spaced 120° apart", "dim", "start")
f.text(410, 180, "rotor: permanent magnet", "t-accent", "start")
f.text(410, 202, "turns; needs no wires", "dim", "start")
f.save(NAME + "section")

# 2: the three half bridges.
f = Fig(640, 300)
f.line(60, 40, 460, 40, "line"); f.line(60, 260, 460, 260, "line")
f.text(52, 44, "+V", "", "end"); f.text(52, 264, "0 V", "", "end")
for i, name in enumerate("ABC"):
    x = 130 + 140 * i
    f.line(x, 40, x, 66); f.box(x - 34, 66, 68, 40, name + " high", "", "soft" if name == "A" else "box")
    f.line(x, 106, x, 194); f.circle(x, 150, 5, "fill-accent")
    f.box(x - 34, 194, 68, 40, name + " low", "", "soft" if name == "B" else "box"); f.line(x, 234, x, 260)
    f.line(x, 150, x + 52, 150, "accent"); f.text(x + 30, 140, name, "t-accent")
f.text(480, 100, "shaded: on", "", "start"); f.text(480, 124, "state A+ B-", "dim", "start")
f.text(480, 166, "lines: wires", "", "start"); f.text(480, 188, "to the motor", "dim", "start")
f.save(NAME + "bridge")

# 3: the six field directions.
f = Fig(640, 340)
cx, cy = 320, 170
f.circle(cx, cy, 110, "axis")
for state, at in step.FIELD.items():
    f.arrow(cx, cy, *polar(cx, cy, 106, at), "second" if state == "B+ C-" else "line")
    x, y = polar(cx, cy, 138, at)
    f.text(x, y + 4, state, "t-second" if state == "B+ C-" else "")
f.arrow(cx, cy, *polar(cx, cy, 70, 0), "accent")
f.text(cx + 96, cy + 4, "rotor", "t-accent")
f.save(NAME + "vectors")

# 4: what the Hall sensors report over one electrical turn.
f = Fig(640, 290)
X = lambda d: 80 + d * 1.5
for i, name in enumerate(("H1", "H2", "H3")):
    top = 30 + 54 * i
    f.text(64, top + 22, name, "", "end")
    f.path([(X(d), top + (6 if step.halls(d + 0.5)[i] == "1" else 34)) for d in range(0, 360)], "accent")
for start in range(30, 360, 60):
    f.line(X(start), 24, X(start), 204, "axis")
for mid in (15, 60, 120, 180, 240, 300, 345):
    code = step.halls(mid)
    f.text(X(mid), 224, code); f.text(X(mid), 246, step.TABLE[code], "dim")
for d in range(0, 361, 90):
    f.text(X(d), 270, f"{d}°", "dim")
f.text(64, 224, "code", "dim", "end"); f.text(64, 246, "on", "dim", "end")
f.save(NAME + "halls")

# 5: Kt falls as Kv rises.
p = Plot((0, 400), (0, 0.4), "Kv (rpm per volt)", "Kt (N·m per amp)", xticks=4, yticks=4)
p.series([(k, kv.kt_from_kv(k)) for k in range(25, 401, 5)])
for k in (50, 100, 300):
    v = kv.kt_from_kv(k)
    p.circle(p.X(k), p.Y(v), 4.5, "fill-accent"); p.label(k + 8, v + 0.014, f"Kv {k}: {v:.3f}")
p.save(NAME + "kv")

# 6: torque over one electrical turn.
p = Plot((0, 360), (0.6, 1.1), "rotor angle (electrical degrees)", "torque, share of best", xticks=6, yticks=5)
p.series([(d, ripple.six_step(d + 0.01)) for d in range(0, 360)], "accent")
p.series([(0, 1.0), (360, 1.0)], "second")
p.label(130, 1.035, "FOC, perfect angle", "t-second"); p.label(130, 0.78, "six-step")
p.save(NAME + "ripple")

# 7: torque against angle error.
p = Plot((-180, 180), (-1, 1.2), "angle error (electrical degrees)", "torque, share of best", xticks=4, yticks=11)
p.series([(e, ripple.foc(e)) for e in range(-180, 181, 5)])
for e, s in ((0, "no error: 1.00"), (90, "90°: nothing")):
    p.circle(p.X(e), p.Y(ripple.foc(e)), 4.5, "fill-accent")
p.label(8, 1.08, "no error: 1.00"); p.label(96, 0.1, "90°: nothing")
p.save(NAME + "error")


# Step-through 1: two pole pairs, so the electrical angle runs twice as fast as the shaft.
def poles(name, shaft):
    f = Fig(640, 320)
    cx, cy = 190, 160
    for i, coil in enumerate("ABCABC"):
        x, y = polar(cx, cy, 130, 90 - 30 - 60 * i)
        f.circle(x, y, 17, "box"); f.text(x, y + 5, coil, "dim")
    for i in range(4):
        start = shaft + 45 + 90 * i
        north = i % 2 == 0
        (x1, y1), (x2, y2) = polar(cx, cy, 90, start), polar(cx, cy, 90, start + 90)
        f.raw(f'<path class="{"soft" if north else "box"}" d="M{cx} {cy} L{x1:.1f} {y1:.1f} A90 90 0 0 0 {x2:.1f} {y2:.1f} Z"/>')
        x, y = polar(cx, cy, 52, start + 45)
        f.text(x, y + 5, "N" if north else "S")
    f.circle(*polar(cx, cy, 77, shaft + 90), 7, "fill-accent")
    electrical = 2 * shaft
    f.text(380, 40, f"shaft turned {shaft}°", "", "start")
    f.text(380, 64, f"electrical angle {electrical}°", "t-accent", "start")
    ex, ey = 450, 170
    f.circle(ex, ey, 64, "box")
    f.arrow(ex, ey, *polar(ex, ey, 56, 90 + electrical), "accent")
    f.text(ex, 258, "electrical dial", "dim")
    f.text(380, 292, "dot: the same magnet pole throughout", "dim", "start")
    f.save(NAME + f"poles-{name}")


for name, shaft in enumerate((0, 45, 90, 135, 180), 1):
    poles(name, shaft)


# Step-through 2: the cost of holding the joint with two windings of one motor.
def winding(name, rows, words, show):
    """show: per row, how many of speed, current, resistance and heat are filled in."""
    f = Fig(640, 80 + 100 * len(rows))
    heads = ["no-load speed at 24 V", "amps to hold", "resistance", "heat"]
    for j, head in enumerate(heads):
        f.text(150 + 140 * j, 30, head, "dim")
    for i, k in enumerate(rows):
        y = 52 + 100 * i
        kt, r = kv.kt_from_kv(k), kv.rewound_r(k)
        amps = kv.LOAD / kt
        values = [f"{k * kv.VOLTS:.0f} rpm", f"{amps:.1f} A", f"{r:.1f} Ω", f"{amps ** 2 * r:.1f} W"]
        f.text(40, y + 33, f"Kv {k}")
        for j, value in enumerate(values):
            f.rect(88 + 140 * j, y, 124, 54, "soft" if j == min(show) - 1 else "box", 6)
            f.text(150 + 140 * j, y + 32, value if j < show[i] else "?")
        f.text(88, y + 74, f"torque per amp, 9.55 / {k} = {kt:.4f} N·m/A", "dim", "start")
    f.text(320, f.h - 10, words, "t-accent")
    f.save(NAME + f"winding-{name}")


winding("1", [100], "Kv sets the speed for a given voltage", [1])
winding("2", [100], f"holding {kv.LOAD} N·m takes this current", [2])
winding("3", [100], "current² × resistance is the heat", [4])
winding("4", [100, 50], "twice the turns: half the current", [4, 2])
winding("5", [100, 50], "thinner and longer wire: four times the resistance, the same heat", [4, 4])
