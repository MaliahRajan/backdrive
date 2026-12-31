import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "_lib"))
from svg import Fig

sys.dont_write_bytecode = True
L = "ros2-launch"

# Walk: where a value comes from
for i, note in enumerate(["the node declares a name and a default", "a parameter file gives a value: it replaces the default", "a later setting replaces the file's value"], 1):
    f = Fig(640, 200)
    for k, (head, val) in enumerate([("default in code", "0.30"), ("parameter file", "0.50"), ("command line", "0.40")][:i]):
        f.box(20 + k * 210, 50, 180, 60, head, val, "soft" if k == i - 1 else "box")
        if k:
            f.arrow(202 + (k - 1) * 210, 80, 228 + (k - 1) * 210, 80, head=6)
    f.text(320, 150, f"the node uses {['0.30', '0.50', '0.40'][i - 1]} m", "t-accent")
    f.text(320, 185, note, "dim")
    f.save(f"{L}/value-{i}")

# Walk: one command starts several
for i, note in enumerate(["one terminal, one command", "the launch system reads the file", "it starts each node as its own process", "Ctrl+C in that terminal stops them all"], 1):
    f = Fig(640, 220)
    f.box(20, 80, 150, 56, "ros2 launch", "", "soft" if i in (1, 4) else "box")
    if i >= 2:
        f.box(230, 80, 170, 56, "wall_launch.py", "", "soft" if i == 2 else "box")
        f.arrow(172, 108, 228, 108, "accent")
    if i >= 3:
        for k, n in enumerate(["distance", "driver"]):
            y = 30 + k * 100
            f.box(470, y, 150, 56, n, "stopped" if i == 4 else "running", "box" if i == 4 else "soft")
            f.arrow(402, 100 + k * 16, 468, y + 28)
    f.text(320, 205, note, "dim")
    f.save(f"{L}/start-{i}")

# Walk: names and namespaces
for i, (title, rows) in enumerate([
    ("one robot", [("", False)]),
    ("a second with the same names: clash", [("", True), ("", True)]),
    ("a namespace keeps them apart", [("", False), ("/robot2", False)]),
], 1):
    f = Fig(640, 200)
    f.text(320, 22, title, "t-accent")
    for k, (ns, bad) in enumerate(rows):
        y = 44 + k * 68
        f.box(60, y, 190, 46, f"{ns}/distance", "", "soft" if bad else "box")
        f.box(390, y, 190, 46, f"{ns}/driver", "", "soft" if bad else "box")
        f.arrow(252, y + 23, 388, y + 23, "accent")
        f.text(320, y + 15, f"{ns}/distance", "dim")
    f.save(f"{L}/names-{i}")

# Figure: package files
f = Fig(640, 210)
f.box(20, 80, 150, 46, "wall_bot")
for k, (n, note) in enumerate([("launch/wall_launch.py", "what to start"), ("config/wall.yaml", "the settings"), ("setup.py", "installs both")]):
    y = 16 + k * 68
    f.box(240, y, 240, 46, n, "", "soft" if k < 2 else "box")
    f.arrow(172, 103, 238, y + 23)
    f.text(505, y + 28, note, "dim", "start")
f.save(f"{L}/files")

# Figure: when one node dies
f = Fig(640, 180)
f.box(30, 40, 160, 60, "distance", "running", "soft")
f.box(240, 40, 160, 60, "driver", "died")
f.box(450, 40, 160, 60, "motors", "running", "soft")
f.line(240, 112, 400, 112, "second")
f.text(320, 140, "launch reports the death; the others carry on unless you say otherwise", "dim")
f.save(f"{L}/died")


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# The setting that changed with the floor.
f = Fig(640, 210)
f.line(30, 160, 610, 160, "axis")
robot(f, 60, 160)
f.line(560, 50, 560, 160, "line"); f.text(590, 110, "wall", "dim")
for x, y, label, cls in [(440, 60, "stop at 30 cm", "line dash"), (360, 32, "stop at 50 cm", "second")]:
    f.line(x, y + 10, x, 160, cls); f.text(x, y, label, "" if x == 440 else "t-second")
f.text(320, 195, "a slippery floor needs more room, and the number should not live in the code", "dim")
f.save("ros2-launch/floor")
