import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

# Walk: one program split into nodes
f = Fig(640, 170)
f.rect(120, 30, 400, 90, "soft")
f.text(320, 62, "one big program"); f.text(320, 90, "read sensor, decide, drive motors", "dim")
f.text(320, 154, "a fault anywhere stops everything", "dim"); f.save("ros2-nodes/split-1")
for i, (hot, first, note) in enumerate([((), "distance", "three nodes, joined by named topics"), ((0,), "fake distance", "swap one node; the others do not change")], 2):
    f = Fig(640, 170)
    for k, (x, title) in enumerate([(20, first), (250, "driver"), (480, "motors")]):
        f.box(x, 50, 140, 56, title, "node", "soft" if k in hot else "box")
    for x, name in [(160, "distance"), (390, "cmd_vel")]:
        f.arrow(x + 4, 78, x + 86, 78); f.text(x + 45, 40, name, "dim")
    f.text(320, 154, note, "dim"); f.save(f"ros2-nodes/split-{i}")

# Walk: what colcon makes
notes = ["you write the code in src", "colcon build reads src", "it writes build, install and log", "sourcing install/setup.bash tells the shell where to look"]
for i in range(4):
    f = Fig(640, 200)
    f.box(230, 10, 180, 40, "ros2_ws")
    for k, name in enumerate(["src", "build", "install", "log"]):
        x = 20 + k * 155
        if k == 0 or i >= 2:
            lit = (k == 0 and i < 2) or (i == 2 and k > 0) or (i == 3 and k == 2)
            f.line(320, 50, x + 67, 90, "axis")
            f.box(x, 90, 135, 50, name, ["your packages", "workings", "what you run", "messages"][k], "soft" if lit else "box")
    if i == 1:
        f.arrow(160, 115, 300, 115, "accent"); f.text(380, 119, "colcon build", "t-accent")
    f.text(320, 184, notes[i], "dim"); f.save(f"ros2-nodes/build-{i + 1}")

# Walk: looking at a running graph
for i, note in enumerate(["terminal 1 runs the distance node", "terminal 2 runs the driver node", "terminal 3 asks: ros2 node list"], 1):
    f = Fig(640, 190)
    f.box(20, 20, 180, 56, "terminal 1", "/distance", "soft" if i == 1 else "box")
    if i >= 2:
        f.box(230, 20, 180, 56, "terminal 2", "/driver", "soft" if i == 2 else "box")
    if i == 3:
        f.box(440, 20, 180, 56, "terminal 3", "ros2 node list", "soft")
        f.rect(230, 100, 180, 50); f.text(320, 120, "/distance"); f.text(320, 140, "/driver")
        f.arrow(530, 78, 414, 118, "accent")
    f.text(320, 178, note, "dim"); f.save(f"ros2-nodes/look-{i}")

# The package on disk
f = Fig(640, 270)
rows = [(0, "wall_bot/", "the package"), (1, "package.xml", "name, licence, dependencies"), (1, "setup.py", "which programs to install"),
        (1, "setup.cfg", "where to put them"), (1, "resource/wall_bot", "marker file"), (1, "wall_bot/", "your Python code"), (2, "distance.py", "one node"), (2, "driver.py", "another node")]
for k, (depth, name, what) in enumerate(rows):
    y = 24 + k * 32
    f.text(40 + depth * 36, y, name, "t-accent" if depth == 2 else "", "start"); f.text(340, y, what, "dim", "start")
f.save("ros2-nodes/package")

f = Fig(640, 190)
f.box(120, 20, 400, 56, "overlay: ~/ros2_ws/install", "your packages, searched first", "soft")
f.box(120, 100, 400, 56, "underlay: /opt/ros/lyrical", "the ROS 2 installation")
f.arrow(70, 40, 70, 140, "accent"); f.text(70, 178, "search order", "dim")
f.save("ros2-nodes/layers")


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# Which node looks after which part of the robot.
f = Fig(640, 240)
f.line(30, 190, 610, 190, "axis")
robot(f, 240, 190)
f.box(264, 130, 72, 34, "computer")
for x, y, tx, ty, label, job in [(360, 138, 505, 60, "node: distance", "reads this sensor"), (300, 130, 300, 56, "node: driver", "decides the speed"), (266, 174, 110, 120, "node: motors", "turns these wheels")]:
    f.line(x, y, tx, ty + 24, "line dash")
    f.box(tx - 80, ty - 28, 160, 50, label, job, "soft")
f.text(320, 225, "one robot, three jobs, three small programs", "dim")
f.save("ros2-nodes/robot")
