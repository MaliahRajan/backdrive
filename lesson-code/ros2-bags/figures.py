import contextlib
import io
import runpy
import sys
from pathlib import Path

here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig, Plot

sys.dont_write_bytecode = True
with contextlib.redirect_stdout(io.StringIO()):
    m = runpy.run_path(str(here / "01_replay.py"))
L = "ros2-bags"


def flow(f, source, note, hot):
    f.box(20, 60, 180, 60, source, note, "soft" if hot == 0 else "box")
    f.box(240, 60, 160, 60, "/distance", "topic")
    f.box(440, 60, 180, 60, "driver", "same code", "soft" if hot == 2 else "box")
    f.arrow(202, 90, 238, 90, "accent")
    f.arrow(402, 90, 438, 90, "accent")


# Walk: record, then replay
for i, note in enumerate(["the robot runs and the recorder listens too", "the robot is switched off; the bag stays", "the player publishes what was recorded", "the driver cannot tell where it came from"], 1):
    f = Fig(640, 230)
    if i == 1:
        flow(f, "distance node", "real sensor", 0)
        f.box(240, 150, 160, 40, "recorder", "", "soft")
        f.arrow(320, 122, 320, 148, "second")
    elif i == 2:
        f.box(240, 60, 160, 60, "bag", "a folder", "soft")
    else:
        flow(f, "bag player", "from the bag", 0 if i == 3 else 2)
    f.text(320, 215, note, "dim")
    f.save(f"{L}/replay-{i}")

# Walk: two sources at once
for i, note in enumerate(["only the player publishes: clean data", "the live sensor was left running as well", "the driver now gets both, mixed together"], 1):
    f = Fig(640, 240)
    flow(f, "bag player", "old readings", -1)
    if i >= 2:
        f.box(20, 150, 180, 50, "distance node", "live readings", "soft")
        f.arrow(202, 170, 260, 124, "second")
    f.text(320, 228, note, "dim")
    f.save(f"{L}/mixed-{i}")

# Walk: what gets recorded
for i, (note, picked) in enumerate([("topics on the system", ()), ("record the inputs: what the robot sensed", (0, 1)), ("outputs alone cannot feed your driver", (2,))], 1):
    f = Fig(640, 200)
    for k, name in enumerate(["/distance", "/tf", "/cmd_vel"]):
        f.box(30 + k * 205, 60, 180, 60, name, ["sensor: input", "frames: input", "driver: output"][k], "soft" if k in picked else "box")
    f.text(320, 170, note, "dim")
    f.save(f"{L}/pick-{i}")

# Figure: the replayed readings
p = Plot((0, 1.6), (0, 1.2), "time in the bag (s)", "", yticks=4, xticks=4)
p.text(p.l, 11, "distance (m)", "dim", "start")
p.series([(t, v) for t, _, v in m["recording"]], "accent")
for stop in (0.3, 0.5):
    p.hline(stop)
    p.label(0.05, stop + 0.03, f"stop at {stop:.2f} m", "")
p.save(f"{L}/readings")

# Figure: timestamps
f = Fig(640, 200)
f.box(30, 40, 250, 60, "header stamp inside message", "when it was measured")
f.box(360, 40, 250, 60, "bag's own time for it", "when the recorder got it", "soft")
f.arrow(155, 104, 155, 138)
f.arrow(485, 104, 485, 138)
f.text(155, 158, "old time, unchanged on replay")
f.text(485, 158, "sets the playback timing")
f.save(f"{L}/times")

# Walk: whose clock?
for i, (clock, age, note) in enumerate([
    ("computer: next week", "7 days", "without /clock the node sees week-old data"),
    ("/clock: Friday 17:00", "next to nothing", "with /clock and use_sim_time the times agree"),
    ("computer: next week", "7 days", "a node left without use_sim_time still disagrees"),
], 1):
    f = Fig(640, 190)
    f.box(20, 50, 230, 60, "message stamp", "Friday 17:00")
    f.box(390, 50, 230, 60, "the node's now", clock, "soft")
    f.arrow(254, 80, 386, 80, "accent")
    f.arrow(386, 80, 254, 80, "accent")
    f.text(320, 68, "compare")
    f.text(320, 138, f"apparent age: {age}", "t-accent")
    f.text(320, 172, note, "dim")
    f.save(f"{L}/clock-{i}")


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# The fault worth keeping: a chair leg.
f = Fig(640, 220)
f.line(30, 170, 610, 170, "axis")
robot(f, 270)
f.rect(398, 90, 14, 80, "box", 2); f.rect(380, 78, 110, 14, "box", 2); f.rect(466, 92, 14, 78, "box", 2); f.rect(476, 30, 12, 50, "box", 2)
f.text(436, 188, "chair", "dim")
f.box(50, 60, 150, 56, "recording", "what it sensed", "soft")
f.arrow(268, 104, 204, 92, "accent")
f.text(320, 210, "keep what the robot sensed, and the accident can be played again", "dim")
f.save("ros2-bags/chair")
