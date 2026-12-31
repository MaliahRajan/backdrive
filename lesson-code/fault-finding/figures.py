import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig

NAMES = ["battery", "switch", "regulator", "computer", "driver", "motor", "wheel"]


def small(f, x, y, s, cls=""):
    f.raw(f'<text class="{cls}" x="{x}" y="{y}" text-anchor="middle" style="font-size:9.5px">{s}</text>')


def robot(f, lit):
    """The robot from the side with the chain on it; `lit` are the part numbers still suspected."""
    f.line(4, 162, 316, 162, "axis")
    f.rect(3, 88, 314, 10, "box", 3)
    f.line(40, 98, 40, 135)
    f.circle(40, 148, 13)
    for i in range(5):
        x = 3 + i * 64
        f.rect(x, 46, 58, 42, "soft" if i in lit else "box", 6); small(f, x + 29, 71, NAMES[i])
        if i:
            f.line(x - 6, 67, x, 67, "accent")
    f.path([(288, 88), (288, 122), (268, 122)])
    f.rect(212, 108, 56, 28, "soft" if 5 in lit else "box", 5); small(f, 240, 126, NAMES[5])
    f.line(212, 122, 172, 122, "accent")
    f.circle(140, 130, 32, "soft" if 6 in lit else "box"); small(f, 140, 134, NAMES[6])


f = Fig(320, 180)
robot(f, range(7))
small(f, 160, 24, "the chain from battery to wheel", "dim")
f.save("fault-finding/robot")

for i, (lit, arrow, words) in enumerate([
    (range(7), None, "seven suspects"),
    ((4, 5, 6), (224, "test here"), "computer's output is good: the fault is after it"),
    ((4,), (288, "test here"), "driver's output is bad: the fault is the driver"),
], 1):
    f = Fig(320, 190)
    robot(f, lit)
    if arrow:
        # after the computer: the gap before the driver; after the driver: the wire down to the motor
        if i == 2:
            f.arrow(256, 22, 256, 58, "second"); small(f, 256, 16, arrow[1], "t-second")
        else:
            f.arrow(314, 138, 291, 112, "second"); small(f, 292, 152, arrow[1], "t-second")
    small(f, 160, 182, words, "dim")
    f.save(f"fault-finding/halve-{i}")

log = [("1", "wheel dead", "nothing yet", ""), ("2", "swapped motor leads to left side", "right motor turns", "motor fine"), ("3", "left motor on right output", "it stays still", "driver side"), ("4", "push driver connection home", "both wheels turn", "fixed")]
for i in range(1, 5):
    f = Fig(640, 220)
    for x, h in [(40, "#"), (70, "change made"), (330, "what happened"), (530, "learned")]:
        f.text(x, 24, h, "dim", "start")
    for k, cells in enumerate(log[:i]):
        y = 38 + k * 42
        f.rect(20, y, 600, 34, "soft" if k == i - 1 else "box", 6)
        for x, c in zip((40, 70, 330, 530), cells):
            f.text(x, y + 22, c, "dim" if x > 40 else "", "start")
    f.save(f"fault-finding/log-{i}")
