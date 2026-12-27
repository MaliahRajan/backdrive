import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

line, heat, pwm = import_module("02_line"), import_module("03_heat"), import_module("04_pwm")

# 1. Cross-section of one coil between two magnet poles
f = Fig(640, 300)
f.rect(40, 70, 90, 160, "soft"); f.text(85, 156, "N")
f.rect(510, 70, 90, 160, "box"); f.text(555, 156, "S")
f.circle(320, 150, 90)
for y in (100, 200):
    f.arrow(140, y, 216, y, "line dash"); f.arrow(424, y, 500, y, "line dash")
f.text(178, 88, "field B", "dim")
for x in (248, 392):
    f.circle(x, 150, 18, "soft")
f.circle(248, 150, 4, "fill-ink")
f.line(385, 143, 399, 157, "line"); f.line(399, 143, 385, 157, "line")
f.arrow(248, 126, 248, 34, "accent"); f.arrow(392, 174, 392, 266, "accent")
f.text(236, 40, "force", "t-accent", "end"); f.text(404, 264, "force", "t-accent", "start")
f.circle(320, 150, 7, "fill-ink"); f.text(320, 180, "shaft", "dim")
f.text(20, 288, "dot: current towards you", "dim", "start"); f.text(620, 288, "cross: current away from you", "dim", "end")
f.save("dc-motor/coil")

# 2. Torque against current
p = Plot((0, 2), (0, 40), "current (A)", "torque (mN·m)", h=300, xticks=4)
for kt, cls in [(0.01, "accent"), (0.02, "second")]:
    p.series([(i / 10, kt * i / 10 * 1000) for i in range(21)], cls)
p.label(1.45, 9.5, "Kt = 0.01"); p.label(0.85, 25, "Kt = 0.02", "t-second")
p.save("dc-motor/kt")

# 3. The motor as a circuit
f = Fig(640, 250)
f.path([(120, 98), (120, 50), (250, 50)], "line"); f.rect(250, 32, 110, 36); f.text(305, 55, "R = 3 Ω")
f.path([(360, 50), (480, 50), (480, 90)], "line")
f.circle(480, 122, 32, "soft"); f.text(480, 127, "E")
f.path([(480, 154), (480, 200), (120, 200), (120, 142)], "line")
f.circle(120, 120, 22); f.text(120, 125, "V")
f.arrow(160, 36, 220, 36, "accent"); f.text(190, 24, "current I", "t-accent")
f.text(305, 92, "drop: I × R", "dim"); f.text(526, 120, "back-EMF", "", "start"); f.text(526, 138, "Ke × ω", "dim", "start")
f.text(86, 125, "supply", "dim", "end"); f.text(305, 232, "V = I × R + Ke × ω", "")
f.save("dc-motor/circuit")

# 4. The speed-torque line at two voltages
p = Plot((0, 24), (0, 600), "load torque (mN·m)", "speed (rad/s)", xticks=4, yticks=4)
for volts, cls in [(6, "accent"), (3, "second")]:
    stall = line.KT * volts / line.R
    p.series([(t * 1000, line.steady(volts, t)[1]) for t in (0, stall)], cls)
    p.circle(p.X(stall * 1000), p.Y(0), 4.5, "fill-ink")
p.label(6.5, 440, "6 V"); p.label(1.2, 180, "3 V", "t-second")
p.label(19.5, 60, "stall", "dim"); p.label(3.6, 525, "no load", "dim")
p.save("dc-motor/line")

# 5. Where the input power goes
p = Plot((0, 20), (0, 12), "load torque (mN·m)", "power (W)", h=300, xticks=4)
loads = [i / 1000 for i in range(21)]
p.series([(t * 1000, t * line.steady(6, t)[1]) for t in loads], "accent")
p.series([(t * 1000, (t / line.KT) ** 2 * line.R) for t in loads], "second")
p.label(5.4, 3.4, "mechanical output"); p.label(14.5, 9, "heat", "t-second")
p.save("dc-motor/power")

# 6. Warming up
p = Plot((0, 120), (0, 200), "time (s)", "temperature rise (K)", xticks=4, yticks=4)
p.hline(80)
for amps, cls in [(1.0, "line"), (1.4, "accent"), (2.0, "second")]:
    pts = [(s, heat.warm(amps, s)) for s in range(0, 121, 2)]
    p.series([q for q in pts if q[1] <= 200], cls)
p.label(56, 180, "2.0 A", "t-second"); p.label(100, 151, "1.4 A"); p.label(100, 42, "1.0 A", "dim")
p.label(100, 86, "80 K limit", "dim")
p.save("dc-motor/heat")

# 7. H-bridge: drive forward and brake
f = Fig(640, 300)
def bridge(ox, title, closed, flow):
    f.text(ox + 130, 22, title)
    f.line(ox + 50, 52, ox + 210, 52); f.text(ox + 40, 56, "+V", "dim", "end")
    f.line(ox + 50, 252, ox + 210, 252); f.text(ox + 40, 256, "0 V", "dim", "end")
    for name, x, y in [("A", 50, 90), ("B", 210, 90), ("C", 50, 214), ("D", 210, 214)]:
        cx = ox + x
        f.line(cx, 52 if y < 150 else 152, cx, y - 16); f.line(cx, y + 16, cx, 152 if y < 150 else 252)
        f.rect(cx - 16, y - 16, 32, 32, "soft" if name in closed else "box", 4)
        f.text(cx, y + 5, name)
    f.line(ox + 50, 152, ox + 108, 152); f.line(ox + 152, 152, ox + 210, 152)
    f.circle(ox + 130, 152, 22); f.text(ox + 130, 157, "M")
    f.path(flow[:-1], "accent"); f.arrow(*flow[-2], *flow[-1], "accent")
bridge(20, "forward: A and D closed", "AD",
       [(92, 70), (92, 138), (208, 138), (208, 232)])
bridge(350, "brake: C and D closed", "CD",
       [(422, 138), (538, 138), (538, 238), (422, 238), (422, 170)])
f.text(320, 288, "shaded squares are closed switches; the thick line is the current", "dim")
f.save("dc-motor/hbridge")

# 8. PWM current ripple at two frequencies
p = Plot((0, 10), (0, 2.5), "time (ms)", "current (A)", xticks=5, yticks=5)
slow = pwm.pwm(200, 0.5)
p.series([((c * 1000 + k) * 0.005, slow[k]) for c in range(2) for k in range(0, 1000, 5)], "second")
fast = pwm.pwm(20_000, 0.5)
p.series([(0, fast[0])] + [(10 * i / 2000, fast[(i * 100) % 1000]) for i in range(2001)], "accent")
p.label(1.2, 2.18, "200 Hz", "t-second"); p.label(2.8, 1.16, "20 000 Hz")
p.save("dc-motor/pwm")
