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
