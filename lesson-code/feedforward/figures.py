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
