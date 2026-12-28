"""Figures for the actuators lesson. The impact plot runs the model in 03_sea.py."""
import contextlib
import io
import runpy
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

with contextlib.redirect_stdout(io.StringIO()):
    model = runpy.run_path(str(Path(__file__).with_name("03_sea.py")))
peak_force = model["peak_force"]


def cylinder(f, x, y, pos, left="soft", right="box"):
    """A double-acting cylinder; pos is 0 (in) to 1 (out)."""
    px = x + 20 + pos * 200
    f.rect(x, y, px - x, 70, left, 0)
    f.rect(px, y, x + 260 - px, 70, right, 0)
    f.rect(round(px - 6, 1), y, 12, 70, "fill-ink", 0)
    f.rect(round(px + 6, 1), y + 29, 220, 12, "box", 0)


for i, (pos, a, b, words) in enumerate([
    (0.1, "box", "box", "both sides empty"),
    (0.5, "soft", "box", "air let in on the left: the piston moves right"),
    (0.9, "soft", "box", "the air on the right has been let out"),
    (0.3, "box", "soft", "swap the sides and it returns"),
], 1):
    f = Fig(640, 190)
    cylinder(f, 100, 50, pos, a, b)
    f.text(130, 36, "port A", "dim"); f.text(330, 36, "port B", "dim")
    f.text(320, 170, words, "dim")
    f.save(f"other-actuators/cylinder-{i}")

for i, (drop, words) in enumerate([(0, "level at rest"), (60, "push the small piston down 60"), (60, "the large one, 5 times the area, rises 12")], 1):
    f = Fig(640, 250)
    rise = drop / 5
    f.rect(140, 180, 360, 30, "soft", 0)
    f.rect(140, 90 + drop, 40, 90 - drop, "soft", 0); f.rect(140, 80 + drop, 40, 12, "fill-ink", 0)
    f.rect(300, 120 - rise, 200, 60 + rise, "soft", 0); f.rect(300, 108 - rise, 200, 12, "fill-ink", 0)
    if i >= 2:
        f.arrow(160, 30, 160, 76 + drop - 8 if drop < 40 else 130); f.text(186, 44, "F", "dim", "start")
    if i == 3:
        f.arrow(400, 80, 400, 30); f.text(420, 44, "5 F", "t-accent", "start")
    f.text(320, 236, words, "dim")
    f.save(f"other-actuators/press-{i}")

# Series elastic joint.
f = Fig(640, 170)
chain(f, 40, [("motor", "angle A"), ("gearbox", "200:1"), ("spring", "twists"), ("arm", "angle B")], (2,))
f.text(320, 130, "torque through the spring = stiffness x (A - B)", "t-accent")
f.save("other-actuators/sea")

for i, (gap_m, gap_l, words) in enumerate([(0, 0, "arm and motor swing together"), (20, 0, "the arm meets the wall; only the arm stops at once"),
                                           (44, 0, "the motor carries on, winding up the spring"), (10, -16, "the spring unwinds and pushes back")], 1):
    f = Fig(640, 210)
    f.line(520, 30, 520, 150); f.text(550, 94, "wall", "dim")
    ax = 500 if i > 1 else 440
    ax += gap_l * 2
    mx = ax - 190 + gap_m
    f.rect(mx - 70, 66, 70, 56, "box", 6); f.text(mx - 35, 98, "motor")
    zig = [(mx + k * (ax - 40 - mx) / 8, 94 + (0 if k in (0, 8) else (14 if k % 2 else -14))) for k in range(9)]
    f.path(zig, "second")
    f.rect(ax - 40, 72, 40, 44, "soft", 4); f.text(ax - 20, 140, "arm", "dim")
    f.text(320, 190, words, "dim")
    f.save(f"other-actuators/hit-{i}")

p = Plot((0, 1), (0, 200), "hitting speed, m/s", "peak force, N", w=640, h=300, xticks=5, yticks=4)
speeds = [v / 20 for v in range(0, 21)]
p.series([(v, peak_force(None, v)) for v in speeds], "accent")
p.series([(v, peak_force(20, v)) for v in speeds], "second")
p.label(0.08, 160, "rigid: arm and motor hit together")
p.label(0.62, 30, "20 N·m/rad spring", "t-second")
p.save("other-actuators/impact")

f = Fig(640, 190)
for x, title, note, hot in [(20, "electric", "motor and gears", False), (232, "pneumatic", "air: springy", True), (444, "hydraulic", "oil: stiff, strong", False)]:
    f.box(x, 30, 176, 70, title, note, "soft" if hot else "box")
chain(f, 120, [("compressor or pump", ""), ("tank and valves", ""), ("cylinder", "")], (), x0=60, width=520)
f.text(320, 20, "three ways to push, and what the fluid ones need behind them", "dim")
f.save("other-actuators/kinds")
