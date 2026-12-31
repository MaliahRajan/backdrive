import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

# Figure: the layers.
f = Fig(640, 300)
f.box(200, 14, 240, 46, "your nodes", "send targets, read states")
f.box(200, 90, 240, 46, "controllers", "turn targets into commands", "soft")
f.box(200, 166, 240, 46, "interfaces", "named numbers")
f.box(200, 242, 240, 46, "hardware component", "talks to motors")
for y in (60, 136, 212):
    f.arrow(290, y + 2, 290, y + 28); f.arrow(350, y + 28, 350, y + 2)
f.save("ros2-control/layers")

# Walk: one cycle.
for n, words in enumerate(["read: the hardware fills the state interfaces", "update: each active controller sets its commands",
                           "write: the hardware sends the commands to the motors"], 1):
    f = Fig(640, 150)
    chain(f, 20, [("read", "states"), ("update", "controllers"), ("write", "commands")], (n - 1,), x0=80, width=480)
    f.text(320, 120, words, "dim")
    f.save(f"ros2-control/cycle-{n}")

# Walk: controller states.
for n, words in enumerate(["loaded: the manager has made the controller", "configured: parameters read, not yet commanding",
                           "active: claims its interfaces and runs every cycle", "deactivated: interfaces released for another"], 1):
    f = Fig(640, 150)
    chain(f, 20, [("unconfigured", "loaded"), ("inactive", "ready"), ("active", "running")], ((0, 1, 2, 1)[n - 1],), x0=50, width=540)
    f.text(320, 120, words, "dim")
    f.save(f"ros2-control/life-{n}")

# Figure: the Gazebo position gain.
p = Plot((0, 6), (-0.5, 2.5), "controller updates", "angle reached (target 1)", xticks=6, yticks=6)
p.hline(1)


def follow(gain):
    a, out = 0.0, [(0, 0.0)]
    for i in range(1, 7):
        a += gain * (1 - a)
        out.append((i, a))
    return out


p.series(follow(0.1), "line")
p.series(follow(1.0), "accent")
p.series(follow(1.5), "second")
p.label(5.9, 0.22, "gain 0.1", "", "end")
p.label(5.9, 0.78, "gain 1.0", "t-accent", "end")
p.label(1.05, 1.62, "gain 1.5", "t-second")
p.save("ros2-control/gain")

# Walk: one controller, three hardware components.
for n, (name, note) in enumerate([("mock", "copies commands"), ("Gazebo", "simulated joints"), ("real driver", "your motors")], 1):
    f = Fig(640, 220)
    f.box(220, 16, 200, 46, "the same controller", "same YAML")
    for i, (a, b) in enumerate([("mock", "copies commands"), ("Gazebo", "simulated joints"), ("real driver", "your motors")]):
        x = 30 + i * 210
        f.box(x, 130, 160, 46, a, b, "soft" if i == n - 1 else "box")
    f.arrow(320, 62, 110 + (n - 1) * 210, 128, "accent")
    f.text(320, 208, "only the hardware entry in the description changes", "dim")
    f.save(f"ros2-control/swap-{n}")

# Figure: one elbow joint, with the number written to it and the number read back.
f = Fig(640, 250)
f.line(40, 200, 230, 200, "accent")
f.line(230, 200, 330, 70, "accent")
f.circle(230, 200, 16, "box")
f.circle(330, 70, 9, "fill-ink")
f.box(400, 40, 200, 50, "controller", "writes and reads", "soft")
f.arrow(400, 80, 250, 186, "second")
f.arrow(252, 200, 470, 95, "line")
f.text(400, 180, "orange: command, go to here", "t-second", "start")
f.text(400, 202, "black: state, it is here", "", "start")
f.text(230, 236, "elbow", "dim")
f.save("ros2-control/arm")
