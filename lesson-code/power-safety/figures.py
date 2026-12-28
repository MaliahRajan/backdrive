import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig


def chain(f, y, items, hot=(), dead=()):
    """Battery, then parts in a row; `dead` lists the links with no power."""
    w, gap = 108, 26
    for i, (title, note) in enumerate(items):
        x = 14 + i * (w + gap)
        f.box(x, y, w, 56, title, note, "soft" if i in hot else "box")
        if i:
            f.line(x - gap, y + 28, x, y + 28, "line dash" if i in dead else "accent")


parts = [("battery", "11.1 V"), ("fuse", "7.5 A"), ("switch", "on"), ("wire", "8 A"), ("robot", "4.06 A")]
for i, (hot, dead, fuse, robot, words) in enumerate([
    ((), (), "7.5 A", "4.06 A", "normal running: the fuse is well above the current"),
    ((4,), (), "7.5 A", "fault!", "a fault in the robot begins to draw far too much"),
    ((1, 4), (), "melting", "fault!", "the current heats the thin strip inside the fuse"),
    ((1,), (2, 3, 4), "open", "off", "the strip has melted: the wire after it carries nothing"),
], 1):
    f = Fig(680, 150)
    items = list(parts)
    items[1], items[4] = ("fuse", fuse), ("robot", robot)
    chain(f, 30, items, hot, dead)
    f.text(340, 132, words, "dim")
    f.save(f"power-safety/blow-{i}")

f = Fig(640, 200)
f.box(20, 60, 110, 56, "battery", "")
f.box(170, 60, 80, 56, "fuse", "", "soft")
f.line(130, 88, 170, 88, "accent"); f.line(250, 88, 600, 88, "accent")
f.path([(330, 88), (360, 128), (600, 128)], "line dash")
f.text(150, 46, "short lead", "dim"); f.text(470, 74, "long wire, protected", "dim")
f.text(470, 150, "damaged insulation can touch metal here", "dim")
f.text(320, 188, "put the fuse as close to the battery’s positive terminal as you can", "dim")
f.save("power-safety/placement")

f = Fig(640, 170)
X = lambda a: 40 + a * 27
f.rect(X(5.41), 60, X(8) - X(5.41), 30, "soft", 2)
f.line(X(0), 90, X(21), 90)
for r in (3, 5, 7.5, 10, 20):
    f.line(X(r), 90, X(r), 98); f.text(X(r), 114, f"{r:g} A", "dim")
f.circle(X(7.5), 75, 8, "fill-accent")
f.line(X(4.06), 44, X(4.06), 90, "line dash"); f.text(X(4.06), 34, "running 4.06 A", "dim", "end")
f.line(X(8), 44, X(8), 90, "line dash"); f.text(X(8), 34, "wire 8 A", "dim", "start")
f.text(320, 150, "the shaded band is where a rating suits both load and wire", "dim")
f.save("power-safety/window")

for i, (button, relay, motors, words) in enumerate([
    ("free", "on", "on", "driving: reset was pressed, so the relay is on"),
    ("latched in", "off", "off", "stop pressed: the button stays in and the relay drops out"),
    ("latched in", "off", "off", "the computer is still alive and can report what happened"),
    ("free", "off", "off", "button twisted free: the relay stays off"),
    ("free", "on", "waiting", "reset pressed: power returns; motion needs a new command"),
], 1):
    f = Fig(640, 290)
    f.box(20, 70, 80, 50, "battery", ""); f.box(130, 70, 70, 50, "fuse", "")
    f.box(250, 20, 120, 50, "regulator", ""); f.box(470, 20, 140, 50, "computer", "on")
    f.box(250, 130, 120, 50, "relay", relay, "soft" if relay == "off" else "box")
    f.box(470, 130, 140, 50, "motors", motors)
    f.box(250, 214, 120, 46, "stop button", button, "soft" if button != "free" else "box")
    f.box(130, 214, 90, 46, "reset", "pressed" if i == 5 else "")
    f.line(100, 95, 130, 95, "accent")
    f.path([(200, 85), (225, 85), (225, 45), (250, 45)], "accent"); f.line(370, 45, 470, 45, "accent")
    f.path([(200, 105), (225, 105), (225, 155), (250, 155)], "accent")
    f.line(370, 155, 470, 155, "accent" if relay == "on" else "line dash")
    f.line(310, 214, 310, 180, "line dash"); f.line(220, 237, 250, 237, "line dash")
    if i == 3:
        f.text(540, 92, "“stop pressed”", "t-accent")
    f.text(320, 282, words, "dim")
    f.save(f"power-safety/stop-{i}")

f = Fig(640, 190)
for y, title, a, b, note in [(20, "right way round", "+", "−", "current flows as the designer meant"), (105, "reversed", "−", "+", "parts can be damaged the instant power arrives")]:
    f.box(20, y, 110, 56, "battery", "")
    f.box(400, y, 200, 56, "electronics", "")
    f.line(130, y + 16, 400, y + 16, "accent"); f.line(130, y + 42, 400, y + 42)
    f.text(150, y + 11, a); f.text(380, y + 11, "+"); f.text(150, y + 58, b); f.text(380, y + 58, "−")
    f.text(265, y + 34, title, "dim"); f.text(265, y + 72, note, "dim")
f.save("power-safety/polarity")

steps = ["Wheels off the floor, arms resting, nothing loose on the bench", "Battery out: check wiring, polarity, fuse rating and loose metal",
         "Meter check: no short between plus and minus", "Switch off, connect, then switch on with a hand on the switch",
         "Try the stop gently; releasing it must not restart the motors"]
for i in range(1, 6):
    f = Fig(640, 250)
    for k, s in enumerate(steps):
        y = 8 + k * 48
        f.rect(20, y, 600, 40, "soft" if k == i - 1 else "box", 6)
        f.text(40, y + 25, f"{k + 1}", "t-accent")
        f.text(64, y + 25, s if k < i else "", "", "start")
    f.save(f"power-safety/check-{i}")
