import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

f = Fig(640, 230)
for x, title, rows in [(20, "microcontroller", ["your program", "processor and memory", "pins"]),
                       (340, "single-board computer", ["your programs, and others", "operating system", "processor, memory, pins"])]:
    f.text(x + 140, 22, title)
    for i, row in enumerate(rows):
        f.box(x, 36 + i * 58, 280, 48, row, "", "soft" if i == 0 else "box")
f.text(320, 224, "on the right, a layer in between decides who runs when", "dim")
f.save("robot-computers/kinds")

for i, (hot, words) in enumerate([
    ((0,), "power arrives: the stored program starts at once"),
    ((1,), "it sets up its pins, once"),
    ((2,), "it reads, decides and drives"),
    ((2,), "then round again, until the power goes"),
], 1):
    f = Fig(640, 150)
    chain(f, 16, [("start", "power on"), ("set up", "once"), ("loop", "for ever")], hot, x0=80, width=480)
    if i == 4:
        f.path([(530, 72), (530, 100), (430, 100), (430, 75)], "accent")
        f.path([(425, 83), (430, 74), (435, 83)], "accent")
    f.text(320, 134, words, "dim")
    f.save(f"robot-computers/program-{i}")

# Who has the processor, over 8 ms
slots = [("yours", 0, 0.6), ("yours", 2, 0.6), ("other", 3.4, 2.4), ("yours", 5.8, 0.6), ("yours", 6.0 + 0.6, 0.6)]
for i, (upto, words) in enumerate([
    (1, "your loop is due at 0 ms and runs on time"),
    (2, "due again at 2 ms: on time"),
    (3, "the operating system gives the processor to other work"),
    (4, "your loop due at 4 ms has to wait: it starts 1.8 ms late"),
], 1):
    f = Fig(640, 170)
    X = lambda ms: 40 + ms * 70
    for t in (0, 2, 4, 6):
        f.line(X(t), 52, X(t), 110, "line dash"); f.text(X(t), 126, f"due {t} ms", "dim")
    for kind, start, long in slots[:upto]:
        f.rect(X(start), 70 if kind == "yours" else 46, long * 70, 30 if kind == "yours" else 64, "soft" if kind == "yours" else "box", 3)
        if kind == "other":
            f.text(X(start) + long * 35, 30, "other work")
    f.line(40, 110, 600, 110, "axis")
    f.text(320, 158, words, "dim")
    f.save(f"robot-computers/late-{i}")

def lates(busy):
    x = 1
    def chance():
        nonlocal x
        x = (x * 75 + 74) % 65537
        return x / 65537
    out = []
    for i in range(1000):
        a, b = chance(), chance()
        out.append(b * (20 if busy else 4) if a < (0.05 if busy else 0.01) else b * 0.1)
    return out
p = Plot((0, 1000), (0, 20), "loop number", "ms late (made-up model)", xticks=5, yticks=4)
for i, late in enumerate(lates(True)):
    p.line(p.X(i), p.Y(0), p.X(i), p.Y(late) - 1, "accent")
p.hline(2)
p.save("robot-computers/lates")

for i, (hot, words) in enumerate([
    ((0,), "the camera sends a picture to the small computer"),
    ((0,), "it finds the ball and decides how fast each wheel should turn"),
    ((1,), "it sends two numbers along a few wires"),
    ((2,), "the microcontroller keeps the motors at those speeds, on time"),
], 1):
    f = Fig(640, 140)
    chain(f, 16, [("small computer", "sees, plans"), ("a few wires", "two numbers"), ("microcontroller", "keeps time"), ("motor driver", "switches")], hot)
    f.text(320, 116, words, "dim")
    f.save(f"robot-computers/split-{i}")

f = Fig(640, 190)
f.text(20, 24, "power from the battery, bare board, 85% regulator", "dim", "start")
for i, (name, amps) in enumerate([("Zero 2 W", 0.35), ("4 Model B", 0.60), ("5", 0.80)]):
    y, w = 44 + i * 44, 5 * amps / 0.85
    f.text(20, y + 20, f"Pi {name}")
    f.items[-1] = f.items[-1].replace('text-anchor="middle"', 'text-anchor="start"')
    f.rect(150, y, w * 80, 30, "soft", 3); f.text(158 + w * 80, y + 20, f"{w:.2f} W", "t-accent", "start")
f.save("robot-computers/power")
