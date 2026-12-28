import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

parts = [(n, "") for n in ["battery", "switch", "regulator", "computer", "driver", "motor", "wheel"]]


def row(f, hot=(), y=24):
    chain(f, y, parts, hot, x0=6, width=628, h=44)


for i, (words, hot) in enumerate([
    ("Symptom: the right wheel does not turn.", (6,)),
    ("Expected: the program says forward, so the wheel should turn.", (3, 6)),
    ("Somewhere in this chain the good news stops.", (0, 1, 2, 3, 4, 5, 6)),
], 1):
    f = Fig(640, 130); row(f, hot); f.text(320, 112, words, "dim"); f.save(f"fault-finding/symptom-{i}")

for i, (lo, hi, mark, words) in enumerate([
    (0, 6, None, "seven suspects"),
    (4, 6, 3, "computer's output is good: the fault is after it"),
    (4, 4, 4, "driver's output is bad: the fault is the driver"),
], 1):
    f = Fig(640, 170); row(f, tuple(range(lo, hi + 1)))
    if mark is not None:
        w = (628 - 18 * 6) / 7
        x = 6 + mark * (w + 18) + w + 9
        f.arrow(x, 120, x, 74, "accent"); f.text(x, 138, "test here", "t-accent")
    f.text(320, 162, words, "dim"); f.save(f"fault-finding/halve-{i}")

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

f = Fig(640, 190)
f.box(20, 20, 280, 60, "good", "the same test, on a part that works", "box"); f.box(340, 20, 280, 60, "suspect", "the test on the one that does not", "soft")
f.arrow(160, 84, 290, 140); f.arrow(480, 84, 350, 140)
f.box(180, 140, 280, 42, "compare the two readings", "")
f.save("fault-finding/compare")

f = Fig(640, 160)
f.line(30, 90, 610, 90, "axis")
import math
pts, x = [], 30
while x <= 610:
    bad = 250 < x < 270 or 430 < x < 438
    pts.append((x, 120 if bad else 50)); x += 2
f.path(pts, "accent")
f.text(30, 36, "good", "dim", "start"); f.text(30, 140, "bad", "dim", "start"); f.text(260, 146, "only while the wire is flexed", "dim")
f.save("fault-finding/intermittent")
