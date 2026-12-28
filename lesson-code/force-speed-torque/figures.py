import math, sys
from importlib import import_module
from pathlib import Path
here = Path(__file__).parent
sys.path[:0] = [str(here), str(here.parents[0] / "_lib")]
from svg import Fig, Plot

arm = import_module("03_torque").arm_torque
AROUND = 2 * math.pi * 3  # cm

# A wheel rolling: quarter turns.
for i in range(1, 6):
    f = Fig(640, 170)
    turn = (i - 1) / 4
    x = 90 + turn * 2 * math.pi * 40  # the drawn wheel has radius 40
    f.line(20, 120, 620, 120, "line")
    f.line(90, 132, x, 132, "accent")
    f.circle(x, 80, 40, "soft")
    a = turn * 2 * math.pi + math.pi / 2
    f.line(x, 80, x + 40 * math.cos(a), 80 + 40 * math.sin(a), "line"); f.circle(x + 40 * math.cos(a), 80 + 40 * math.sin(a), 6, "fill-accent")
    f.text(320, 160, f"{turn:g} of a turn, rolled {turn * AROUND:.1f} cm", "t-accent")
    f.save(f"force-speed-torque/wheel-{i}")


def forces(f, up, down, words):
    f.rect(280, 90, 80, 50, "soft"); f.text(320, 120, "0.5 kg")
    f.arrow(320, 140, 320, 140 + down * 12, "line"); f.text(334, 140 + down * 9, f"weight {down:.1f} N", "", "start")
    if up:
        f.arrow(320, 90, 320, 90 - up * 12, "accent"); f.text(334, 90 - up * 7, f"support {up:.1f} N", "t-accent", "start")
    f.text(320, 232, words, "dim")


for i, (up, words) in enumerate([(0, "nothing holds it: it speeds up downwards"), (4.9, "up equals down: it stays put"), (6.0, "more up than down: it speeds up upwards")], 1):
    f = Fig(640, 240)
    forces(f, up, 4.9, words)
    f.save(f"force-speed-torque/forces-{i}")

f = Fig(640, 230)
for x, y, label in [(150, 60, "push near the hinge: hard"), (470, 60, "push at the handle: easy")]:
    f.circle(x - 100, 110, 9); f.line(x - 100, 110, x + 100, 110, "line")
    push = x - 60 if x < 300 else x + 90
    f.arrow(push, 180, push, 116, "accent"); f.text(x, 210, label, "dim")
    f.line(x - 100, 92, push, 92, "line dash"); f.text((x - 100 + push) / 2, 82, "lever arm", "dim")
f.save("force-speed-torque/door")

for i, deg in enumerate([0, 30, 60, 90], 1):
    f = Fig(640, 300)
    a = math.radians(deg)
    x, y = 180 + 200 * math.cos(a), 230 - 200 * math.sin(a)
    f.rect(146, 200, 34, 70, "box", 4)
    f.line(180, 230, x, y, "accent"); f.circle(180, 230, 10); f.circle(x, y, 15, "soft")
    f.arrow(x, y + 17, x, y + 48, "line")
    f.line(180, 282, x, 282, "line"); f.line(180, 276, 180, 288); f.line(x, 276, x, 288); f.line(x, y + 52, x, 276, "line dash")
    f.text(420, 120, f"raised {deg} degrees", "", "start")
    f.text(420, 146, f"sideways: {0.2 * math.cos(a):.2f} m", "dim", "start")
    f.text(420, 172, f"torque: {arm(0.5, 0.2, deg):.2f} N·m", "t-accent", "start")
    f.save(f"force-speed-torque/raise-{i}")

p = Plot((0, 0.4), (0, 4), "arm length (m)", "torque needed (N·m)", xticks=4, yticks=4)
p.hline(1.0)
for mass, cls in [(0.5, "accent"), (1.0, "second")]:
    p.series([(L / 100, arm(mass, L / 100)) for L in range(0, 41, 2)], cls)
p.label(0.3, 1.8, "0.5 kg"); p.label(0.24, 2.8, "1 kg", "t-second"); p.label(0.01, 1.15, "motor limit 1 N·m", "dim")
p.save("force-speed-torque/limit")
