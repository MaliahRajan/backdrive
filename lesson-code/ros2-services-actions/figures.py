import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "_lib"))
from svg import Fig

sys.dont_write_bytecode = True
L = "ros2-services-actions"

# Walk: a service call
for i, note in enumerate(["the client sends one request and waits", "the server runs its callback", "one response comes back and the call is over"], 1):
    f = Fig(640, 190)
    f.box(20, 60, 170, 60, "client", "asks", "soft" if i != 2 else "box")
    f.box(450, 60, 170, 60, "server", "answers", "soft" if i == 2 else "box")
    if i == 1:
        f.arrow(194, 78, 446, 78, "accent")
        f.text(320, 68, "request: data = true")
    if i == 3:
        f.arrow(446, 104, 194, 104, "second")
        f.text(320, 96, "response: success, message")
    f.text(320, 170, note, "dim")
    f.save(f"{L}/call-{i}")

# Walk: an action
for i, note in enumerate(["goal: drive 2 m. the server accepts or rejects it", "feedback arrives while the job runs", "the client may ask to cancel", "a result and a final status end the goal"], 1):
    f = Fig(640, 220)
    f.box(20, 70, 150, 70, "action client")
    f.box(470, 70, 150, 70, "action server")
    rows = [("goal", 64, 1), ("feedback", 98, -1), ("cancel?", 132, 1), ("result", 166, -1)]
    for k, (name, y, way) in enumerate(rows[:i], 1):
        cls = "accent" if k == i else "line dash"
        if way > 0:
            f.arrow(178, y, 462, y, cls)
        else:
            f.arrow(462, y, 178, y, cls)
        f.text(320, y - 7, name)
    f.text(320, 205, note, "dim")
    f.save(f"{L}/goal-{i}")

# Walk: one thread against several
for i, (title, rows) in enumerate([
    ("one thread: everything waits its turn", [("thread", [("driving (execute callback)", 6), ("cancel read", 2)])]),
    ("several threads: cancel is heard while driving", [("thread 1", [("driving", 3), ("stops", 1)]), ("thread 2", [("", 3), ("cancel read", 2)])]),
], 1):
    f = Fig(640, 180)
    f.text(320, 24, title, "t-accent")
    for r, (name, blocks) in enumerate(rows):
        y = 50 + r * 56
        f.text(20, y + 25, name, "dim", "start")
        x = 110
        for label, w in blocks:
            width = w * 62
            if label.endswith("callback)"):
                f.rect(x, y, width, 40)
                f.text(x + width * 0.75, y + 24, "driving")
            elif label:
                f.box(x, y, width, 40, label, "", "soft" if label.startswith("cancel") else "box")
            x += width
    f.line(296, 44, 296, 150, "second dash")
    f.text(296, 168, "cancel arrives", "dim")
    f.save(f"{L}/threads-{i}")

# Figure: which tool
f = Fig(640, 210)
f.box(220, 12, 200, 44, "What do you need?")
for x, head, sub, name in [(20, "a stream", "nobody replies", "topic"), (230, "one quick answer", "done in a moment", "service"), (440, "a long job", "progress, stop", "action")]:
    f.arrow(320, 60, x + 90, 92)
    f.box(x, 96, 180, 50, head, sub)
    f.arrow(x + 90, 150, x + 90, 164)
    f.box(x + 40, 168, 100, 34, name, "", "soft")
f.save(f"{L}/choose")

# Figure: goal states
f = Fig(640, 230)
f.box(20, 88, 120, 44, "goal sent")
f.box(190, 88, 130, 44, "executing", "", "soft")
f.arrow(142, 110, 188, 110, "accent")
f.text(165, 80, "accepted", "dim")
f.box(470, 14, 150, 40, "succeeded")
f.box(470, 90, 150, 40, "aborted")
f.box(470, 166, 150, 40, "canceled")
f.arrow(322, 96, 468, 34)
f.arrow(322, 110, 468, 110)
f.arrow(322, 124, 468, 186)
f.text(372, 46, "goal reached", "dim")
f.text(396, 102, "server gives up", "dim")
f.text(364, 180, "client asked", "dim")
f.text(80, 160, "or: rejected", "dim")
f.save(f"{L}/states")


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# The robot is told to drive 2 m, and something steps out half way.
f = Fig(640, 210)
f.line(30, 160, 610, 160, "axis")
robot(f, 40, 160)
f.circle(350, 138, 18, "soft"); f.path([(336, 127), (338, 108), (348, 121)], "line"); f.path([(353, 121), (362, 108), (364, 127)], "line")
f.circle(344, 136, 2.5, "fill-ink"); f.circle(357, 136, 2.5, "fill-ink")
f.path([(368, 150), (392, 146), (398, 124)], "line")
f.text(350, 90, "a cat", "dim")
f.line(560, 120, 560, 160, "line dash"); f.text(560, 110, "goal: 2 m", "t-accent")
f.arrow(170, 120, 300, 120, "accent"); f.text(232, 106, "stop?")
f.text(320, 195, "a long job must be able to hear that it should stop", "dim")
f.save("ros2-services-actions/cat")
