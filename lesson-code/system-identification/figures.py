import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from svg import Fig, Plot, chain
from _data import DT, STEP, fit, motion, record

items = [("Excite", "move it"), ("Record", "torque, angle"), ("Work out", "speed, accel"), ("Fit", "least squares"), ("Test", "new motion")]
for i, note in enumerate(["Send a motion that stirs every term.", "Store the torque sent and the encoder angle, every 5 ms.",
                          "Difference the angles to get speed and acceleration.", "Find the four numbers that best explain the torques.",
                          "Predict the torques of a motion not used in the fit."]):
    f = chain(Fig(640, 130), 20, items, hot=(i,))
    f.text(320, 112, note, "dim")
    f.save(f"system-identification/steps-{i + 1}")

# Walk 2: what each motion asks of the joint.
t = np.arange(0, 6.001, 0.02)
for i, (name, title) in enumerate([("turn", "steady turning: acceleration is zero"), ("slow", "one slow swing: small acceleration"), ("rich", "two swings at once: large and varied")], 1):
    p = Plot((0, 6), (-30, 30), "time (s)", "acceleration (rad/s2)", xticks=6)
    p.series(list(zip(t, motion(name, t)[2])))
    p.label(2.2, 26, title, "dim")
    p.save(f"system-identification/motions-{i}")

# Walk 3: differencing the encoder.
for i, w in enumerate((1, 2, 10), 1):
    n = round(2 / DT)
    tt = np.arange(-w, n + w) * DT
    counted = np.floor(motion("rich", tt)[0] / STEP + 0.5) * STEP
    acc = (counted[2 * w:] - 2 * counted[w:-w] + counted[:-2 * w]) / (w * DT) ** 2
    time = tt[w:-w]
    p = Plot((0, 2), (-90, 120), "time (s)", "acceleration (rad/s2)", yticks=7)
    p.series(list(zip(time, acc)), "second")
    p.series(list(zip(time, motion("rich", time)[2])), "accent")
    p.label(1.0, 100, f"half-width {w * DT * 1000:.0f} ms", "dim")
    p.save(f"system-identification/noise-{i}")

# Figure: fitted gravity and inertia, as a share of the truth, against half-width.
ws = [1, 2, 3, 4, 5, 7, 10, 14, 20]
p = Plot((0, 100), (0, 125), "half-width (ms)", "% of true value", yticks=5)
p.series([(w * 5, 100 * fit("rich", w=w)[3] / 0.981) for w in ws], "accent")
p.series([(w * 5, 100 * fit("rich", w=w)[0] / 0.02) for w in ws], "second")
p.hline(100)
p.label(8, 84, "g", "t-accent")
p.label(9, 22, "J", "t-second")
p.save("system-identification/width")

# Figure: torque on the new motion, measured and predicted from two fits.
A, torque = record("new")
tt = np.arange(len(torque)) * DT
slow, rich = fit("slow"), fit("rich")
p = Plot((0, 3), (-1.5, 3), "time (s)", "torque (N m)", yticks=9)
keep = tt <= 3
p.series(list(zip(tt[keep], torque[keep])), "line")
p.series(list(zip(tt[keep], (A @ rich)[keep])), "accent")
p.series(list(zip(tt[keep], (A @ slow)[keep])), "second")
p.label(0.45, 2.55, "orange: slow fit. blue: lively fit, hiding the torque sent", "dim")
p.save("system-identification/predict")
