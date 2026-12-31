import sys
from pathlib import Path
here = Path(__file__).parent
sys.path[:0] = [str(here), str(here.parents[0] / "_lib")]
from svg import Fig

# The wall is 100 cm away, the robot does 40 cm/s and reads every 0.5 s. 5 drawing units are 1 cm.
def X(gap):
    return 600 - gap * 5


for i in range(1, 5):
    f = Fig(640, 190)
    f.line(20, 140, 620, 140, "axis"); f.line(600, 40, 600, 140, "line"); f.text(600, 30, "wall", "dim")
    f.line(X(30), 62, X(30), 140, "line dash"); f.text(X(30), 54, "mark: 30 cm", "dim")
    for k in range(i + 1):
        gap = 100 - 40 * k * 0.5
        f.circle(X(gap), 140, 6, "fill-accent")
        f.text(X(gap), 164, f"{gap:.0f} cm", "t-accent" if k == i else "dim")
    front = X(100 - 40 * i * 0.5)
    f.rect(front - 60, 88, 60, 34, "soft", 6); f.rect(front - 8, 76, 8, 12, "box", 2)
    f.circle(front - 46, 128, 11); f.circle(front - 14, 128, 11)
    f.text(20, 30, f"after {i * 0.5:g} s: " + ("stop" if 100 - 40 * i * 0.5 <= 30 else "keep going"), "", "start")
    f.save(f"sense-think-act/ticks-{i}")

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

for i, words in enumerate(["The tick starts. Read the sensor.", "Run the rule on the reading.", "Send the answer to the motors.", "The work took 0.02 s, so wait 0.08 s for the next tick."], 1):
    f = Fig(640, 130)
    f.text(20, 30, "one tick of 0.1 s", "dim", "start")
    x = 20
    for k, (name, w) in enumerate([("sense", 60), ("think", 60), ("act", 60), ("wait", 420)], 1):
        f.rect(x, 44, w - 4, 40, "soft" if k == i else "box", 4); f.text(x + (w - 4) / 2, 69, name, "dim" if k != i else "")
        x += w
    f.text(320, 116, words, "dim")
    f.save(f"sense-think-act/tick-{i}")
