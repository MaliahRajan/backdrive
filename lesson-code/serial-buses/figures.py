import math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot

S = "serial-buses"


def wave(f, x0, y_hi, y_lo, bits, w, cls="accent"):
    pts = []
    for i, b in enumerate(bits):
        y = y_hi if b else y_lo
        pts += [(x0 + i * w, y), (x0 + (i + 1) * w, y)]
    f.path(pts, cls)


# UART frame for "A", stepped through
bits = [0, 1, 0, 0, 0, 0, 0, 1, 0, 1]
names = ["start", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "stop"]
for step, shown in enumerate([0, 1, 9, 10], 1):
    f = Fig(640, 170)
    for i in range(10):
        x = 80 + i * 50
        if i < max(shown, 0):
            f.rect(x + 2, 108, 46, 26, "soft" if i in (0, 9) else "box", 4)
            f.text(x + 25, 126, bits[i])
            f.text(x + 25, 152, names[i], "dim")
    if shown:
        f.line(80, 40, 80, 88, "accent")
    if shown:
        wave(f, 80, 40, 88, bits[:shown], 50)
    f.path([(30, 40), (80, 40)], "accent")
    if shown == 0:
        f.path([(80, 40), (600, 40)], "accent")
    f.text(20, 34, "3.3 V", "dim", "start")
    f.text(20, 92, "0 V", "dim", "start")
    f.save(f"{S}/frame-{step}")

# wiring
f = Fig(640, 190)
f.box(30, 30, 170, 130, "computer", "", "box")
f.box(440, 30, 170, 130, "sensor board", "", "box")
for y, a, b in [(50, "TX", "RX"), (100, "RX", "TX"), (145, "GND", "GND")]:
    f.text(188, y + 4, a, "", "end")
    f.text(452, y + 4, b, "", "start")
f.arrow(200, 50, 440, 100, "accent")
f.arrow(440, 50, 200, 100, "second")
f.line(200, 145, 440, 145)
f.text(320, 36, "each TX goes to the other’s RX", "dim")
f.text(320, 165, "shared ground", "dim")
f.save(f"{S}/wiring")

# I2C bus with pull-ups
f = Fig(640, 260)
f.line(70, 30, 600, 30)
f.text(36, 34, "3.3 V", "dim")
for x, y in [(250, 100), (285, 140)]:
    f.line(x, 30, x, 45)
    f.rect(x - 9, 45, 18, 36, "box", 3)
    f.line(x, 81, x, y)
    f.circle(x, y, 4, "fill-ink")
f.line(70, 100, 600, 100, "accent")
f.line(70, 140, 600, 140, "second")
f.text(40, 104, "SDA")
f.text(40, 144, "SCL")
for x, name, sub in [(100, "controller", "starts"), (290, "IMU", "address 0x6A"), (470, "audio chip", "address 0x18")]:
    f.box(x, 190, 120, 50, name, sub)
    f.line(x + 40, 100, x + 40, 190, "line")
    f.line(x + 80, 140, x + 80, 190, "line")
    f.circle(x + 40, 100, 3, "fill-ink")
    f.circle(x + 80, 140, 3, "fill-ink")
f.text(310, 66, "pull-up resistors", "dim", "start")
f.save(f"{S}/i2c-bus")

# one I2C write, stepped
parts = [("start", "SDA falls"), ("address", "7 bits"), ("W", "write"), ("ACK", "“here”"),
         ("data", "8 bits"), ("ACK", "“got it”"), ("stop", "SDA rises")]
for step, upto in enumerate([1, 3, 4, 7], 1):
    f = Fig(640, 130)
    for i, (t, sub) in enumerate(parts[:upto]):
        x = 12 + i * 88
        chip = t == "ACK"
        f.box(x, 40, 84, 56, t, sub, "soft" if chip else "box")
    f.text(320, 22, "shaded: the chip pulls SDA low. plain: the controller drives", "dim")
    f.save(f"{S}/write-{step}")

# rise curves
p = Plot((0, 1200), (0, 4), "time after letting go (ns)", "volts", xticks=6, yticks=4)
p.hline(0.7 * 3.3)
for r, cls, label, at in [(1000, "accent", "1 kΩ", 190), (4700, "second", "4.7 kΩ", 760)]:
    pts = [(t, 3.3 * (1 - math.exp(-t / (r * 200e-12 * 1e9)))) for t in range(0, 1201, 10)]
    p.series(pts, cls)
    p.label(at, 3.5 if r == 1000 else 1.55, label, "t-accent" if cls == "accent" else "t-second")
p.label(520, 2.45, "70% of 3.3 V", "dim")
p.save(f"{S}/rise")

# SPI wiring
f = Fig(640, 310)
f.box(20, 30, 130, 260, "controller", "")
lines = [(60, "SCK", "accent"), (100, "COPI", "line"), (140, "CIPO", "second")]
for y, name, cls in lines:
    f.line(150, y, 540, y, cls)
    f.text(158, y - 6, name, "", "start")
for x, chip in [(230, "chip A"), (430, "chip B")]:
    f.box(x, 180, 140, 50, chip, "")
    for dx, (y, name, cls) in zip((30, 70, 110), lines):
        f.line(x + dx, y, x + dx, 180, cls)
        f.circle(x + dx, y, 3, "fill-ink")
f.path([(150, 250), (300, 250), (300, 230)], "line dash")
f.path([(150, 280), (500, 280), (500, 230)], "line dash")
f.text(158, 244, "CS A", "", "start")
f.text(158, 274, "CS B", "", "start")
f.save(f"{S}/spi-bus")

# SPI swap, stepped: real register values
a, b = 0xB4, 0x2D
states = {0: (a, b)}
for k in range(1, 9):
    ia, ib = a >> 7, b >> 7
    a, b = ((a << 1) & 0xFF) | ib, ((b << 1) & 0xFF) | ia
    states[k] = (a, b)
for step, k in enumerate([0, 1, 4, 8], 1):
    f = Fig(640, 170)
    for row, (name, val) in enumerate(zip(["controller", "chip"], states[k])):
        y = 30 + row * 80
        f.text(96, y + 25, name, "", "end")
        for i, c in enumerate(format(val, "08b")):
            old = (i < 8 - k)
            f.rect(110 + i * 46, y, 42, 40, "box" if old else "soft", 4)
            f.text(131 + i * 46, y + 25, c)
    f.text(320, 165, f"clocks so far: {k}. shaded bits came from the other side", "dim")
    f.save(f"{S}/shift-{step}")
