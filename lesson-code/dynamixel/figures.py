import sys
from importlib import import_module
from pathlib import Path
sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1] / "_lib")]
from svg import Fig, Plot
import math

dxl, units, move = import_module("01_packet"), import_module("03_units"), import_module("04_first_move")

# 1: the chain
f = Fig(640, 230)
f.box(12, 60, 110, 56, "computer", "your script")
f.box(170, 60, 110, 56, "adapter", "USB to TTL")
f.box(340, 60, 110, 56, "servo", "ID 1", "soft")
f.box(510, 60, 110, 56, "servo", "ID 2", "soft")
f.arrow(122, 88, 170, 88); f.line(280, 88, 340, 88, "accent"); f.line(450, 88, 510, 88, "accent")
f.text(310, 76, "data", "dim"); f.text(480, 76, "data", "dim")
f.box(170, 160, 110, 44, "power supply", "")
f.path([(280, 182), (395, 182), (395, 116)], "second"); f.path([(395, 182), (565, 182), (565, 116)], "second")
f.text(480, 200, "power runs down the same cable", "dim")
f.save("dynamixel/chain")

# 2: packet anatomy, from real bytes
data = dxl.packet(1, dxl.WRITE, dxl.le(116, 2) + dxl.le(1024, 4))
f = Fig(660, 170)
w = 40
for i, b in enumerate(data):
    x = 10 + i * w
    f.rect(x, 50, w - 3, 40, "soft" if 7 <= i < len(data) - 2 else "box", 4)
    f.text(x + (w - 3) / 2, 75, f"{b:02X}")
for a, b, name in [(0, 4, "header"), (4, 5, "ID"), (5, 7, "length"), (7, 8, "write"), (8, 10, "address"), (10, 14, "value"), (14, 16, "CRC")]:
    x1, x2 = 10 + a * w, 10 + b * w - 3
    f.line(x1, 100, x2, 100, "line"); f.text((x1 + x2) / 2, 120, name, "dim")
x1, x2 = 10 + 7 * w, 10 + len(data) * w - 3
f.line(x1, 36, x2, 36, "accent"); f.text((x1 + x2) / 2, 24, f"length counts these {int.from_bytes(data[5:7], 'little')} bytes", "t-accent")
f.save("dynamixel/packet")

# 3: low byte first
value = 3072
low, high, _, _ = dxl.le(value, 4)
f = Fig(640, 210)
f.text(320, 30, f"{value} = {high} × 256 + {low}")
f.text(320, 54, f"as four bytes, written the usual way: {value:08X}", "dim")
for i, b in enumerate(dxl.le(value, 4)):
    x = 150 + i * 90
    f.box(x, 90, 70, 50, f"{b:02X}", "", "soft" if b else "box")
    f.text(x + 35, 164, f"× {256 ** i:,}", "dim")
f.arrow(150, 186, 490, 186, "line"); f.text(500, 190, "sent in this order", "dim", "start")
f.save("dynamixel/little-endian")

# 4: the control table
f = Fig(640, 330)
f.text(160, 24, "EEPROM: kept when power is off"); f.text(480, 24, "RAM: reset at power-on")
left = [(7, "ID"), (8, "Baud Rate"), (11, "Operating Mode"), (48, "Max Position Limit"), (52, "Min Position Limit")]
right = [(64, "Torque Enable"), (70, "Hardware Error Status"), (100, "Goal PWM"), (112, "Profile Velocity"), (116, "Goal Position"), (132, "Present Position")]
for x, rows, cls in [(20, left, "box"), (340, right, "soft")]:
    for i, (addr, name) in enumerate(rows):
        y = 40 + i * 46
        f.rect(x, y, 280, 38, cls, 5)
        f.text(x + 14, y + 24, addr, "dim", "start"); f.text(x + 70, y + 24, name, "", "start")
f.text(160, 296, "write only with torque off", "dim")
f.save("dynamixel/table")

# 5: ticks round one turn
f = Fig(640, 300)
cx, cy, r = 320, 150, 100
f.circle(cx, cy, r)
for deg in (0, 90, 180, 270):
    a = math.radians(deg)                       # counter-clockwise, seen from the front
    x, y = cx + r * math.cos(a), cy - r * math.sin(a)
    f.circle(x, y, 5, "fill-accent")
    f.text(cx + (r + 16) * math.cos(a), cy - (r + 22) * math.sin(a) + 4, f"{units.ticks(deg)} = {deg}°", "", {0: "start", 180: "end"}.get(deg, "middle"))
f.path([(cx + 60 * math.cos(math.radians(d)), cy - 60 * math.sin(math.radians(d))) for d in range(10, 71, 5)], "accent")
f.arrow(cx + 60 * math.cos(math.radians(70)), cy - 60 * math.sin(math.radians(70)), cx + 60 * math.cos(math.radians(80)), cy - 60 * math.sin(math.radians(80)), "accent")
f.text(cx, cy + 5, "ticks increase", "dim")
f.save("dynamixel/ticks")

# 6: bus time
p = Plot((0, 12), (0, 80), "number of servos read one at a time", "time for all of them (ms)", xticks=6, yticks=4)
for baud, cls in [(57_600, "accent"), (1_000_000, "second")]:
    one = units.transaction_ms(baud, 14, 15)
    p.series([(n, n * one) for n in range(13)], cls)
p.label(5.2, 46, "57,600 bps"); p.label(8.5, 12, "1,000,000 bps", "t-second")
p.save("dynamixel/bus-time")

# 7: the move, with and without a speed limit
def run(speed):
    s = move.PretendServo(1000)
    move.write(s, move.PROFILE_VEL, speed, 4); move.write(s, move.TORQUE, 1, 1)
    move.write(s, move.GOAL, 2000, 4)
    pts = [(0.0, 1000)]
    for i in range(1, 201):
        s.step(0.01); pts.append((i * 0.01, s.position))
    return pts

p = Plot((0, 2), (800, 2200), "time (s)", "position (ticks)", xticks=4, yticks=4)
p.hline(2000)
p.series(run(0), "second")
p.series(run(units.velocity_units(45)), "accent")
p.label(0.2, 2070, "profile velocity 0: as fast as it can", "t-second"); p.label(0.9, 1250, "45 degrees per second")
p.save("dynamixel/profile")
