import sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

for i, words in enumerate(["Unit tests: one function at a time. Quick, and run after every change.", "Integration tests: several parts together, still with no robot.",
                           "On the stand: the real robot, wheels off the ground.", "On the floor: slowly, with room to spare and a way to stop it."], 1):
    f = Fig(640, 240)
    for k, (name, w) in enumerate([("on the floor", 200), ("on a stand", 300), ("integration", 420), ("unit tests", 540)]):
        level = 3 - k
        f.rect(320 - w / 2, 14 + k * 46, w, 40, "soft" if level == i - 1 else "box", 4)
        f.text(320, 39 + k * 46, name)
    f.text(320, 224, words, "dim")
    f.save(f"testing-deployment/ladder-{i}")

for i, words in enumerate(["Readings come in from the sensor.", "A plain function decides. It needs no ROS and no robot.", "The command goes out to the motors."], 1):
    f = Fig(640, 120)
    chain(f, 16, [("readings", "distance"), ("decide", "plain function"), ("speed", "command")], (i - 1,), x0=40, width=560)
    f.text(320, 104, words, "dim")
    f.save(f"testing-deployment/core-{i}")

frames = [("1.0.0", ["1.0.0"], "The robot runs version 1.0.0."), ("1.0.0", ["1.0.0", "1.1.0"], "Copy 1.1.0 beside it. Nothing has changed yet."),
          ("1.1.0", ["1.0.0", "1.1.0"], "Move the pointer. The robot now starts 1.1.0."), ("1.0.0", ["1.0.0", "1.1.0"], "It misbehaves. Move the pointer back.")]
for i, (current, have, words) in enumerate(frames, 1):
    f = Fig(640, 190)
    f.box(30, 60, 120, 50, "current", "a pointer", "soft")
    for k, v in enumerate(have):
        f.box(360, 20 + k * 80, 180, 50, v, "a release")
    f.arrow(152, 85, 356, 45 + have.index(current) * 80, "accent")
    f.text(320, 180, words, "dim")
    f.save(f"testing-deployment/switch-{i}")

f = Fig(640, 140)
chain(f, 16, [("commit", "in Git"), ("tag", "a name: v1.1.0"), ("build", "an image"), ("deploy", "to the robot"), ("check", "does it work?")], ())
f.path([(575, 72), (575, 98), (452, 98)], "second"); f.arrow(452, 98, 452, 76, "second")
f.text(320, 126, "if the check fails, go back to the last release that passed it", "dim")
f.save("testing-deployment/pipeline")

f = Fig(640, 170)
for x, title, lines, cls in [(20, "laptop", ["program", "settings file", "library A"], "box"), (340, "robot", ["program", "library A"], "soft")]:
    f.rect(x, 16, 280, 140, cls); f.text(x + 140, 40, title)
    for k, name in enumerate(lines):
        f.box(x + 40, 52 + k * 32, 200, 26, name)
f.save("testing-deployment/gap")
