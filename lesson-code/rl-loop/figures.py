import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

for i, words in enumerate(["the environment reports an observation", "the agent picks an action",
                           "the environment moves on by one step", "a reward comes back, with the next observation"], 1):
    f = Fig(640, 220)
    f.box(60, 70, 170, 70, "agent", "the policy", "soft" if i == 2 else "box")
    f.box(410, 70, 170, 70, "environment", "stick and motor", "soft" if i == 3 else "box")
    f.arrow(145, 68, 145, 40); f.line(145, 40, 495, 40, "accent" if i == 2 else "line"); f.arrow(495, 40, 495, 68, "accent" if i == 2 else "line")
    f.text(320, 30, "action", "t-accent" if i == 2 else "dim")
    f.line(495, 142, 495, 172, "accent" if i in (1, 4) else "line"); f.line(495, 172, 145, 172, "accent" if i in (1, 4) else "line")
    f.arrow(145, 172, 145, 142, "accent" if i in (1, 4) else "line")
    f.text(320, 164, "observation" if i != 4 else "observation and reward", "t-accent" if i in (1, 4) else "dim")
    f.text(320, 208, words, "dim")
    f.save(f"rl-loop/loop-{i}")

f = Fig(640, 270)
x, y, a = 260, 200, 0.35
bx, by = x + 140 * math.sin(a), y - 140 * math.cos(a)
f.line(x, y, x, y - 170, "line dash"); f.line(x, y, bx, by, "accent")
f.circle(bx, by, 16, "soft"); f.circle(x, y, 12, "box"); f.line(140, 222, 420, 222, "axis")
f.path([(x + 90 * math.sin(a * k / 10), y - 90 * math.cos(a * k / 10)) for k in range(11)], "line")
f.text(x - 14, y - 100, "upright", "dim", "end")
f.text(x + 52, y - 66, "angle", "t-accent", "start")
f.text(bx + 26, by + 5, "0.5 kg at 0.2 m", "", "start")
f.text(x + 26, y + 6, "motor: -0.4, 0 or +0.4 N·m", "dim", "start")
f.text(320, 256, "the episode ends if the angle passes 0.5 rad", "dim")
f.save("rl-loop/stick")

for i, (gamma, words) in enumerate([(1.0, "gamma 1: every reward counts in full"), (0.9, "gamma 0.9: each step later counts 0.9 times as much"),
                                    (0.5, "gamma 0.5: only the next few steps matter")], 1):
    f = Fig(640, 220)
    for k in range(10):
        h = 130 * gamma**k
        f.rect(70 + k * 52, round(160 - h, 1), 34, round(h, 1), "soft", 3)
        f.text(87 + k * 52, 152 - h, f"{gamma**k:.2f}" if gamma < 1 else "1", "dim")
        f.text(87 + k * 52, 178, str(k), "dim")
    f.line(50, 160, 600, 160, "line")
    f.text(320, 196, "steps from now", "dim"); f.text(320, 215, words, "dim")
    f.save(f"rl-loop/discount-{i}")

f = Fig(640, 180)
for row, (name, note, end) in enumerate([("terminated", "the stick fell: the task itself ended", 300), ("truncated", "time ran out: it could have gone on", 440)]):
    y = 40 + row * 80
    f.text(20, y + 5, name, "t-accent", "start")
    f.line(140, y, end, y, "accent"); f.circle(140, y, 6, "fill-ink")
    f.circle(end, y, 9, "soft")
    if row:
        f.line(end + 12, y, 580, y, "line dash"); f.text(520, y - 10, "cut off", "dim")
    f.text(140, y + 28, note, "dim", "start")
f.save("rl-loop/endings")

for i, (n, score) in enumerate([(0, 40), (3, 97), (7, 130), (9, 143), (11, 600)], 1):
    f = Fig(640, 210)
    for j, (m, s) in enumerate([(0, 40), (3, 97), (7, 130), (9, 143), (11, 600)][:i]):
        x = 90 + j * 108
        h = 130 * s / 600
        f.rect(x, round(165 - h, 1), 60, round(h, 1), "soft" if j == i - 1 else "box", 3)
        f.text(x + 30, 155 - h, str(s), "t-accent")
        f.text(x + 30, 185, f"try {m}", "dim")
    f.line(80, 165, 600, 165, "line"); f.text(80, 20, "score out of 600, each time the best so far improves", "dim", "start")
    f.save(f"rl-loop/search-{i}")


def angles(ka, kv, lean):
    angle, speed, out = lean, 0.0, [(0.0, lean)]
    for t in range(200):
        s = ka * angle + kv * speed
        torque = -0.4 if s > 0 else 0.4 if s < 0 else 0.0
        speed += (9.81 / 0.2 * math.sin(angle) + torque / 0.02) * 0.02
        angle += speed * 0.02
        out.append(((t + 1) * 0.02, angle))
        if abs(angle) > 0.5:
            break
    return out


f = Plot((0, 4), (-0.8, 0.8), "time (s)", "angle (rad), ka 1 and kv 2", xticks=4, yticks=4)
for lean, cls in [(0.05, "accent"), (0.15, "second"), (-0.25, "line dash")]:
    f.series(angles(1, 2, lean), cls)
f.hline(0.5); f.hline(-0.5)
f.label(2.4, 0.66, "start 0.05: blue", "t-accent"); f.label(2.4, -0.62, "start 0.15: orange", "t-second"); f.label(2.4, -0.74, "start -0.25: dashed", "")
f.save("rl-loop/angles")
