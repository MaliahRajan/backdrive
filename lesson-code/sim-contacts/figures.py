import contextlib
import io
import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot
import mujoco

# spring floor: the box meets it (schematic)
for i, (lift, words, depth) in enumerate([
    (50, "above the floor: only gravity acts", 0),
    (0, "touching: depth 0, so no floor force yet", 0),
    (-28, "sunk in: the spring pushes up, harder the deeper", 28),
    (-12, "at rest: push up equals the weight", 12),
], 1):
    f = Fig(640, 220)
    floor = 140
    bottom = floor - lift
    f.line(160, floor, 480, floor, "line"); f.text(500, floor + 5, "floor", "dim", "start")
    f.rect(285, bottom - 60, 70, 60, "soft", 4)
    if depth:
        f.line(355, floor, 372, floor, "line dash"); f.line(355, bottom, 372, bottom, "line dash")
        f.text(380, (floor + bottom) / 2 + 5, "depth", "t-accent", "start")
        f.arrow(320, bottom, 320, bottom - depth * 2.6 - 10, "accent")
        f.text(368, bottom - 38, "spring force", "t-accent", "start")
    f.arrow(250, bottom - 40, 250, bottom - 6); f.text(240, bottom - 46, "weight", "dim", "end")
    f.text(320, 205, words, "dim")
    f.save(f"sim-contacts/spring-{i}")


def trace(stiffness, ratio, dt=0.001, seconds=0.6):
    damping, height, speed = 2 * ratio * math.sqrt(stiffness * 0.2), 0.1, 0.0
    out = []
    for n in range(round(seconds / dt)):
        force = max(0.0, -stiffness * height - damping * speed) if height < 0 else 0.0
        speed += (force / 0.2 - 9.81) * dt
        height += speed * dt
        out.append(((n + 1) * dt, height * 1000))
    return out


f = Plot((0, 0.6), (-20, 140), "time (s)", "height of the box (mm)", xticks=6, yticks=8)
f.series(trace(5000, 0.0), "second"); f.series(trace(5000, 0.5), "accent"); f.series(trace(5000, 1.0), "line dash")
f.hline(0)
f.label(0.22, 128, "orange: ratio 0, bounces back", "t-second")
f.label(0.22, 115, "solid: ratio 0.5, dashed: ratio 1", "t-accent")
f.save("sim-contacts/damping")


def mj(timeconst, ratio, seconds=0.5):
    xml = f"""<mujoco><option timestep="0.002"/><default><geom solref="{timeconst} {ratio}"/></default>
    <worldbody><geom type="plane" size="1 1 0.1"/><body pos="0 0 0.15"><freejoint/>
    <geom type="box" size="0.05 0.05 0.05" mass="0.2"/></body></worldbody></mujoco>"""
    m = mujoco.MjModel.from_xml_string(xml)
    d = mujoco.MjData(m)
    out = []
    for _ in range(round(seconds / 0.002)):
        mujoco.mj_step(m, d)
        out.append((d.time, (d.qpos[2] - 0.05) * 1000))
    return out


lines = [(0.005, "accent", "0.005 s"), (0.02, "second", "0.02 s"), (0.08, "line dash", "0.08 s")]
for i in range(1, 4):
    f = Plot((0, 0.5), (-40, 120), "time (s)", "height of the box (mm)", xticks=5, yticks=8)
    f.hline(0)
    for row, (tc, cls, name) in enumerate(lines[:i]):
        f.series(mj(tc, 1.0), cls)
        f.label(0.3, 80 - 18 * row, f"time constant {name}", ["t-accent", "t-second", ""][row])
    f.save(f"sim-contacts/timeconst-{i}")

f = Plot((0, 1.0), (-20, 120), "time (s)", "height of the box (mm)", xticks=5, yticks=7)
f.hline(0)
f.series(mj(0.02, 1.0, 1.0), "accent"); f.series(mj(0.02, 0.1, 1.0), "second")
f.label(0.55, 80, "damping ratio 1", "t-accent"); f.label(0.55, 70, "damping ratio 0.1", "t-second")
f.save("sim-contacts/dampratio")

# friction limits seen from above
f = Fig(640, 260)
cx, cy, R = 200, 130, 95
f.circle(cx, cy, R, "box")
f.path([(cx + R, cy), (cx, cy - R), (cx - R, cy), (cx, cy + R), (cx + R, cy)], "accent")
f.arrow(cx, cy, cx + 130, cy); f.text(cx + 132, cy - 8, "x", "dim")
f.arrow(cx, cy, cx, cy - 118); f.text(cx + 12, cy - 112, "y", "dim")
f.text(380, 80, "circle: elliptic cone", "", "start")
f.text(380, 108, "(equal friction both ways)", "dim", "start")
f.text(380, 150, "diamond: pyramidal cone", "t-accent", "start")
f.text(380, 178, "MuJoCo's default", "dim", "start")
f.text(380, 220, "looking down on one contact", "dim", "start")
f.save("sim-contacts/cones")

spec = __import__("importlib.util").util.spec_from_file_location("slope", Path(__file__).with_name("03_slope.py"))
mod = __import__("importlib.util").util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(mod)
bars = [("pyramidal (default)", mod.slide()), ("elliptic", mod.slide('cone="elliptic"')),
        ("elliptic, impratio 10", mod.slide('cone="elliptic" impratio="10"'))]
for i in range(1, 4):
    f = Fig(640, 180)
    f.text(20, 24, "distance crept in 10 s on the 20 degree slope", "dim", "start")
    for row, (name, mm) in enumerate(bars[:i]):
        y = 45 + row * 42
        f.text(200, y + 17, name, "", "end")
        f.rect(212, y, round(mm * 18, 1), 26, "soft" if row == i - 1 else "box", 4)
        f.text(220 + mm * 18, y + 17, f"{mm:.1f} mm", "t-accent", "start")
    f.save(f"sim-contacts/creep-{i}")
