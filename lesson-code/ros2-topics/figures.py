import contextlib
import io
import runpy
import sys
from pathlib import Path
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig

with contextlib.redirect_stdout(io.StringIO()):
    handled = runpy.run_path(str(here / "02_queue.py"))["handled"]
    connects = runpy.run_path(str(here / "03_qos.py"))["connects"]

# Walk: publishers and subscribers
for i, (subs, topic, note) in enumerate([
    ((), "distance", "a publisher with no listeners: the message goes nowhere"),
    (("driver",), "distance", "one subscriber receives it"),
    (("driver", "logger"), "distance", "a second joins; the publisher does not change"),
    (("driver", "logger"), "distence", "one letter wrong: two different topics, no error"),
], 1):
    f = Fig(640, 200)
    f.box(20, 70, 130, 56, "sensor node", "publisher")
    f.box(250, 70, 140, 56, "distance", "topic", "soft")
    if i == 4:
        f.box(250, 140, 140, 44, "distence", "another topic")
        f.arrow(152, 110, 248, 156, "line dash")
    else:
        f.arrow(152, 98, 248, 98, "accent")
    for k, name in enumerate(subs):
        y = 20 + k * 100
        f.box(490, y, 130, 56, name, "subscriber")
        f.arrow(392, 90 + k * 16, 488, y + 28, "accent" if i < 4 else "line")
    f.text(320, 24, note, "dim"); f.save(f"ros2-topics/bus-{i}")

# Walk: a full queue with depth 3, callback 250 ms
log = {}
handled(3, log=log)
for i, (ms, note) in enumerate([
    (0, "message 1 arrives and the callback starts on it"),
    (200, "still busy with 1, so 2 and 3 wait"),
    (500, "now busy with 3, and the queue of depth 3 is full"),
    (700, "new arrivals push out the oldest waiting messages"),
], 1):
    working, queue, gone = log[ms]
    f = Fig(640, 180)
    f.text(320, 22, f"time {ms} ms", "t-accent")
    f.text(110, 52, "waiting (depth 3)", "dim")
    for k in range(3):
        v = queue[k] if k < len(queue) else None
        f.rect(30 + k * 56, 62, 46, 46, "soft" if v else "box", 6)
        if v:
            f.text(53 + k * 56, 90, v)
    f.arrow(214, 85, 296, 85)
    f.box(300, 57, 130, 56, "callback", f"busy with {working}", "soft")
    f.text(540, 52, "thrown away", "dim"); f.text(540, 90, ", ".join(map(str, gone)) or "none")
    f.text(320, 160, note, "dim"); f.save(f"ros2-topics/queue-{i}")
    print(ms, working, queue, gone)

# Walk: which pairs connect
for i, (title, pairs) in enumerate([
    ("reliability", [("reliable", "reliable")]),
    ("reliability", [("reliable", "reliable"), ("reliable", "best effort"), ("best effort", "best effort")]),
    ("reliability", [("reliable", "reliable"), ("reliable", "best effort"), ("best effort", "best effort"), ("best effort", "reliable")]),
    ("durability", [("transient local", "transient local"), ("transient local", "volatile"), ("volatile", "volatile"), ("volatile", "transient local")]),
], 1):
    f = Fig(640, 230)
    f.text(120, 24, "publisher offers", "dim"); f.text(400, 24, "subscriber asks for", "dim"); f.text(572, 24, title, "dim")
    for k, (pub, sub) in enumerate(pairs):
        y = 38 + k * 46
        ok = connects(pub, sub) if title == "reliability" else connects("reliable", "reliable", pub, sub)
        f.box(30, y, 180, 36, pub); f.box(310, y, 180, 36, sub, "", "box" if ok else "soft")
        if ok:
            f.arrow(214, y + 18, 306, y + 18, "accent")
        else:
            f.line(214, y + 18, 306, y + 18, "line dash")
        f.text(572, y + 23, "connects" if ok else "nothing", "t-accent" if ok else "")
    f.save(f"ros2-topics/qos-{i}")

f = Fig(640, 190)
f.box(220, 10, 200, 44, "Twist", "one message", "soft")
for x, name in [(60, "linear"), (360, "angular")]:
    f.line(320, 54, x + 110, 84, "axis")
    f.box(x, 84, 220, 40, name, "")
    for k, axis in enumerate("xyz"):
        f.box(x + k * 76, 138, 68, 36, f"{axis}")
    f.line(x + 110, 124, x + 110, 138, "axis")
f.save("ros2-topics/message")

f = Fig(640, 200)
for row, depth in enumerate((1, 3, 10)):
    y = 30 + row * 52
    got = set(handled(depth))
    f.text(20, y + 22, f"depth {depth}", "", "start")
    for n in range(1, 21):
        x = 100 + (n - 1) * 26
        f.rect(x, y, 22, 34, "soft" if n in got else "box", 3)
        f.text(x + 11, y + 22, n if n in got else "–", "" if n in got else "dim")
f.text(360, 192, "20 messages, 100 ms apart; the callback takes 250 ms", "dim")
f.save("ros2-topics/handled")


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# Messages on their way from the sensor to the wheels.
f = Fig(640, 230)
f.line(30, 180, 610, 180, "axis")
robot(f, 60, 180)
f.line(560, 70, 560, 180, "line"); f.text(590, 130, "wall", "dim")
f.line(187, 128, 556, 128, "line dash"); f.text(370, 150, "0.50 m", "t-accent")
f.box(150, 20, 130, 44, "sensor node", "", "box")
f.box(420, 20, 130, 44, "driver node", "", "box")
f.arrow(282, 42, 416, 42, "accent")
for x in (306, 338, 370):
    f.rect(x, 34, 20, 15, "soft", 2); f.path([(x, 34), (x + 10, 43), (x + 20, 34)], "line")
f.text(350, 82, "topic: distance", "dim")
f.text(320, 215, "a new reading ten times a second", "dim")
f.save("ros2-topics/robot")
