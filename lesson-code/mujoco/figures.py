import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain
import mujoco

# to scale: 1 m is 700 units
f = Fig(640, 300)
S, x, y, a = 700, 250, 60, 1.5
bx, by = x + 0.2 * S * math.sin(a), y + 0.2 * S * math.cos(a)
f.line(x, y, x, y + 0.2 * S, "line dash"); f.circle(x, y + 0.2 * S, 12)
f.line(x, y, bx, by, "accent"); f.circle(bx, by, 14, "soft"); f.circle(x, y, 6, "fill-ink")
f.text(x, 36, "hinge: the only joint", "dim"); f.text(x, 240, "hanging: angle 0", "dim")
f.text(bx + 24, by + 5, "0.5 kg", "", "start"); f.text(330, 44, "rod 0.2 m, weightless", "dim", "start")
f.text(330, 115, "release angle 1.5 rad", "dim", "start")
f.save("mujoco/pendulum")

for i, (hot, words) in enumerate([
    ((0,), "you write the description once, as text"),
    ((1,), "MuJoCo turns it into a model: masses, lengths, joints"),
    ((2,), "a data object holds this moment: angle, speed, time"),
    ((3, 2), "each call to mj_step overwrites the data with the next moment"),
], 1):
    f = Fig(640, 130)
    chain(f, 20, [("MJCF", "text"), ("MjModel", "fixed"), ("MjData", "changes"), ("mj_step", "advance")], hot)
    f.text(320, 112, words, "dim")
    f.save(f"mujoco/parts-{i}")

for i, (head, lines) in enumerate([
    ("1. Read the state", "angle and speed now"), ("2. Find the forces", "gravity, motors, contacts"),
    ("3. Find the acceleration", "force and mass give it"), ("4. Integrate", "move forward by one timestep"),
], 1):
    f = Fig(640, 130)
    chain(f, 20, [("state", "now"), ("forces", ""), ("acceleration", ""), ("state", "0.002 s later")], (i - 1,))
    f.text(320, 112, f"{head}: {lines}", "dim")
    f.save(f"mujoco/step-{i}")


def energies(dt, integrator, seconds=2.0):
    xml = f"""<mujoco><option timestep="{dt}" integrator="{integrator}"><flag energy="enable"/></option>
    <worldbody><body pos="0 0 1"><joint type="hinge" axis="0 1 0" stiffness="50"/>
    <inertial pos="0 0 -0.2" mass="0.5" diaginertia="1e-9 1e-9 1e-9"/></body></worldbody></mujoco>"""
    m = mujoco.MjModel.from_xml_string(xml)
    d = mujoco.MjData(m)
    mujoco.mj_forward(m, d)
    rest = d.energy.sum()
    d.qpos[0] = 0.5
    mujoco.mj_forward(m, d)
    start = d.energy.sum() - rest
    pts = [(0.0, 1.0)]
    while d.time < seconds - dt / 2:
        mujoco.mj_step(m, d)
        pts.append((d.time, (d.energy.sum() - rest) / start))
    return pts


p = Plot((0, 2), (0, 2.5), "simulated time (s)", "energy ÷ start", xticks=4, yticks=5)
p.hline(1)
p.series(energies(0.02, "Euler"), "accent"); p.series(energies(0.02, "RK4"), "second")
p.label(1.55, 2.3, "Euler", "t-accent"); p.label(1.0, 0.3, "RK4", "t-second")
p.save("mujoco/energy")

xml = """<mujoco><worldbody><geom type="plane" size="5 5 0.1"/>
<body pos="0 0 0.15"><freejoint/><geom type="box" size="0.05 0.05 0.05" mass="0.2"/></body></worldbody></mujoco>"""
m = mujoco.MjModel.from_xml_string(xml)
d = mujoco.MjData(m)
heights = []
for n in range(500):
    heights.append(d.qpos[2])
    mujoco.mj_step(m, d)
low = min(range(500), key=heights.__getitem__)
S, floor = 1000, 210          # to scale: 1 m is 1000 units
for i, (n, words) in enumerate([(0, "released 150 mm up"), (50, "falling"), (low, "deepest: the box has sunk into the floor"), (499, "at rest, very slightly in the floor")], 1):
    f = Fig(640, 260)
    h = heights[n] if n < 500 else heights[-1]
    f.line(120, floor, 520, floor)
    f.rect(270, round(floor - (h + 0.05) * S, 1), 100, 100, "soft", 0)
    f.line(270, floor, 370, floor, "line dash")
    f.text(390, floor - h * S + 5, f"centre {h * 1000:.1f} mm", "", "start")
    f.text(320, 244, f"{n * 2 / 1000:.3f} s: {words}", "dim")
    f.save(f"mujoco/drop-{i}")

f = Fig(640, 180)
f.text(20, 24, "distance slid after a 1 m/s push, to scale", "dim", "start")
for j, (mu, dist) in enumerate([(0.2, 0.254), (0.5, 0.101), (1.0, 0.046)]):
    y = 46 + j * 42
    f.text(130, y + 17, f"friction {mu}", "", "end"); f.rect(144, y, round(dist * 1600, 1), 24, "soft", 2)
    f.text(144 + dist * 1600 + 8, y + 17, f"{dist * 1000:.0f} mm", "", "start")
f.save("mujoco/slide")
