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
