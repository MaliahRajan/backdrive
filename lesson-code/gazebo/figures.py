import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

# Figure: what a world file holds.
f = Fig(640, 230)
f.box(250, 12, 140, 44, "world", "wall_world", "soft")
for x, title, note in [(12, "physics", "step 1 ms"), (170, "systems", "plug-ins"), (328, "light", "sun"), (486, "models", "floor, board")]:
    f.box(x, 130, 142, 50, title, note)
    f.line(320, 56, x + 71, 130, "line")
f.text(320, 215, "everything the simulator knows is in this tree", "dim")
f.save("gazebo/world")

# Walk: one step.
for n, words in enumerate(["read the commands that have arrived", "work out forces, contacts and motion for one step",
                           "advance simulated time by the step", "let sensors report on the new state"], 1):
    f = Fig(640, 150)
    chain(f, 20, [("commands", "in"), ("physics", "move"), ("clock", "+1 ms"), ("sensors", "out")], (n - 1,))
    f.text(320, 120, words, "dim")
    f.save(f"gazebo/step-{n}")

# Figure: step size against a thin board.
f = Fig(640, 260)
S = 800
for row, (step, label) in enumerate([(0.1, "100 ms steps: 2.5 cm each"), (0.5, "500 ms steps: 12.5 cm each")]):
    y = 70 + row * 110
    X = lambda m: 80 + (m - 1.0) * S
    f.text(80, y - 34, label, "", "start")
    f.line(60, y, 610, y, "axis")
    f.rect(X(1.5), y - 24, 0.05 * S, 48, "soft", 2)
    x, i = 0.0, 0
    while x < 1.65:
        if x >= 1.0 - 1e-9:
            f.circle(X(x), y, 5, "fill-accent")
        if 1.5 + 1e-9 < x < 1.55:                 # seen inside the board: it stops there
            break
        x += 0.25 * step
f.text(X(1.525), 228, "board, 5 cm", "dim")
f.save("gazebo/tunnel")

# Walk: the messages.
for n in range(1, 5):
    f = Fig(640, 250)
    f.box(20, 90, 150, 70, "driver", "ROS 2 node", "soft" if n in (2, 4) else "box")
    f.box(245, 90, 150, 70, "ros_gz_bridge", "translates", "soft" if n in (1, 3) else "box")
    f.box(470, 90, 150, 70, "Gazebo", "world and robot")
    if n >= 1:
        f.arrow(470, 105, 397, 105); f.arrow(245, 105, 172, 105); f.text(320, 60, "scan: Gazebo to ROS", "t-accent")
    if n >= 3:
        f.arrow(170, 145, 243, 145); f.arrow(395, 145, 468, 145); f.text(320, 196, "cmd_vel: ROS to Gazebo", "t-second")
    f.save(f"gazebo/bridge-{n}")

# Walk: two clocks.
for n, factor in enumerate([1.0, 0.5, 0.2], 1):
    f = Fig(640, 180)
    f.text(20, 46, "your watch", "", "start"); f.rect(150, 32, 440, 20, "box", 3)
    f.text(20, 106, "simulation", "", "start"); f.rect(150, 92, int(440 * factor), 20, "soft", 3)
    f.text(320, 156, f"real-time factor {factor:g}: 4 s of yours hold {4 * factor:g} simulated seconds", "dim")
    f.save(f"gazebo/clocks-{n}")

# Figure: what a simulator leaves out.
f = Fig(640, 200)
for i, (a, b) in enumerate([("in the file", "on the bench"), ("even floor", "rugs and cables"), ("ideal motor", "lag and limits"), ("clean reading", "noise and glare")]):
    y = 14 + i * 46
    f.box(60, y, 220, 36, a, "", "soft" if i == 0 else "box")
    f.box(360, y, 220, 36, b, "", "soft" if i == 0 else "box")
    if i:
        f.arrow(282, y + 18, 358, y + 18)
f.save("gazebo/gap")

# Figure: the simulated robot and the board, side view.
f = Fig(640, 220)
f.line(30, 180, 610, 180, "line")
f.rect(90, 110, 130, 46, "soft", 8)
f.rect(170, 92, 30, 18, "box", 3)
for x in (115, 195):
    f.circle(x, 166, 14, "box")
f.line(206, 101, 478, 101, "accent dash")
f.rect(480, 50, 18, 130, "box", 2)
f.text(155, 138, "robot")
f.text(340, 90, "distance reading", "t-accent")
f.text(489, 38, "board")
f.text(320, 210, "all of it exists only as numbers", "dim")
f.save("gazebo/robot")
