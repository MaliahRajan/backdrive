import contextlib, io, math, runpy, sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
from svg import Fig, Plot


def program(name):
    with contextlib.redirect_stdout(io.StringIO()):
        return runpy.run_path(str(HERE / name))


def sensor(f, y):
    f.rect(40, y - 30, 40, 60, "box")
    f.text(60, y + 50, "sensor", "dim")


def wall(f, x, y1, y2):
    f.line(x, y1, x, y2)
    f.text(x, y2 + 20, "wall", "dim")


for i, (words, front, back, t) in enumerate([
    ("The sensor sends a short burst of sound and starts its clock.", 130, None, "0 µs"),
    ("The sound reaches a wall 1 m away.", 540, None, "about 2915 µs"),
    ("The echo travels back.", 540, 320, "still counting"),
    ("The echo arrives and the clock stops.", 540, 90, "about 5830 µs")], 1):
    f = Fig(640, 210)
    sensor(f, 90); wall(f, 560, 30, 150)
    if back is None:
        for k in range(3):
            x = front - k * 14
            f.path([(x - 8, 62), (x, 76), (x + 2, 90), (x, 104), (x - 8, 118)], "accent")
    else:
        for k in range(3):
            x = back + k * 14
            f.path([(x + 8, 62), (x, 76), (x - 2, 90), (x, 104), (x + 8, 118)], "second")
    f.text(320, 30, f"clock: {t}")
    f.text(320, 196, words, "dim")
    f.save(f"range-sensors/echo-{i}")

f = Fig(640, 190)
for y, name in [(60, "trigger"), (130, "echo")]:
    f.text(20, y - 8, name, "", "start")
f.path([(100, 60), (120, 60), (120, 30), (140, 30), (140, 60), (600, 60)], "line")
f.path([(100, 130), (200, 130), (200, 100), (480, 100), (480, 130), (600, 130)], "accent")
f.line(200, 150, 480, 150, "line dash")
f.text(340, 172, "length of this pulse = time there and back", "dim")
f.text(152, 34, "a short “go” pulse from the computer", "dim", "start")
f.save("range-sensors/pulses")

for i, words in enumerate(["The beam is a cone. The nearest thing inside it answers: the box.",
                           "A smooth wall turned away sends the echo elsewhere: nothing returns.",
                           "Too close: the echo is back before the sensor is ready to listen."], 1):
    f = Fig(640, 250)
    sensor(f, 110)
    if i == 1:
        f.path([(80, 110), (480, 3), (480, 217), (80, 110)], "axis")
        wall(f, 500, 30, 180)
        f.rect(270, 66, 36, 36, "soft")
        f.text(288, 52, "box", "dim")
        f.arrow(80, 106, 266, 88, "accent"); f.arrow(266, 96, 84, 116, "second")
    elif i == 2:
        f.line(430, 190, 530, 20)
        f.text(490, 205, "wall", "dim")
        f.arrow(80, 110, 478, 110, "accent"); f.arrow(478, 110, 252, 24, "second")
        f.text(250, 16, "echo leaves", "dim", "end")
    else:
        wall(f, 104, 50, 170)
    f.text(320, 238, words, "dim")
    f.save(f"range-sensors/lies-{i}")

sound = program("01_echo.py")
f = Plot((-10, 40), (92, 106), "real air temperature, °C", "reported cm for a 100 cm wall", xticks=5, yticks=7)
f.series([(t, 100 * sound["speed_of_sound"](20) / sound["speed_of_sound"](t)) for t in range(-10, 41)])
f.hline(100)
f.label(-8, 98.6, "the program assumes 20 °C", "dim")
f.save("range-sensors/temperature")

scan = program("03_scan.py")
angle = lambda i: scan["angle_min"] + i * scan["angle_increment"]
for step, count in enumerate([1, 4, 7], 1):
    f = Fig(640, 290)
    cx, cy, k = 320, 250, 100
    f.rect(cx - 14, cy - 8, 28, 26, "box")
    f.arrow(cx + 190, cy, cx + 190, cy - 60, "line"); f.text(cx + 190, cy - 68, "x, ahead", "dim")
    f.arrow(cx + 190, cy, cx + 130, cy, "line"); f.text(cx + 160, cy + 18, "y, left", "dim")
    for i, r in enumerate(scan["ranges"][:count]):
        a = angle(i)
        ok = math.isfinite(r)
        d = r if ok else 2.2
        px, py = cx - d * math.sin(a) * k, cy - d * math.cos(a) * k
        f.line(cx, cy, px, py, "axis" if ok else "line dash")
        if ok:
            f.circle(px, py, 6, "fill-accent")
    f.text(20, 24, f"beams measured: {count} of 7", "", "start")
    f.text(20, 44, "dashed: no echo", "dim", "start")
    f.save(f"range-sensors/scan-{step}")

f = Fig(640, 190)
for x, name, note, cls in [(20, "-inf", "too close", "soft"), (176, "a number", "a distance", "box"), (332, "+inf", "nothing in range", "soft"), (488, "nan", "faulty reading", "box")]:
    f.box(x, 60, 132, 70, name, note, cls)
f.text(320, 30, "Four things a range reading can say (ROS convention REP 117)")
f.text(320, 170, "Only the number may be used as a distance, and only inside the sensor's limits.", "dim")
f.save("range-sensors/special")
