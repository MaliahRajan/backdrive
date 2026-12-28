import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain


def scene(f, gap, y=150):
    """A robot, a wall and the distance between them."""
    wall = 560
    x = wall - gap * 4
    f.line(wall, y - 60, wall, y + 34, "line"); f.text(wall + 30, y - 10, "wall", "dim")
    f.rect(x - 70, y - 30, 70, 44, "soft"); f.circle(x - 54, y + 22, 10); f.circle(x - 16, y + 22, 10)
    f.circle(x - 8, y - 16, 5, "fill-accent")
    f.line(x, y - 16, wall, y - 16, "line dash"); f.text((x + wall) / 2, y - 26, f"{gap} cm", "t-accent")
    f.line(20, y + 34, 620, y + 34, "axis")


for i, (hot, gap, words) in enumerate([
    (0, 40, "the sensor says 40 cm"),
    (1, 40, "40 is more than 30, so keep going"),
    (2, 30, "motors on: the robot moves 10 cm"),
    (0, 30, "the sensor says 30 cm: now stop"),
], 1):
    f = Fig(640, 210)
    chain(f, 12, [("sense", "read"), ("think", "decide"), ("act", "move")], (hot,), x0=110, width=420)
    scene(f, gap)
    f.text(320, 204, words, "dim")
    f.save(f"what-is-a-robot/loop-{i}")

f = Fig(640, 240)
f.line(560, 40, 560, 190, "line"); f.text(590, 120, "wall", "dim")
f.rect(200, 90, 190, 76, "soft"); f.circle(236, 178, 20); f.circle(354, 178, 20)
f.box(218, 106, 74, 40, "computer"); f.circle(382, 112, 8, "fill-accent")
for x, y, tx, ty, label in [(382, 112, 430, 56, "distance sensor"), (255, 106, 190, 46, "computer"), (354, 178, 450, 208, "motor and wheel"), (315, 142, 285, 208, "battery"), (222, 160, 120, 208, "body")]:
    f.line(x, y, tx, ty, "line dash"); f.text(tx, ty - 6 if ty < y else ty + 18, label, "dim")
f.rect(298, 120, 34, 22, "box", 3)
f.line(390, 112, 560, 112, "accent")
f.save("what-is-a-robot/parts")

steps = [
    (0, "An echo comes back. The sensor turns the time it took into a number."),
    (1, "The computer reads the number and compares it with the limit."),
    (2, "It sends a small command signal to the motor driver."),
    (3, "The driver lets battery current into the motor."),
    (4, "The wheel turns and the distance changes. The sensor will notice."),
]
for i, (hot, words) in enumerate(steps, 1):
    f = Fig(640, 130)
    chain(f, 20, [("sensor", "40 cm"), ("computer", "go?"), ("driver", "switches"), ("motor", "turns"), ("world", "moves")], (hot,))
    f.text(320, 112, words, "dim")
    f.save(f"what-is-a-robot/signal-{i}")

machines = [("toaster", True, False, True), ("radio-control car", False, False, True), ("washing machine", True, True, True), ("vacuum robot", True, True, True)]
for i in range(1, len(machines) + 1):
    f = Fig(640, 220)
    for x, head in [(280, "senses"), (400, "decides"), (520, "moves something")]:
        f.text(x, 28, head, "dim")
    for row, (name, *marks) in enumerate(machines[:i]):
        y = 52 + row * 42
        f.rect(20, y, 600, 34, "soft" if row == i - 1 else "box", 6)
        f.text(40, y + 22, name, "", "start")
        for x, yes in zip((280, 400, 520), marks):
            f.text(x, y + 22, "yes" if yes else "no", "t-accent" if yes else "dim")
    f.save(f"what-is-a-robot/test-{i}")

f = Fig(640, 190)
for x, title, note in [(20, "arm", "bolted down"), (232, "mobile robot", "drives about"), (444, "legged robot", "walks")]:
    f.rect(x, 20, 176, 150, "box")
    f.text(x + 88, 146, title); f.text(x + 88, 162, note, "dim")
f.rect(70, 104, 40, 18, "soft", 3); f.path([(90, 104), (90, 66), (146, 50)], "accent"); f.circle(90, 66, 7); f.circle(146, 50, 9, "soft")
f.rect(278, 70, 84, 36, "soft"); f.circle(294, 110, 12); f.circle(346, 110, 12)
f.rect(496, 50, 70, 40, "soft")
f.path([(512, 90), (502, 108), (512, 124)], "accent"); f.path([(550, 90), (540, 108), (550, 124)], "accent")
f.save("what-is-a-robot/kinds")

f = Fig(640, 200)
chain(f, 14, [("you", "a button"), ("car", "motors")], (), x0=170, width=300)
f.text(320, 96, "remote control: the person senses and decides", "dim")
chain(f, 112, [("sensor", ""), ("computer", ""), ("motors", "")], (1,), x0=110, width=420)
f.text(320, 192, "robot: the machine senses and decides", "dim")
f.save("what-is-a-robot/remote")
