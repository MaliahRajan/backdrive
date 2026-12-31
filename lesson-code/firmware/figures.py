import sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

for i, words in enumerate(["Power arrives. The processor starts running the program stored in its flash memory.",
                           "A little hidden code prepares the chip.",
                           "setup() runs once: it chooses which pins are outputs and sets them to a safe level.", "loop() runs, and then again and again, until the power goes."], 1):
    f = Fig(640, 130)
    chain(f, 16, [("power on", "or reset"), ("start", "prepare the chip"), ("setup()", "once"), ("loop()", "for ever")], (i - 1,), x0=8, width=624)
    if i == 4:
        f.path([(590, 72), (590, 90), (520, 90)], "line"); f.arrow(520, 90, 520, 74)
    f.text(320, 118, words, "dim")
    f.save(f"firmware/boot-{i}")

for i, words in enumerate(["You write source code on your own computer.", "A cross-compiler turns it into instructions for the chip, not for your computer.",
                           "The result is a file of bytes: the program as the chip will store it.", "The file is sent down a cable. A small program on the chip writes it into flash."], 1):
    f = Fig(640, 130)
    chain(f, 16, [("sketch", "text"), ("compiler", "on your PC"), ("hex file", "bytes"), ("board", "flash memory")], (i - 1,))
    f.text(320, 112, words, "dim")
    f.save(f"firmware/build-{i}")


def lane(f, y, name, marks):
    f.text(14, y + 4, name, "", "start")
    f.line(130, y, 610, y, "axis")
    for t in marks:
        f.circle(130 + t * 0.16, y, 5, "fill-accent")


for i, words in enumerate(["The button is down from 400 to 700 ms.", "With delay(), the program looks once a second. The looks at 0 and 1000 ms both miss the press.",
                           "Checking the clock, it looks on every trip, about a thousand times a second."], 1):
    f = Fig(640, 190)
    f.text(14, 34, "button", "", "start"); f.rect(130 + 400 * 0.16, 16, 300 * 0.16, 28, "soft", 4)
    if i >= 2:
        lane(f, 80, "delay()", [0, 1000, 2000, 3000])
    if i >= 3:
        f.text(14, 126, "clock", "", "start"); f.rect(130, 116, 480, 10, "soft", 3)
    for t in range(0, 3001, 1000):
        f.text(130 + t * 0.16, 154, f"{t // 1000} s", "dim")
    f.text(320, 180, words, "dim")
    f.save(f"firmware/wait-{i}")

f = Fig(640, 230)
for x, title, layers in [(30, "a computer with an operating system", ["your program", "other programs", "operating system", "hardware"]),
                         (350, "a microcontroller", ["your firmware", "hardware"])]:
    f.text(x + 130, 24, title)
    for k, name in enumerate(layers):
        h = 40 if len(layers) == 4 else 84
        f.box(x, 40 + k * (h + 6), 260, h, name, "", "soft" if name.startswith("your") else "box")
f.save("firmware/bare")

f = Fig(640, 180)
X = lambda t: 60 + (t - 1000) * 0.32
f.line(60, 130, 580, 130, "line")
for t in (1000, 1500, 2000, 2500):
    f.line(X(t), 126, X(t), 136); f.text(X(t), 152, f"{t} ms", "dim")
for t in range(1000, 2000, 100):
    f.arrow(X(t), 96, X(t), 126, "accent", 5)
f.text(X(1500), 84, "healthy trips feed the watchdog", "dim")
f.line(X(2000), 40, X(2000), 130, "line dash"); f.text(X(2000), 30, "program hangs")
f.line(X(2500), 60, X(2500), 130, "second"); f.text(X(2500), 50, "reset", "t-second")
f.text(320, 174, "with a 500 ms timeout, as in the program", "dim")
f.save("firmware/watchdog")


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# The parts a microcontroller is wired to on a small robot.
f = Fig(640, 230)
f.line(30, 190, 610, 190, "axis")
robot(f, 250, 190)
f.box(268, 130, 84, 34, "chip")
for x, y, tx, ty, label in [(300, 130, 170, 60, "microcontroller: runs your firmware"), (370, 138, 520, 100, "sensor on an input pin"), (344, 174, 500, 215, "motor, told by an output pin")]:
    f.line(x, y, tx, ty, "line dash"); f.text(tx, ty - 6 if ty < y else ty + 8, label, "dim")
f.circle(262, 118, 6, "fill-accent")
f.line(262, 118, 150, 150, "line dash"); f.text(130, 168, "light on pin 13", "dim")
f.save("firmware/board")
