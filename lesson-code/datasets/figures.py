import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain  # noqa: E402

import numpy as np

from _episodes import episodes
from _streams import angle, pairing_error

S = "datasets"

f = Fig(640, 190)
heads = ["frame", "time", "joint angles", "pictures", "action"]
widths = [70, 90, 160, 150, 160]
rows = [["0", "0.000", "state 0", "front 0, wrist 0", "action 0"], ["1", "0.033", "state 1", "front 1, wrist 1", "action 1"],
        ["2", "0.067", "state 2", "front 2, wrist 2", "action 2"]]
x = 5
for h, w in zip(heads, widths):
    f.rect(x, 10, w, 34, "soft", 0)
    f.text(x + w / 2, 32, h)
    for j, row in enumerate(rows):
        f.rect(x, 44 + 34 * j, w, 34, "box", 0)
        f.text(x + w / 2, 66 + 34 * j, row[len([v for v in widths if False])] if False else row[heads.index(h)])
    x += w
f.text(320, 176, "one row for every tick of the clock", "dim")
f.save(f"{S}/table")


def timeline(f):
    X = lambda ms: 110 + ms * 2.4
    f.text(96, 64, "camera", "dim", "end")
    f.text(96, 134, "joint sensor", "dim", "end")
    f.line(110, 60, 620, 60, "axis")
    f.line(110, 130, 620, 130, "axis")
    for ms in range(0, 201, 50):
        f.circle(X(ms), 130, 6, "fill-ink")
        f.text(X(ms), 154, f"{ms} ms", "dim")
    return X


for i in range(3):
    f = Fig(640, 200)
    X = timeline(f)
    f.circle(X(62), 60, 8, "soft")
    f.text(X(62), 42, "picture taken at 62 ms")
    if i >= 1:
        f.circle(X(162), 60, 8, "box")
        f.text(X(162), 42, "arrives at 162 ms")
        f.arrow(X(62) + 12, 60, X(162) - 12, 60)
    if i == 1:
        f.arrow(X(162), 72, X(150), 120, "accent")
        f.text(320, 188, "stamped on arrival: paired with the 150 ms reading", "t-accent")
    if i == 2:
        f.arrow(X(62), 72, X(50), 120, "accent")
        f.arrow(X(62), 72, X(100), 120, "accent")
        f.text(320, 188, "stamped when taken: interpolate between 50 ms and 100 ms", "t-accent")
    f.save(f"{S}/pairing-{i + 1}")

f = Fig(640, 250)
cases = [("arrival, latest, 20 Hz", "arrival", "latest", 20), ("capture, latest, 20 Hz", "capture", "latest", 20),
         ("capture, nearest, 20 Hz", "capture", "nearest", 20), ("capture, latest, 100 Hz", "capture", "latest", 100),
         ("capture, interpolated, 20 Hz", "capture", "interpolate", 20)]
for j, (name, a, b, hz) in enumerate(cases):
    e = pairing_error(a, b, hz)
    y = 24 + 40 * j
    f.text(200, y + 15, name, "dim", "end")
    f.rect(212, y, round(max(2, e * 45), 1), 22, "soft", 3)
    f.text(212 + max(2, e * 45) + 8, y + 15, f"{e:.2f}°", "", "start")
f.text(320, 236, "worst error with a 100 ms camera delay", "dim")
f.save(f"{S}/errors")

real = [0.000, 0.033, 0.067, 0.140, 0.180]
f = Fig(640, 190)
X = lambda t: 120 + t * 2500
for y, name, times, cls in [(50, "really ran at", real, "fill-ink"), (120, "stamped as", [i / 30 for i in range(5)], "fill-accent")]:
    f.text(108, y + 4, name, "dim", "end")
    f.line(120, y, 590, y, "axis")
    for i, t in enumerate(times):
        f.circle(X(t), y, 7, cls)
        f.text(X(t), y - 14, str(i), "dim")
        f.text(X(t), y + 24, f"{t:.3f}", "dim")
f.text(320, 180, "one slow loop, and every later time is wrong (seconds)", "dim")
f.save(f"{S}/drop")

data = episodes()
p = Plot((0, 40), (0, 80), "frame", "joint angle in degrees", xticks=4)
for n, cls in [(0, "accent"), (3, "second"), (7, "line")]:
    p.series(list(enumerate(data[n]["state"])), cls)
p.label(27, 71, "episode 0", "t-accent")
p.label(25, 5, "episode 3: sensor unplugged", "t-second")
p.label(7, 18, "episode 7: cut short", "dim")
p.save(f"{S}/bad")

for i in range(2):
    f = Fig(640, 160)
    rng = np.random.default_rng(1)
    for e in range(3):
        for k in range(12):
            held = (rng.random() < 0.25) if i == 0 else e == 2
            f.rect(30 + e * 200 + k * 15, 50, 13, 40, "soft" if held else "box", 2)
        f.text(120 + e * 200, 112, f"episode {e + 1}", "dim")
    f.text(320, 28, "shaded frames are set aside for testing")
    f.text(320, 145, "each test frame has a near twin in training" if i == 0 else "the test episode was never seen", "t-accent")
    f.save(f"{S}/split-{i + 1}")

for i in range(3):
    f = Fig(640, 120)
    chain(f, 24, [("read joints", "state"), ("take pictures", "cameras"), ("read leader", "action"), ("add the row", "frame number")],
          hot=((0, 1), (2,), (3,))[i])
    f.text(320, 108, "one tick of the recorder", "dim")
    f.save(f"{S}/row-{i + 1}")


def limb(f, pts, cls="accent", width=9):
    """A robot arm seen from the side or above: thick links with round joints."""
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        f.raw(f'<line class="{cls}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke-width:{width}"/>')
    for x, y in pts[:-1]:
        f.circle(x, y, 8, "box")
    f.circle(pts[-1][0], pts[-1][1], 7, "fill-ink")


f = Fig(640, 300)
f.line(20, 260, 620, 260, "line")
for x in (130, 510):
    f.rect(x - 28, 236, 56, 24, "soft", 5)
limb(f, [(130, 236), (170, 150), (262, 204)])
limb(f, [(510, 236), (550, 150), (610, 200)])
f.rect(252, 240, 26, 20, "box", 3)
f.rect(232, 40, 56, 32, "box", 6).circle(260, 72, 8, "fill-ink")
f.line(260, 80, 190, 236, "line dash").line(260, 80, 330, 236, "line dash")
f.text(300, 52, "camera: the picture", "", "start")
f.text(130, 284, "follower: its angles are the state", "dim")
f.text(510, 284, "leader: its angles are the action", "dim")
f.text(265, 228, "box", "dim", "start")
f.save(f"{S}/cell")
