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


# Step-through 1: one coil turning, and the commutator reversing its current.
def turned(name, deg, reversed_):
    """The coil after turning `deg` clockwise from Figure 1. Side p starts on the left."""
    f = Fig(640, 340)
    cx, cy, r = 220, 160, 72
    f.circle(cx, cy, 90, "box")
    a = math.radians(180 - deg)
    px, py = cx + r * math.cos(a), cy - r * math.sin(a)
    sides = [("p", px, py, not reversed_), ("q", 2 * cx - px, 2 * cy - py, reversed_)]
    f.line(px, py, 2 * cx - px, 2 * cy - py, "line dash")
    for label, x, y, towards in sides:
        up = -1 if towards else 1
        f.arrow(x, y + 20 * up, x, y + 72 * up, "accent")
        f.circle(x, y, 18, "soft")
        if towards:
            f.circle(x, y, 4, "fill-ink")
        else:
            f.line(x - 7, y - 7, x + 7, y + 7); f.line(x + 7, y - 7, x - 7, y + 7)
        if deg:
            f.text(x - 30 if x > cx and deg > 90 else x + 30, y + 5, label)
        else:
            f.text(x, y + (38 if label == "p" else -28), label)
    f.circle(cx, cy, 6, "fill-ink")
    torque = 0.01 * 0.5 * math.cos(math.radians(deg)) * 1000 * (-1 if reversed_ else 1)
    torque = 0.0 if abs(torque) < 1e-9 else torque
    way = "no turning" if torque == 0 else "turns it onwards" if torque > 0 else "turns it back"
    f.text(400, 100, f"turned {deg}° from the start", "", "start")
    f.text(400, 130, f"torque {torque:+.1f} mN·m" if torque else "torque 0.0 mN·m", "t-accent", "start")
    f.text(400, 152, way, "dim", "start")
    f.text(400, 196, "current 0.5 A", "dim", "start")
    f.text(400, 216, "reversed by the commutator" if reversed_ else "as at the start", "dim", "start")
    f.text(20, 332, "magnet poles: N to the left, S to the right (not drawn)", "dim", "start")
    f.save(f"dc-motor/turning-{name}")


for name, deg, rev in [("1", 0, False), ("2", 45, False), ("3", 90, False), ("4", 135, False), ("5", 135, True)]:
    turned(name, deg, rev)


# Step-through 2: the motor spins up against a 5 mN·m load.
def share(name, speed, load, words):
    f = Fig(640, 250)
    emf = line.KE * speed
    amps = (6.0 - emf) / line.R
    f.text(20, 26, "the 6 V supply is shared like this", "dim", "start")
    drop = 600 * (amps * line.R) / 6
    f.rect(20, 40, round(drop, 1), 44, "soft", 3)
    if drop < 600:
        f.rect(round(20 + drop, 1), 40, round(600 - drop, 1), 44, "box", 3)
    f.text(20, 104, f"winding, I × R = {amps * line.R:.1f} V", "", "start")
    f.text(620, 104, f"back-EMF = {emf:.1f} V", "", "end")
    for i, (label, value) in enumerate([("speed", f"{speed:.0f} rad/s"), ("current", f"{amps:.2f} A"),
                                        ("motor torque", f"{line.KT * amps * 1000:.0f} mN·m"), ("load", f"{load * 1000:.0f} mN·m")]):
        x = 20 + 153 * i
        f.box(x, 124, 141, 56, label, value, "box")
    f.text(320, 220, words, "t-accent")
    f.save(f"dc-motor/spinup-{name}")


LOAD = 0.005
share("1", 0, LOAD, "20 mN·m against 5: it speeds up hard")
share("2", 150, LOAD, "15 against 5: still speeding up")
share("3", 300, LOAD, "10 against 5: speeding up more gently")
share("4", line.steady(6.0, LOAD)[1], LOAD, "torque equals load: the speed holds steady")
share("5", line.steady(6.0, 2 * LOAD)[1], 2 * LOAD, "double the load: it settles slower, drawing more current")


# Step-through 3: heat in and heat out of the winding.
def warming(name, amps, rise, when, words):
    f = Fig(640, 300)
    heat_in = amps**2 * heat.R * (1 + heat.COPPER * rise)
    heat_out = rise / heat.RTH
    for x, label, value, cls in [(120, "heat made", heat_in, "soft"), (360, "heat escaping", heat_out, "box")]:
        h = 180 * value / 8
        if h:
            f.rect(x, round(240 - h, 1), 80, round(h, 1), cls, 3)
        f.text(x + 40, 260, label)
        f.text(x + 40, round(232 - h, 1), f"{value:.2f} W", "t-accent")
    f.line(100, 240, 460, 240)
    top = 240 - 180 * min(rise, 100) / 100
    f.rect(540, 60, 28, 180, "box", 4)
    if rise:
        f.rect(540, round(top, 1), 28, round(240 - top, 1), "soft", 4)
    y80 = 240 - 180 * 0.8
    f.line(530, y80, 578, y80, "line dash")
    f.text(524, y80 + 4, "80 K", "dim", "end")
    f.text(554, 260, f"rise {rise:.0f} K")
    f.text(20, 26, f"{amps:g} A, {when}", "", "start")
    f.text(320, 290, words, "dim")
    f.save(f"dc-motor/warming-{name}")


when80 = heat.time_to(1.4)
warming("1", 1.4, 0.0, "just switched on", "nothing escapes yet: the winding is no warmer than the room")
warming("2", 1.4, heat.warm(1.4, 10), "after 10 s", "a little escapes; the rest warms the copper")
warming("3", 1.4, heat.warm(1.4, 30), "after 30 s", "hotter copper has more resistance, so it makes more heat")
warming("4", 1.4, heat.warm(1.4, when80), f"after {when80} s", "past the limit, with far more heat made than escaping")
warming("5", 1.0, heat.warm(1.0, 3600), "after an hour", "heat made equals heat escaping, so the temperature stops rising")
