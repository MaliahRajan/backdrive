import math, sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot

model, track, timing = import_module("01_torque"), import_module("02_track"), import_module("04_timing")
times = [k / 100 for k in range(121)]

f = Fig(640, 260)
f.box(8, 104, 138, 52, "plan", "angle, speed, accel")
f.box(176, 24, 150, 52, "model", "feedforward", "soft")
f.box(176, 164, 150, 52, "controller", "feedback")
f.circle(420, 130, 18); f.text(420, 135, "+")
f.box(520, 104, 100, 52, "joint", "motor + arm")
f.path([(77, 104), (77, 50), (176, 50)], "line"); f.arrow(160, 50, 176, 50)
f.path([(77, 156), (77, 190), (176, 190)], "line"); f.arrow(160, 190, 176, 190)
f.path([(326, 50), (420, 50), (420, 112)], "accent"); f.arrow(420, 96, 420, 112, "accent")
f.path([(326, 190), (420, 190), (420, 148)], "line"); f.arrow(420, 164, 420, 148)
f.arrow(438, 130, 520, 130); f.text(479, 120, "torque", "dim")
f.path([(570, 156), (570, 240), (250, 240)], "line"); f.arrow(250, 240, 250, 216)
f.text(410, 232, "measured angle and speed", "dim")
f.save("feedforward/loop")

p = Plot((0, 1.2), (-90, 30), "time (s)", "planned angle (degrees)", xticks=4, yticks=4)
p.series([(t, math.degrees(model.plan(t)[0])) for t in times])
p.label(0.04, -76, "hanging down", "dim"); p.label(1.18, 8, "level", "dim", "end")
p.save("feedforward/plan")

p = Plot((0, 1.2), (-0.5, 1.5), "time (s)", "torque (N·m)", xticks=4, yticks=4)
rows = [(t, model.parts(*model.plan(t))) for t in times]
p.series([(t, x[0]) for t, x in rows], "second")
p.series([(t, x[1]) for t, x in rows], "line dash")
p.series([(t, x[2]) for t, x in rows], "line")
p.series([(t, sum(x)) for t, x in rows], "accent")
p.label(0.14, 0.62, "total", "t-accent", "end"); p.label(0.82, 1.12, "gravity (solid)", "dim")
p.label(0.62, -0.3, "inertia", "t-second"); p.label(0.62, 0.22, "friction (dashed)", "dim")
p.save("feedforward/torque")

p = Plot((0, 2), (0, 12), "time (s)", "error (degrees)", xticks=4, yticks=4)
for mode, cls in [("feedback", "line"), ("gravity", "second"), ("full", "accent")]:
    p.series([(t, math.degrees(abs(g - a))) for t, g, a, _ in track.simulate(mode)[19::20]], cls)
p.label(1.95, 10.1, "feedback only", "dim", "end"); p.label(0.62, 2.9, "plus gravity", "t-second")
p.label(1.4, 0.6, "plus whole model")
p.save("feedforward/track")

p = Plot((0, 1), (0, 12), "mass the controller believes (kg)", "error at the end (degrees)", xticks=5, yticks=4)
masses = [k / 20 for k in range(21)]
p.series([(m, track.errors(track.simulate(model_mass=m))[1]) for m in masses])
p.circle(p.X(0.5), p.Y(0), 4.5, "fill-accent"); p.label(0.5, 4.5, "true mass 0.5 kg", "dim", "middle")
p.label(0.08, 10.6, "gravity ignored", "dim")
p.save("feedforward/mass")

p = Plot((0.3, 1.5), (0, 3), "move time (s)", "peak planned torque (N·m)", xticks=4, yticks=3)
p.series([(k / 100, timing.peak(k / 100)) for k in range(30, 151)])
p.hline(1.2); p.label(1.48, 1.35, "motor limit 1.2 N·m", "dim", "end")
p.label(0.55, 2.2, "faster moves ask for more")
p.save("feedforward/timing")

G = model.MASS * model.G * model.LENGTH


def arm_drawing(f, angle, px=200, py=110, r=170):
    """The rod seen from the side; angle in radians up from level."""
    x, y = px + r * math.cos(angle), py - r * math.sin(angle)
    f.line(px, py, x, y, "line"); f.circle(px, py, 8, "box"); f.circle(x, y, 14, "soft")
    return x, y


# Walk, part 1: where feedback alone comes to rest, and what feedforward changes
lo, hi = 0.0, 1.0
for _ in range(50):                                   # Kp × sag = gravity torque at that sag
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if track.KP * mid < G * math.cos(mid) else (lo, mid)
sag = lo
for k in range(1, 5):
    f = Fig(640, 260)
    a = -sag if k == 3 else 0.0
    f.line(200, 110, 390, 110, "line dash"); f.text(215, 98, "target: level", "dim", "start")
    x, y = arm_drawing(f, a)
    grav = G * math.cos(a)
    f.arrow(x, y + 16, x, y + 16 + grav * 70, "second")
    f.text(x + 12, y + 70, f"gravity {grav:.2f} N·m", "t-second", "start")
    fb = track.KP * sag if k == 3 else 0.0
    ff = G if k == 4 else 0.0
    f.text(20, 215, f"error: {math.degrees(sag) if k == 3 else 0:.1f} deg", "", "start")
    f.text(20, 235, f"feedback torque: {fb:.2f} N·m", "", "start")
    f.text(20, 255, f"feedforward torque: {ff:.2f} N·m", "t-accent" if k == 4 else "", "start")
    if fb or ff:
        f.arrow(x, y - 16, x, y - 16 - (fb + ff) * 70, "accent")
        f.text(x + 12, y - 40, f"motor {fb + ff:.2f} N·m", "t-accent", "start")
    if k == 2:
        f.arrow(x - 40, y + 8, x - 40, y + 62, "line dash")
        f.text(20, 40, "no error, so no motor torque: the arm starts to fall", "", "start")
    f.save(f"feedforward/hold-{k}")

# Walk, part 2: the three torques at five moments of the move
for k, t in enumerate([0.0, 0.25, 0.5, 0.75, 1.0], 1):
    angle, speed, accel = model.plan(t)
    i, fr, g = model.parts(angle, speed, accel)
    f = Fig(640, 250)
    f.text(20, 22, f"t = {t:.2f} s, planned angle {math.degrees(angle):.1f} deg", "", "start")
    arm_drawing(f, angle, 60, 80, 115)
    x0 = 400
    f.line(x0, 45, x0, 225, "axis")
    for j, (name, v, cls) in enumerate([("inertia", i, "soft"), ("friction", fr, "soft"), ("gravity", g, "soft"), ("total", i + fr + g, "fill-accent")]):
        yy, w = 55 + j * 45, v * 150
        f.text(280, yy + 17, name, "", "end")
        if abs(w) > 0.5:
            f.rect(round(min(x0, x0 + w), 1), yy, round(abs(w), 1), 24, cls, 2)
        f.text(x0 + max(w, 0) + 8, yy + 17, f"{0 if abs(v) < 0.0005 else v:.3f} N·m", "", "start")
    f.save(f"feedforward/sum-{k}")

# Walk, part 3: a model that believes 0.45 kg
BELIEVED = 0.45
short = (model.MASS - BELIEVED) * model.G * model.LENGTH
alone = track.simulate("open", model_mass=BELIEVED)
closed = track.simulate("full", model_mass=BELIEVED)
_, alone_end = track.errors(alone)
_, closed_end = track.errors(closed)
for k in range(1, 5):
    p = Plot((0, 2), (-100, 40), "time (s)", "angle (deg)", h=320, xticks=4, yticks=7)
    p.series([(t, math.degrees(g_)) for t, g_, _, _ in closed[19::20]], "line dash")
    p.label(0.05, 30, "dashed: the plan", "dim")
    if k in (1, 4):
        p.rect(round(p.X(0.72), 1), round(p.Y(-57), 1), round(p.X(1.97) - p.X(0.72), 1), round(p.Y(-97) - p.Y(-57), 1), "box")
    if k >= 2:
        p.series([(t, math.degrees(a)) for t, _, a, _ in alone[19::20]], "second")
        p.label(1.97, -37, f"open loop: {alone_end:.0f} deg off", "t-second", "end")
    if k >= 3:
        p.series([(t, math.degrees(a)) for t, _, a, _ in closed[19::20]], "accent")
        p.label(1.97, 10, f"with feedback: {closed_end:.1f} deg off", "t-accent", "end")
    if k == 1:
        p.label(0.75, -68, f"gravity at level needs {G:.3f} N·m")
        p.label(0.75, -80, f"the model supplies {G - short:.3f} N·m")
        p.label(0.75, -92, f"missing: {short:.3f} N·m")
    if k == 4:
        p.label(0.75, -70, f"feedback must supply {short:.3f} N·m")
        p.label(0.75, -84, f"{short:.3f} / Kp {track.KP:g} = {math.degrees(short / track.KP):.1f} deg of error")
    p.save(f"feedforward/short-{k}")
