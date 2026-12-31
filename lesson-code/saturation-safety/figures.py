import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

ramp, brake, dog, safe = (import_module(n) for n in ["02_ramp", "03_brake", "04_watchdog", "05_failsafe"])
thin = lambda t: t[::20]
deg = math.degrees
OUT = "saturation-safety/"

f = Fig(640, 210)
for x, w, a, b, cls in [(12, 96, "check", "valid? new?", "soft"), (132, 96, "clamp", "target range", "soft"),
                        (252, 96, "ramp", "max rate", "soft"), (372, 110, "controller", "Kp × error", "box"),
                        (506, 122, "clamp", "torque limit", "soft")]:
    f.box(x, 40, w, 56, a, b, cls)
for a, b in [(108, 132), (228, 252), (348, 372), (482, 506)]:
    f.arrow(a, 68, b, 68, head=6)
f.box(506, 138, 122, 50, "motor", "and joint")
f.arrow(567, 96, 567, 138)
f.path([(506, 163), (427, 163)], "line"); f.arrow(427, 163, 427, 96)
f.text(60, 28, "command in", "dim"); f.text(415, 184, "measured angle", "dim", "end")
f.save(OUT + "chain")

p = Plot((0, 3), (0, 180), "time (s)", "angle (deg)", xticks=6, yticks=4)
p.hline(90)
for rate, cls in [(None, "second"), (60, "accent")]:
    p.series([(t, deg(a)) for t, a, _, _ in thin(ramp.move(rate, 3.0))], cls)
p.label(0.45, 165, "target jumps", "t-second"); p.label(1.8, 62, "target ramps at 60 deg/s")
p.save(OUT + "ramp")

p = Plot((0, 45), (0, 12), "room left before the end stop (deg)", "speed (rad/s)", xticks=3, yticks=4)
p.series([(r, brake.safe_speed(math.radians(r))) for r in range(46)])
for r in [2, 10, 45]:
    v = brake.safe_speed(math.radians(r))
    p.circle(p.X(r), p.Y(v), 4.5, "fill-accent")
    p.label(r + 0.8 if r == 2 else r - 0.8, v - 0.5 if r == 2 else v + 0.6, f"{v:.1f}", "t-accent", "start" if r == 2 else "end")
p.label(22, 1.5, "slower than the curve: can stop", "dim")
p.save(OUT + "safe-speed")

p = Plot((0, 1.2), (0, 360), "time (s)", "angle (deg)", xticks=6, yticks=4)
for timeout, cls in [(None, "second"), (0.1, "accent")]:
    p.series([(t, deg(a)) for t, a, _, _ in thin(dog.run(timeout))], cls)
p.line(p.X(0.2), p.t + 16, p.X(0.2), p.b, "line dash")
p.label(0.22, 310, "cable out", "dim")
p.label(0.72, 260, "no watchdog", "t-second"); p.label(0.72, 75, "100 ms watchdog")
p.save(OUT + "watchdog")

p = Plot((0, 1), (-180, 30), "time (s)", "angle (deg)", xticks=5, yticks=7)
for state, cls in [("off", "second"), ("damp", "line"), ("hold", "accent")]:
    p.series([(t, deg(a)) for t, a, _ in thin(safe.fall(state))], cls)
p.label(0.45, -150, "torque off", "t-second"); p.label(0.72, -62, "damping", ""); p.label(0.72, 12, "holding")
p.save(OUT + "failsafe")

f = Fig(640, 220)
f.box(20, 80, 150, 60, "STOPPED", "latched", "soft")
f.box(245, 80, 150, 60, "READY", "not moving")
f.box(470, 80, 150, 60, "RUN", "torque allowed")
f.arrow(170, 110, 245, 110, "accent"); f.text(207, 70, "reset let go", "dim")
f.arrow(395, 110, 470, 110, "accent"); f.text(432, 70, "start", "dim")
f.path([(545, 80), (545, 35), (95, 35)], "accent"); f.arrow(95, 35, 95, 80, "accent")
f.text(320, 25, "button, bad data or timeout", "t-accent")
f.path([(320, 140), (320, 180), (95, 180)], "line"); f.arrow(95, 180, 95, 140)
f.text(320, 205, "the same faults stop it from READY", "dim")
f.save(OUT + "latch")

# Walk, part 1: the mistyped target passes through the layers
first, latch = import_module("01_clamp"), import_module("06_latch")
asked = 300.0
target, torque = first.guarded(asked)
raw = first.KP * math.radians(target)
stages = [("command", "in", f"{asked:.0f} deg"), ("check", "finite?", "passes"), ("clamp", "target range", f"{target:.0f} deg"),
          ("control", "Kp × error", f"{raw:.2f} N·m"), ("clamp", "torque limit", f"{torque:.2f} N·m")]
for k in range(1, 6):
    f = Fig(640, 160)
    for i, (title, note, value) in enumerate(stages):
        x = 8 + i * 128
        f.box(x, 24, 108, 56, title, note, "soft" if i == k - 1 else "box")
        if i:
            f.arrow(x - 19, 52, x - 1, 52, head=5)
        if i < k:
            f.text(x + 54, 112, value, "t-accent" if i == k - 1 else "")
    f.text(320, 148, "the value leaving each stage", "dim")
    f.save(f"{OUT}layers-{k}")

# Walk, part 2: where the stopping distance comes from
v = 5.0
late, braking = v * brake.DELAY, v * v / (2 * brake.DECEL)
for k in range(1, 5):
    p = Plot((0, 16), (0, 6), "distance travelled since the fault (deg)", "speed (rad/s)", xticks=8, yticks=3)
    if k == 1:
        p.circle(p.X(0), p.Y(v), 6, "fill-accent")
        p.label(0.5, v + 0.35, f"moving at {v:g} rad/s, told to stop")
    if k >= 2:
        p.series([(0, v), (deg(late), v)], "second")
        p.label(0.2, v + 0.35, f"delay: {late:.3f} rad", "t-second")
    if k >= 3:
        p.series([(deg(late + braking * (1 - (s / 40) ** 2)), v * s / 40) for s in range(40, -1, -1)], "accent")
        p.label(6.4, 1.6, f"braking: {braking:.3f} rad")
    if k >= 4:
        end = deg(late + braking)
        p.line(p.X(end), p.Y(6), p.X(end), p.Y(0), "line dash")
        p.label(end + 0.25, 1.5, "stops after", "dim")
        p.label(end + 0.25, 1.0, f"{end:.1f} deg", "")
    p.save(f"{OUT}stopping-{k}")

# Walk, part 4: the latch, driven by the lesson's own function
state, was, seen = "stopped", False, []
for what, down, ok, reset, start in latch.ticks:
    state = latch.step(state, down, ok, was, reset, start)
    was = reset
    seen.append((what, state))
for k, i in enumerate([0, 2, 3, 4, 5, 8], 1):
    what, state = seen[i]
    f = Fig(640, 170)
    f.text(320, 24, f"input: {what}", "t-accent")
    for x, name, note in [(20, "stopped", "latched"), (245, "ready", "not moving"), (470, "run", "torque allowed")]:
        f.box(x, 56, 150, 60, name.upper(), note, "soft" if name == state else "box")
        if name == state:
            f.text(x + 75, 142, "now here", "t-accent")
    f.arrow(174, 86, 241, 86); f.arrow(399, 86, 466, 86)
    if what == "button pushed":
        f.path([(545, 56), (545, 40), (95, 40)], "second"); f.arrow(95, 40, 95, 56, "second")
    f.save(f"{OUT}states-{k}")
    print(k, what, state)

# The same three stopped states as arms, one second after stopping
f = Fig(640, 230)
for i, (state, name) in enumerate([("off", "torque off"), ("damp", "damping"), ("hold", "holding")]):
    angle = safe.fall(state)[-1][1]
    x, y = 45 + i * 215, 70
    ex, ey = x + 115 * math.cos(angle), y - 115 * math.sin(angle)
    f.line(x, y, x + 135, y, "line dash")
    f.rect(x - 22, y + 8, 44, 112, "soft", 6)
    f.line(x, y, ex, ey, "accent")
    f.circle(x, y, 9, "box").circle(ex, ey, 14, "fill-accent")
    f.text(x + 65, 30, name)
    f.text(x + 65, 218, f"{abs(deg(angle)):.0f} deg below level", "dim")
f.save(OUT + "arms")
