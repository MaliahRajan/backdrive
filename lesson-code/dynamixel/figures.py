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
f.box(170, 60, 110, 56, "adapter", "USB to data wire")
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
    a = math.radians(deg - 90)                  # tick 0 is at the bottom; counter-clockwise, seen from the front
    x, y = cx + r * math.cos(a), cy - r * math.sin(a)
    f.circle(x, y, 5, "fill-accent")
    f.text(cx + (r + 16) * math.cos(a), cy - (r + 22) * math.sin(a) + 4, f"{units.ticks(deg)} = {deg}°", "", {90: "start", 270: "end"}.get(deg, "middle"))


def arc(d):
    a = math.radians(d - 90)
    return cx + 60 * math.cos(a), cy - 60 * math.sin(a)


f.path([arc(d) for d in range(10, 71, 5)], "accent")
f.arrow(*arc(70), *arc(80), "accent")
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


# Walk 1: who hears, who answers
for i in range(4):
    f = Fig(640, 250)
    ids = [1, 1] if i == 3 else [1, 2]
    f.box(12, 70, 110, 56, "computer", "your script")
    f.box(158, 70, 134, 56, "adapter", "USB to data wire")
    hot = {1: [], 2: [1], 3: [0, 1]}.get(i, [])
    for k, x in enumerate((340, 510)):
        f.box(x, 70, 110, 56, "servo", f"ID {ids[k]}", "soft" if k in hot else "box")
    cls = "second" if i == 3 else "accent"
    f.arrow(122, 98, 158, 98); f.line(292, 98, 340, 98, cls); f.line(450, 98, 510, 98, cls)
    if i == 0:
        f.arrow(190, 40, 600, 40, "accent"); f.text(395, 28, "“ID 2, where are you?” reaches both", "t-accent")
    elif i in (1, 2):
        if i == 2:
            f.arrow(565, 40, 190, 40, "accent")
        f.text(395, 28, "ID 1 sees another number and stays silent" if i == 1 else "only ID 2 answers", "t-accent")
    else:
        f.arrow(565, 40, 190, 40, "second"); f.arrow(395, 56, 190, 56, "second")
        f.text(395, 28, "both answer at once: bytes collide", "t-second")
    f.box(170, 176, 110, 44, "power supply", "")
    f.path([(280, 198), (395, 198), (395, 126)], "line"); f.path([(395, 198), (565, 198), (565, 126)], "line")
    f.text(480, 218, "power, 5 V recommended", "dim")
    f.save(f"dynamixel/talk-{i + 1}")

# Walk 2: the lock on the settings, with the replies the pretend servo gives
servo = move.PretendServo()
status = move.st


def send(addr, value):
    request = dxl.packet(1, dxl.WRITE, dxl.le(addr, 2) + dxl.le(value, 1))
    return status.parse(servo.handle(request))[1]


for i, (addr, value) in enumerate([(11, 1), (64, 1), (11, 3), (64, 0), (11, 3)]):
    error = send(addr, value)
    torque, mode = servo.table[move.TORQUE], servo.table[move.MODE]
    f = Fig(640, 240)
    f.text(320, 30, f"write {value} to address {addr}")
    f.arrow(320, 40, 160 if addr == 11 else 480, 76, "accent")
    f.box(40, 80, 240, 66, f"11 Operating Mode: {mode}", "EEPROM, locked" if torque else "EEPROM, open", "box" if torque else "soft")
    f.box(360, 80, 240, 66, f"64 Torque Enable: {torque}", "RAM", "soft" if torque else "box")
    f.text(320, 190, f"reply: error {error}" + (", access" if error == 7 else ", done"), "t-second" if error else "t-accent")
    f.text(320, 222, "torque on locks the settings" if torque else "torque off: settings can be changed", "dim")
    f.save(f"dynamixel/lock-{i + 1}")

# Walk 3: the careful first move, from the rehearsal's own trace
start, goal, trace = move.first_move(move.PretendServo(position=1000))
speed = units.velocity_units(45)
mid = trace[len(trace) // 2 - 1]
X = lambda ticks: 60 + (ticks - 900) * 1.04
states = [("torque off", start, None, f"profile velocity {speed}, goal PWM 300"),
          ("torque on", start, start, f"read {start}, write it back as the goal"),
          ("torque on", mid[1], goal, f"goal {goal}; after {mid[0]:.1f} s at {mid[1]}"),
          ("torque on", trace[-1][1], goal, f"arrived after {trace[-1][0]:.1f} s"),
          ("torque off", trace[-1][1], goal, "the finally block ran")]
for i, (torque, here, want, note) in enumerate(states):
    f = Fig(640, 200)
    f.text(60, 30, torque, "t-accent" if torque == "torque on" else "", "start")
    f.line(60, 110, 580, 110, "line")
    for t in range(900, 1401, 100):
        f.line(X(t), 110, X(t), 116, "line"); f.text(X(t), 134, t, "dim")
    f.text(596, 134, "ticks", "dim", "start")
    if want is not None:
        f.line(X(want), 72, X(want), 110, "second")
        f.text(X(want), 62, f"goal {want}", "t-second")
    f.circle(X(here), 110, 9, "fill-accent")
    f.text(X(here), 92 if want is None or abs(want - here) > 90 else 44, f"at {here}", "t-accent")
    f.text(320, 176, note)
    f.save(f"dynamixel/first-{i + 1}")
