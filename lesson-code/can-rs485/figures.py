import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig

S = "can-rs485"
BITS = [1, 0, 1, 1, 0, 1, 0, 0]


def noise(x):
    return 14 * math.exp(-((x - 250) / 60) ** 2) * math.sin(x / 7)


def trace(f, base, sign, noisy, cls):
    pts = []
    for x in range(0, 400, 2):
        level = sign * (13 if BITS[x // 50] else -13)
        pts.append((150 + x, base - level - (noise(x) if noisy else 0)))
    f.path(pts, cls)


# noise on a pair, stepped
for step in range(1, 5):
    f = Fig(640, 270)
    noisy = step >= 2
    f.text(130, 54, "wire A", "", "end")
    f.text(130, 134, "wire B", "", "end")
    trace(f, 50, 1, noisy, "accent")
    trace(f, 130, -1, noisy, "second")
    if step >= 3:
        f.text(130, 214, "A minus B", "", "end")
        f.line(150, 210, 550, 210, "line dash")
        pts = [(150 + x, 210 - (26 if BITS[x // 50] else -26)) for x in range(0, 400, 2)]
        f.path(pts, "accent")
    if step >= 4:
        for i, b in enumerate(BITS):
            f.text(175 + i * 50, 258, b)
    words = ["the sender drives the two wires opposite ways", "a burst of noise lands on both wires alike",
             "subtracting removes what the wires share", "the receiver reads the sign of the difference"][step - 1]
    f.text(350, 14, words, "dim")
    f.save(f"{S}/pair-{step}")

# RS-485 bus with terminators
f = Fig(640, 230)
f.line(40, 60, 600, 60, "accent")
f.line(40, 100, 600, 100, "second")
f.text(320, 50, "A", "dim")
f.text(320, 118, "B", "dim")
for x in (40, 600):
    f.line(x, 60, x, 66)
    f.rect(x - 9, 66, 18, 28, "box", 3)
    f.line(x, 94, x, 100)
f.text(56, 30, "120 Ω at this end", "dim", "start")
f.text(584, 30, "120 Ω at this end", "dim", "end")
for x, name in [(90, "computer"), (265, "device 1"), (440, "device 2")]:
    f.box(x, 160, 110, 50, name, "transceiver")
    f.line(x + 40, 60, x + 40, 160)
    f.line(x + 70, 100, x + 70, 160)
    f.circle(x + 40, 60, 3, "fill-ink")
    f.circle(x + 70, 100, 3, "fill-ink")
f.save(f"{S}/bus485")

# direction switching, stepped on one time axis
for step in range(1, 5):
    f = Fig(640, 200)
    f.text(120, 50, "computer", "", "end")
    f.text(120, 110, "device", "", "end")
    f.line(130, 45, 610, 45, "axis")
    f.line(130, 105, 610, 105, "axis")
    f.rect(150, 30, 170, 30, "soft", 4)
    f.text(235, 50, "request")
    if step >= 2:
        if step == 4:
            f.rect(320, 30, 150, 30, "box", 4)
            f.text(395, 50, "still driving", "dim")
    if step >= 3:
        f.rect(350, 90, 190, 30, "soft", 4)
        f.text(445, 110, "reply")
    if step == 4:
        f.rect(350, 66, 120, 18, "box", 2)
        f.text(410, 79, "collision", "t-second")
    words = ["the computer switches its driver on and sends", "it must let go of the pair before the reply starts",
             "good timing: the reply arrives on a free pair", "too slow to let go: the start of the reply is lost"][step - 1]
    f.text(360, 170, words, "dim")
    f.save(f"{S}/turn-{step}")

# transceivers
f = Fig(640, 180)
for x, name, sub in [(20, "computer", "CAN controller"), (245, "transceiver", "changes levels")]:
    f.box(x, 50, 140, 70, name, sub)
f.arrow(160, 72, 245, 72, "accent")
f.arrow(245, 100, 160, 100, "second")
f.text(202, 64, "TX", "dim")
f.text(202, 118, "RX", "dim")
f.line(385, 72, 600, 72, "accent")
f.line(385, 100, 600, 100, "second")
f.text(500, 62, "CAN_H", "dim")
f.text(500, 120, "CAN_L", "dim")
f.text(320, 165, "one wire each way inside the robot’s board, a shared pair outside", "dim")
f.save(f"{S}/transceiver")

# arbitration, stepped: the same identifiers as 02_arbitrate.py
ids = [("left 0x101", 0x101), ("right 0x100", 0x100), ("battery 0x400", 0x400)]
lost = {"battery 0x400": 0, "left 0x101": 10}
for step, upto in enumerate([1, 2, 10, 11], 1):
    f = Fig(640, 200)
    for r, (name, ident) in enumerate(ids + [("bus", None)]):
        y = 40 + r * 36 + (8 if ident is None else 0)
        f.text(130, y, name, "", "end")
        for i in range(upto):
            if ident is None:
                v = min((x >> (10 - i)) & 1 for n, x in ids if lost.get(n, 99) >= i)
            elif lost.get(name, 99) < i:
                v = "·"
            else:
                v = (ident >> (10 - i)) & 1
            if ident is not None and lost.get(name) == i:
                f.rect(146 + i * 43, y - 17, 30, 24, "soft", 4)
            f.text(161 + i * 43, y, v)
    f.line(30, 135, 610, 135, "axis")
    for i in range(upto):
        f.text(161 + i * 43, 16, i + 1, "dim")
    f.text(130, 16, "identifier bit", "dim", "end")
    f.save(f"{S}/race-{step}")

# classic frame, not to scale
f = Fig(640, 130)
x = 20
for name, sub, w, cls in [("start", "1 bit", 60, "box"), ("identifier", "11 or 29 bits", 130, "soft"), ("length", "0 to 8", 80, "box"),
                          ("data", "0 to 8 bytes", 150, "box"), ("check", "CRC", 70, "box"), ("ACK", "others", 60, "soft"), ("end", "", 50, "box")]:
    f.box(x, 30, w, 56, name, sub, cls)
    x += w
f.text(320, 112, "one CAN data frame, simplified and not to scale", "dim")
f.save(f"{S}/frame")
