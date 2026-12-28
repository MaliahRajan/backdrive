import sys
from pathlib import Path
here = Path(__file__).parent
sys.path[:0] = [str(here), str(here.parents[0] / "_lib")]
from importlib import import_module
from svg import Fig, Plot, chain

stop_gap = import_module("01_period").stop_gap

f = Fig(640, 200)
chain(f, 30, [("sense", "read the sensor"), ("think", "run the rule"), ("act", "set the motors")], (), x0=80, width=480)
f.path([(486, 90), (486, 130), (154, 130)], "line"); f.arrow(154, 130, 154, 90)
f.text(320, 152, "wait for the next tick, then go round again", "dim")
f.save("sense-think-act/loop")


def axis(f, end):
    f.line(40, 130, 600, 130, "line")
    for i in range(int(end / 0.25) + 1):
        t = i * 0.25
        x = 40 + t / end * 560
        f.line(x, 126, x, 134); f.text(x, 150, f"{t:g}", "dim")
    f.text(320, 172, "time (s)", "dim")


# The wall is 100 cm away, the robot does 40 cm/s and reads every 0.5 s.
for i in range(1, 5):
    f = Fig(640, 190)
    axis(f, 2.0)
    for k in range(i + 1):
        t = k * 0.5
        x = 40 + t / 2.0 * 560
        gap = 100 - 40 * t
        f.circle(x, 130, 6, "fill-accent")
        f.line(x, 122, x, 74, "line dash"); f.text(x + (4 if k == 0 else 0), 64, f"{gap:.0f} cm", "t-accent" if k == i else "")
    f.text(320, 24, f"reading {i + 1}: " + ("stop" if 100 - 40 * i * 0.5 <= 30 else "keep going"), "")
    f.save(f"sense-think-act/ticks-{i}")

p = Plot((0, 1.5), (0, 40), "seconds between readings", "gap left (cm)", xticks=3, yticks=4)
p.hline(30)
p.series([(k / 100, stop_gap(40, k / 100)) for k in range(2, 151)])
p.label(0.05, 33, "the mark: 30 cm", "dim")
p.save("sense-think-act/period")

p = Plot((0, 0.6), (0, 40), "delay (s)", "gap left (cm)", xticks=3, yticks=4)
for speed, cls in [(20, "accent"), (60, "second")]:
    p.series([(k / 100, stop_gap(speed, 0.1, k / 100)) for k in range(0, 61)], cls)
p.label(0.4, 25, "20 cm/s"); p.label(0.12, 8, "60 cm/s", "t-second")
p.save("sense-think-act/delay")


def block(f, x, y, w, label, cls="box"):
    f.rect(round(x, 1), y, round(w, 1), 34, cls, 4)
    if label:
        f.text(x + w / 2, y + 22, label, "dim")


stages = ["One loop, quick job only: steer, wait, steer.", "Add the camera to the same loop: everything waits for it.", "Give the camera its own loop.", "Steering is on time again, and uses the latest camera answer."]
for i, words in enumerate(stages, 1):
    f = Fig(640, 170)
    f.text(20, 34, "steering", "", "start")
    if i == 2:
        for k in range(2):
            block(f, 110 + k * 255, 14, 22, "")
            block(f, 134 + k * 255, 14, 225, "camera, 0.5 s", "soft")
    else:
        for k in range(10):
            block(f, 110 + k * 50, 14, 22, "", "soft" if i == 4 else "box")
    if i >= 3:
        f.text(20, 94, "camera", "", "start")
        for k in range(2):
            block(f, 110 + k * 250, 74, 240, "camera, 0.5 s", "soft")
    if i == 4:
        for x in (350, 600):
            f.arrow(x, 72, x + 0, 52, "accent")
    f.text(320, 150, words, "dim")
    f.save(f"sense-think-act/block-{i}")

f = Fig(640, 210)
for row, (name, rate, note) in enumerate([("motor control", "1000 times a second", "keeps a wheel at its speed"), ("driving", "20 times a second", "steers away from a wall"), ("planning", "once a second", "chooses the route")]):
    y = 14 + row * 66
    f.rect(20, y, 600, 52, "soft" if row == 0 else "box")
    f.text(36, y + 31, name, "", "start"); f.text(320, y + 31, rate, "t-accent"); f.text(604, y + 31, note, "dim", "end")
f.save("sense-think-act/layers")

for i, words in enumerate(["The tick starts. Read the sensor.", "Run the rule on the reading.", "Send the answer to the motors.", "The work took 0.02 s, so wait 0.08 s for the next tick."], 1):
    f = Fig(640, 130)
    f.text(20, 30, "one tick of 0.1 s", "dim", "start")
    x = 20
    for k, (name, w) in enumerate([("sense", 60), ("think", 60), ("act", 60), ("wait", 420)], 1):
        f.rect(x, 44, w - 4, 40, "soft" if k == i else "box", 4); f.text(x + (w - 4) / 2, 69, name, "dim" if k != i else "")
        x += w
    f.text(320, 116, words, "dim")
    f.save(f"sense-think-act/tick-{i}")
