import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain
from _policy import act, fit, observe

model = fit()


def levels(values, bits):
    """The same rounding as 04_quantise.py."""
    import numpy as np
    low, high = min(0.0, values.min()), max(0.0, values.max())
    scale = (high - low) / (2**bits - 1)
    zero = np.floor(-low / scale + 0.5)
    return scale * (np.clip(np.floor(values / scale + 0.5) + zero, 0, 2**bits - 1) - zero)


def trace(m, late=0):
    angle = speed = torque = 0.0
    sent, out = [], []
    for i in range(300):
        if i % ((20 + late) // 5) == 0:
            torque = act(m, observe(angle, speed))
        sent.append(torque)
        push = sent[i - late // 5] if i >= late // 5 else 0.0
        speed += (push - 0.05 * speed - 0.03 * math.tanh(speed / 0.1) - 0.981 * math.sin(angle)) / 0.02 * 0.005
        angle += speed * 0.005
        out.append((i * 0.005, angle))
    return out


def chart(name, xlim, ylim, xlabel, ylabel, series, legend, xticks=5, yticks=4, target=None):
    p = Plot(xlim, ylim, xlabel, ylabel, h=300, xticks=xticks, yticks=yticks)
    if target is not None:
        p.hline(target)
    for points, cls in series:
        p.series(points, cls)
    p.items = ['<g transform="translate(0,26)">', *p.items, "</g>"]
    p.h += 26
    for i, (words, cls) in enumerate(legend):
        x = 64 + i * 190
        p.line(x, 16, x + 24, 16, cls)
        p.text(x + 30, 20, words, "dim", "start")
    p.save(name)


f = Fig(640, 110)
chain(f, 14, [("train", "big computer"), ("export", "one file"), ("copy", "to the robot"), ("run", "a runtime")], (1,))
f.text(320, 98, "the training program stays behind", "dim")
f.save("onnx/travel")

stages = [("observe", "3 numbers"), ("scale", "mean, std"), ("layer 1", "12 neurons"), ("layer 2", "1 number"), ("clamp", "±2 N·m")]
for n in range(1, 6):
    f = Fig(640, 90)
    chain(f, 14, stages, (n - 1,))
    f.save(f"onnx/network-{n}")

for n, net in enumerate((2, 14, 18), 1):
    f = Fig(640, 150)
    X = lambda ms: 30 + ms * 22
    f.text(30, 28, f"network run time {net} ms", "", "start")
    f.rect(X(0), 56, 3.5 * 22, 34, "box", 3)
    f.rect(X(3.5), 56, net * 22, 34, "soft", 3)
    f.rect(X(3.5 + net), 56, 2 * 22, 34, "box", 3)
    f.line(X(20), 40, X(20), 106, "line dash")
    f.text(X(20), 32, "deadline", "dim")
    for ms in (0, 5, 10, 15, 20, 25):
        f.text(X(ms), 126, ms, "dim")
    f.text(320, 145, "milliseconds: read, network, check and write", "dim")
    f.save(f"onnx/tick-{n}")

chart("onnx/late", (0, 1.5), (-1, 3), "seconds", "angle, rad",
      [(trace(model), "accent"), (trace(model, 20), "second"), (trace(model, 40), "line dash")],
      [("on time (blue)", "accent"), ("20 ms late (orange)", "second"), ("40 ms late (dashed)", "line dash")], target=1)

f = Fig(640, 200)
import numpy as np
values = model["w1"].ravel()
low, high = min(levels(values, 4).min(), values.min()), max(levels(values, 4).max(), values.max())
X = lambda v: 40 + (v - low) / (high - low) * 560
for row, (bits, words) in enumerate([(32, "as trained"), (4, "4 bits: 16 levels"), (2, "2 bits: 4 levels")]):
    y = 44 + row * 58
    f.text(40, y - 16, words, "", "start")
    f.line(40, y, 600, y, "axis")
    for v in (values if bits == 32 else levels(values, bits)):
        f.circle(X(v), y, 4, "fill-accent")
f.text(40, 190, f"{low:.1f}", "dim")
f.text(600, 190, f"{high:.1f}", "dim")
f.text(320, 190, "the 36 weights of the first layer", "dim")
f.save("onnx/steps")

for n, bits in enumerate((32, 8, 4), 1):
    m = model if bits == 32 else dict(model, w1=levels(model["w1"], bits), w2=levels(model["w2"], bits))
    chart(f"onnx/bits-{n}", (0, 1.5), (0, 2), "seconds", "angle, rad",
          [(trace(m), "accent")], [(f"{bits}-bit weights", "accent")], target=1)

# The joint itself: a 0.5 kg mass 0.2 m below a motor, and the 1 radian target.
f = Fig(640, 260)
f.rect(230, 40, 60, 40, "box")
f.text(214, 58, "motor", "dim", "end")
f.line(260, 60, 260, 200, "accent")
f.line(260, 60, 260 + 140 * math.sin(1), 60 + 140 * math.cos(1), "line dash")
f.circle(260, 60, 9, "box")
f.circle(260, 200, 16, "soft")
f.text(236, 204, "0.5 kg", "", "end")
f.text(268, 140, "0.2 m", "dim", "start")
f.text(260, 240, "hanging: angle 0", "dim")
f.text(260 + 140 * math.sin(1) + 12, 60 + 140 * math.cos(1) + 4, "target: 1 radian", "t-accent", "start")
f.save("onnx/joint")
