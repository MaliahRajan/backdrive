import sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

res, hold, impact, contact = (import_module(n) for n in ("01_resist", "03_hold", "04_impact", "05_contact"))
WIDE, SMALL = res.WIDE, res.SMALL

# 1: a joint pushed at its tip
f = Fig(640, 270)
f.rect(36, 100, 108, 80, "soft")
f.text(90, 136, "motor and"); f.text(90, 154, "gears")
f.line(144, 140, 440, 140, "line"); f.circle(144, 140, 9); f.circle(440, 140, 18, "soft")
f.arrow(440, 48, 440, 112, "accent"); f.text(454, 72, "your push", "t-accent", "start")
f.text(292, 162, "0.2 m", "dim")
for i, (head, sub) in enumerate([("friction", "there even when creeping"), ("damping", "grows with speed"), ("inertia", "grows with acceleration")]):
    x = 36 + i * 196
    f.box(x, 202, 176, 52, head, sub)
f.text(90, 88, "resists from in here", "dim")
f.save("backdrivability/push")

# 2: what you feel, split into its parts
f = Fig(640, 230)
f.text(20, 22, "Torque to move the joint at 1 rad/s and 10 rad/s², motor open", "dim", "start")
for row, a in enumerate((WIDE, SMALL)):
    y = 56 + row * 76
    creep, moving, both = res.push(a, 0), res.push(a, 1), res.push(a, 1, 10)
    f.text(20, y - 6, a["name"], "", "start")
    x = 20
    for value, cls in [(creep, "soft"), (moving - creep, "box"), (both - moving, "fill-accent")]:
        w = value * 300
        f.rect(round(x, 1), y + 4, round(w, 1), 26, cls, 0)
        x += w
    f.text(x + 10, y + 22, f"{both:.2f} N·m", "dim", "start")
for i, (name, cls) in enumerate([("friction", "soft"), ("damping", "box"), ("inertia", "fill-accent")]):
    f.rect(20 + i * 130, 194, 16, 16, cls, 2); f.text(44 + i * 130, 206, name, "dim", "start")
f.save("backdrivability/parts")

# 3: reflected inertia against ratio
p = Plot((0, 200), (0, 0.06), "gear ratio N", "rotor inertia felt at output (kg·m²)", xticks=4, yticks=3)
p.series([(n, n ** 2 * SMALL["J"]) for n in range(0, 201, 4)])
p.hline(0.02); p.label(4, 0.022, "the course arm itself: 0.02", "dim")
p.save("backdrivability/ratio")

# 4: backward efficiency
p = Plot((0, 100), (0, 100), "forward efficiency (%)", "backward efficiency (%)")
p.series([(e, max(res.backward(e / 100), 0) * 100) for e in range(40, 101, 2)])
p.series([(0, 0), (40, 0)])
p.path([(p.X(0), p.Y(0)), (p.X(100), p.Y(100))], "line dash")
p.label(36, 52, "if both were equal", "dim", "end")
p.label(25, 6, "locked", "t-accent", "middle")
p.save("backdrivability/backward")

# 5: the band of currents that holds the arm
f = Fig(640, 210)
L, R, TOP = 40, 600, 2.0
X = lambda amps: L + amps / TOP * (R - L)
f.text(L, 22, "Motor current that holds the level arm still", "dim", "start")
for row, a in enumerate((WIDE, SMALL)):
    lo, hi = hold.band(a)
    y = 62 + row * 62
    f.text(L, y - 10, a["name"], "", "start")
    f.rect(round(X(lo), 1), y, round(X(hi) - X(lo), 1), 22, "soft", 3)
    f.text(X(hi) + 10, y + 16, f"{lo:.2f} to {hi:.2f} A", "dim", "start")
f.line(L, 172, R, 172, "line")
for i in range(5):
    amps = i * 0.5
    f.line(X(amps), 172, X(amps), 177, "line"); f.text(X(amps), 192, f"{amps:g} A", "dim")
f.save("backdrivability/hold")

# 6: gear torque during a hit
p = Plot((0, 100), (0, 10), "time after touching (ms)", "torque through the gears (N·m)", xticks=5, yticks=5)
for a, cls in [(WIDE, "accent"), (SMALL, "second")]:
    p.series([(t * 1000, g) for t, _, g in impact.hit(a)[::50] if g > 0], cls)
p.label(40, 7.2, "200:1", "t-second"); p.label(10, 1.6, "6:1")
p.save("backdrivability/impact")

# 7: estimate against threshold
p = Plot((0, 8), (0, 0.4), "time after touching (ms)", "contact torque (N·m)", xticks=4, yticks=4)
p.series([(t, contact.WALL * contact.SPEED * t / 1000) for t in (0, 8)], "line")
for a, cls, name in [(WIDE, "accent", "6:1"), (SMALL, "second", "200:1")]:
    worst = contact.latest(a)
    ms = worst / (contact.WALL * contact.SPEED) * 1000
    p.line(p.l, p.Y(worst), p.X(ms), p.Y(worst), "line dash")
    p.circle(p.X(ms), p.Y(worst), 5, "fill-accent")
    p.label(ms + 0.15, worst - 0.022, f"{name} noticed at {ms:.1f} ms", "t-second" if name == "200:1" else "t-accent")
p.save("backdrivability/contact")


# Walk 1: the three kinds of resistance, added one at a time
CASES = [("creeping: friction", (0.0,)), ("1 rad/s: damping joins", (1.0,)),
         ("and 10 rad/s²: inertia joins", (1.0, 10.0)), ("1 rad/s, motor wires shorted", (1.0, 0.0, True))]
for i, (title, args) in enumerate(CASES):
    f = Fig(640, 230)
    f.text(20, 24, title, "", "start")
    for row, a in enumerate((WIDE, SMALL)):
        y = 70 + row * 66
        total = res.push(a, *args)
        friction = res.push(a, 0)
        moving = res.push(a, args[0], 0.0, len(args) == 3)
        f.text(20, y - 8, a["name"], "dim", "start")
        x = 20
        for value, cls in [(friction, "soft"), (moving - friction, "box"), (total - moving, "fill-accent")]:
            w = value * 84
            if w > 0.05:
                f.rect(round(x, 1), y, round(w, 1), 26, cls, 0)
            x += w
        f.text(x + 8, y + 18, f"{total:.2f} N·m", "", "start")
    for k, (name, cls) in enumerate([("friction", "soft"), ("damping", "box"), ("inertia", "fill-accent")]):
        f.rect(20 + k * 130, 196, 16, 16, cls, 2); f.text(44 + k * 130, 208, name, "dim", "start")
    f.save(f"backdrivability/resist-{i + 1}")

# Walk 2: where each share of the momentum goes in a hit
for i in range(5):
    f = Fig(640, 270)
    a = SMALL if i == 4 else WIDE
    through = max(g for _, _, g in impact.hit(a))
    f.box(30, 100, 116, 70, "rotor", "inside motor", "soft" if i in (2, 3, 4) else "box")
    f.box(196, 100, 100, 70, "gears", f"{a['N']}:1")
    f.line(146, 135, 196, 135)
    f.line(296, 135, 470, 135)
    f.circle(486, 135, 16, "soft" if i == 1 else "box")
    f.rect(504, 80, 24, 110, "box", 2); f.text(516, 210, "stop", "dim")
    f.text(400, 158, "rod and weight", "dim")
    if i == 0:
        f.arrow(440, 102, 500, 102, "line")
        f.text(440, 90, "3 rad/s")
        f.arrow(48, 82, 128, 82, "line"); f.text(88, 68, f"{a['N']} times as fast", "dim")
    if i == 1:
        f.arrow(440, 108, 502, 108, "accent")
        f.text(420, 56, "arm: straight into the stop", "t-accent")
        f.text(420, 76, f"inertia {impact.ARM} kg·m²", "dim")
    if i >= 2:
        f.arrow(150, 76, 440, 76, "second")
        f.text(296, 62, "rotor's share goes through the teeth", "t-second")
        f.text(296, 42, f"rotor felt at the joint: {impact.rotor(a):.4f} kg·m²", "dim")
    if i >= 3:
        f.rect(196, 228, round(through * 40, 1), 22, "soft", 3)
        f.text(186, 244, "peak in the gears", "dim", "end")
        f.text(196 + through * 40 + 8, 244, f"{through:.1f} N·m", "t-second", "start")
    f.save(f"backdrivability/hit-{i + 1}")

# Walk 3: the estimate, the doubt about friction and the threshold
doubt = contact.UNSURE * contact.friction_seen(WIDE)
limit = contact.threshold(WIDE)
latest = contact.latest(WIDE)
X = lambda t: 150 + t * 2000
for i in range(5):
    f = Fig(640, 230)
    f.text(20, 24, "wide motor, 6:1: what the software estimates", "", "start")
    if i >= 1:
        f.rect(round(X(-doubt), 1), 108, round(X(doubt) - X(-doubt), 1), 30, "box", 2)
        f.text(X(0), 176, f"friction doubt ±{doubt:.3f}", "dim")
    f.line(X(-0.06), 123, X(0.23), 123, "line")
    f.line(X(0), 116, X(0), 130, "line"); f.text(X(0), 156, "0", "dim")
    f.text(X(0.23), 145, "N·m", "dim")
    if i >= 2:
        f.line(X(limit), 70, X(limit), 142, "second dash")
        f.text(X(limit), 60, f"threshold {limit:.3f}", "t-second")
    reading = [0, 0, 0, limit + 0.01, -doubt][i]
    f.circle(X(reading), 123, 8, "fill-accent")
    f.text(20, 210, ["estimate = torque from current − modelled friction", "real friction wanders, so zero is not exact",
                     f"noise adds {limit - doubt:.3f} more: {doubt:.3f} + {limit - doubt:.3f}",
                     "past the threshold: stop driving",
                     f"low friction: a touch needs {latest:.3f} N·m to be noticed"][i], "", "start")
    if i == 4:
        f.arrow(X(-doubt), 92, X(limit), 92, "accent")
        f.text(X(-doubt), 82, "starts low", "t-accent", "start")
    f.save(f"backdrivability/feel-{i + 1}")
