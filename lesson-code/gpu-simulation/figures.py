import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain
sys.path.insert(0, str(Path(__file__).parent))


def pendulum(f, x, y, angle, hot=False):
    bx, by = x + 60 * math.sin(angle), y + 60 * math.cos(angle)
    f.line(x, y, bx, by, "accent"); f.circle(x, y, 4, "fill-ink"); f.circle(bx, by, 11, "soft" if hot else "box")


angles = [0.3, 0.7, 1.0, 1.4]
for i, words in enumerate(["one world: one angle, one speed", "four worlds: the same model, four different states",
                           "their angles sit side by side in one array"], 1):
    f = Fig(640, 190)
    for k, a in enumerate(angles[:1] if i == 1 else angles):
        x = 90 + k * 150
        pendulum(f, x, 30, a, True)
        f.text(x, 118, f"world {k}", "dim")
        if i == 3:
            f.rect(x - 40, 128, 80, 26, "box", 3); f.text(x, 146, f"{a:.1f}", "")
    f.text(320, 180, words, "dim")
    f.save(f"gpu-simulation/batch-{i}")

f = Fig(640, 230)
f.text(150, 24, "CPU: a few fast cores", "")
for k in range(8):
    f.rect(70 + (k % 4) * 42, 44 + (k // 4) * 50, 34, 42, "soft", 4)
f.text(470, 24, "GPU: very many simpler ones", "")
for k in range(160):
    f.rect(360 + (k % 16) * 14, 44 + (k // 16) * 14, 10, 10, "box", 1)
f.text(150, 190, "quick to finish one job", "dim")
f.text(470, 214, "slower per job, many at once", "dim")
f.save("gpu-simulation/lanes")

heights = [[0.05, 0.2, 0.5, 1.0]]
for i, (h, hit, words) in enumerate([
    ([0.3, 0.5, 0.7, 0.9], [0, 0, 0, 0], "all four fall: no mask entry is True"),
    ([0.0, 0.25, 0.45, 0.65], [1, 0, 0, 0], "world 0 reaches the floor: its entry is True"),
    ([0.15, 0.0, 0.2, 0.4], [0, 1, 0, 0], "world 1 hits while world 0 is already rising"),
], 1):
    f = Fig(640, 210)
    for k in range(4):
        x = 90 + k * 150
        f.line(x - 45, 130, x + 45, 130, "line"); f.circle(x, 118 - h[k] * 100, 11, "soft" if hit[k] else "box")
        f.rect(x - 34, 142, 68, 26, "soft" if hit[k] else "box", 3)
        f.text(x, 160, "True" if hit[k] else "False", "t-accent" if hit[k] else "dim")
    f.text(320, 200, words, "dim")
    f.save(f"gpu-simulation/mask-{i}")

import importlib.util
import contextlib
import io
spec = importlib.util.spec_from_file_location("pretend", Path(__file__).with_name("04_pretend.py"))
pretend = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(pretend)

f = Plot((0, 12), (3, 7), "worlds, as a power of two", "log10 of pretend world-steps per second", xticks=6, yticks=4)
for device, copy, cls in [("cpu", False, "line dash"), ("gpu", False, "accent"), ("gpu", True, "second")]:
    f.series([(k, math.log10(pretend.rate(2**k, device, copy))) for k in range(13)], cls)
f.label(1, 5.9, "dashed: CPU", ""); f.label(8.6, 6.85, "GPU", "t-accent"); f.label(8.4, 4.6, "GPU with copying", "t-second")
f.save("gpu-simulation/rate")

for i, (hot, words) in enumerate([
    (0, "every world takes a step with its own action"),
    (1, "rewards and next observations, one row per world"),
    (2, "worlds that finished are reset, the others carry on"),
    (3, "after a fixed number of steps, the learner updates the policy"),
], 1):
    f = Fig(640, 130)
    chain(f, 20, [("step", "all worlds"), ("score", "all worlds"), ("reset", "the fallen"), ("learn", "from the batch")], (hot,))
    f.text(320, 112, words, "dim")
    f.save(f"gpu-simulation/cycle-{i}")

for i in (1, 2, 3):
    f = Fig(640, 190)
    if i < 3:
        f.box(90, 40, 170, 56, "GPU", "physics"); f.box(380, 40, 170, 56, "CPU", "reward, policy", "soft" if i == 2 else "box")
        f.arrow(262, 56, 378, 56, "second"); 
        if i == 2:
            f.arrow(378, 82, 262, 82, "second")
        f.text(320, 130, "results copied over" if i == 1 else "new commands copied back", "t-second")
        f.text(320, 170, "once every step", "dim")
    else:
        f.rect(90, 40, 460, 58, "soft")
        f.text(190, 74, "physics"); f.text(320, 74, "reward"); f.text(450, 74, "policy")
        f.text(320, 130, "everything stays on the GPU", "dim")
    f.save(f"gpu-simulation/pipeline-{i}")
