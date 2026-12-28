import importlib, math, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).parent))
from svg import Fig, Plot, chain

ref = importlib.import_module("01_reference")

def draw_leg(f, ox, oy, scale, hip, knee, shin, cls):
    kx, ky = ref.THIGH * math.sin(hip), -ref.THIGH * math.cos(hip)
    fx, fy = ref.foot(hip, knee, shin)
    pts = [(ox, oy), (ox + kx * scale, oy - ky * scale), (ox + fx * scale, oy - fy * scale)]
    f.path(pts, cls)
    f.circle(*pts[2], 4, "fill-ink")
    f.circle(ox, oy, 6, "fill-accent")

def track(ox, oy, scale):
    pts = [ref.reference_foot(i / 60) for i in range(61)]
    return [(ox + x * scale, oy - y * scale) for x, y in pts]

# Walk: the reference at four moments
for i, (phase, words) in enumerate([(0.0, "phase 0: the foot lands in front"), (0.3, "phase 0.3: stance, the foot slides back"),
                                    (0.6, "phase 0.6: the foot leaves the floor"), (0.8, "phase 0.8: swing, lifted and moving forwards")], 1):
    f = Fig(640, 250)
    f.path(track(320, 24, 560), "line dash")
    draw_leg(f, 320, 24, 560, *ref.solve(*ref.reference_foot(phase)), 0.2, "accent")
    f.text(320, 244, words, "dim")
    f.save(f"motion-imitation/phase-{i}")

# Figure: joint angles over a cycle
f = Plot((0, 1), (-120, 60), "phase", "degrees", xticks=5, yticks=6)
angles = [(i / 100, ref.solve(*ref.reference_foot(i / 100))) for i in range(100)]
f.series([(p, math.degrees(a[0])) for p, a in angles], "accent")
f.series([(p, math.degrees(a[1])) for p, a in angles], "second")
f.label(0.35, 45, "hip", "t-accent")
f.label(0.35, -58, "knee", "t-second")
f.save("motion-imitation/angles")

# Figure: how forgiving the foot term is
f = Plot((0, 10), (0, 1.25), "foot miss (cm)", "term", xticks=5, yticks=5)
for k, cls in [(40, "accent"), (400, "second"), (1000, "line")]:
    f.series([(c / 10, math.exp(-k * (c / 1000) ** 2)) for c in range(101)], cls)
f.label(8.3, 0.81, "sharpness 40", "t-accent", "middle")
f.label(5.2, 0.42, "400", "t-second")
f.label(1.5, 0.05, "1000", "dim")
f.save("motion-imitation/sharp")

# Walk: retargeting onto a longer shin
for i, (mode, words) in enumerate([("ref", "the reference leg: shin 20 cm"), ("angles", "same angles, shin 26 cm: the foot goes 6 cm below"),
                                   ("foot", "new angles for the same foot position")], 1):
    f = Fig(640, 270)
    want = ref.reference_foot(0.3)
    f.path(track(320, 24, 560), "line dash")
    if mode == "ref":
        draw_leg(f, 320, 24, 560, *ref.solve(*want), 0.2, "accent")
    else:
        draw_leg(f, 320, 24, 560, *ref.solve(*want), 0.2, "line dash")
        draw_leg(f, 320, 24, 560, *(ref.solve(*want) if mode == "angles" else ref.solve(*want, 0.26)), 0.26, "accent")
    f.text(320, 264, words, "dim")
    f.save(f"motion-imitation/retarget-{i}")

# Figure: the MuJoCo results
rows = (Path(__file__).parent / "03_leg.py.out").read_text().strip().split("\n")[1:]
f = Fig(640, 200)
f.text(320, 20, "largest foot miss with position servos in MuJoCo", "dim")
for i, row in enumerate(rows):
    kp, period, _, miss = row.split()[:4]
    y = 36 + i * 40
    f.text(12, y + 17, f"gain {kp}, cycle {period} s", "", "start")
    f.rect(220, y, round(float(miss) * 45, 1), 24, "fill-accent", 3)
    f.text(228 + float(miss) * 45, y + 17, f"{miss} cm", "dim", "start")
f.save("motion-imitation/servo")

# Walk: the policy around the servo
for i, words in enumerate(["the clock of the motion, as a number from 0 to 1", "the policy reads the robot's state and that number",
                           "it asks each joint for a target angle", "a servo on each joint makes the torque; physics decides what happens"], 1):
    f = Fig(640, 120)
    chain(f, 20, [("phase", "0 to 1"), ("policy", "network"), ("targets", "angles"), ("servos", "torques")], (i - 1,))
    f.text(320, 108, words, "dim")
    f.save(f"motion-imitation/loop-{i}")

# Figure: practice of late pieces
ns = {}
exec((Path(__file__).parent / "04_start.py").read_text().split('print("piece')[0], ns)
f = Plot((1, 10), (0, 1.25), "piece of the motion", "share of episodes", xticks=9, yticks=5)
f.series([(k, ns["reaches"](k, [1])) for k in range(1, 11)], "second")
f.series([(k, ns["reaches"](k, range(1, 11))) for k in range(1, 11)], "accent")
f.label(2.2, 0.6, "start at the beginning", "t-second")
f.label(6.5, 0.28, "start anywhere", "t-accent")
f.save("motion-imitation/starts")
