import contextlib, importlib, io, math, sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from svg import Fig, Plot, chain

two = importlib.import_module("01_two_rates")
fz = importlib.import_module("02_fuse")

rows = [("wheel encoders", ["good", "poor on slips", "none"]),
        ("gyroscope", ["none", "good, small bias", "none"]),
        ("position fix", ["none", "only over time", "good, but rare"])]
for k in range(1, 4):
    f = Fig(640, 250)
    for j, head in enumerate(["speed", "turn rate", "position"]):
        f.text(255 + 140 * j, 30, head, "t-accent")
    for i, (name, cells) in enumerate(rows[:k]):
        y = 50 + 62 * i
        f.text(16, y + 32, name, "", "start")
        for j, c in enumerate(cells):
            f.box(190 + 140 * j, y, 132, 48, c, "", "soft" if c.startswith("good") else "box")
    f.save(f"sensor-fusion/cover-{k}")

f = Plot((0, 0.2), (0, 1), "claimed standard deviation of wheel turn rate, rad/s", "", xticks=4, yticks=4)
f.series([(s / 1000, two.combine(0, s / 1000, 0, 0.02)[2]) for s in range(1, 201)])
f.label(0.06, 0.6, "share given to the wheels", "t-accent")
f.label(0.06, 0.45, "gyro claims 0.02 rad/s", "dim")
f.save("sensor-fusion/share")

log = fz.drive()
setups = [("wheels alone: the slip bends the path", dict(gyro=False, fixes=False)),
          ("wheels and gyro", dict(fixes=False)),
          ("wheels, gyro and a fix every 2 s", dict())]
for k, (words, s) in enumerate(setups, 1):
    path = fz.fuse(log, **s)[2]
    f = Fig(640, 340)

    def p(a):
        return 270 + 70 * a[0], 320 - 70 * a[1]

    f.path([p((0, 0))] + [p(r["pose"]) for r in log], "line dash")
    f.path([p((0, 0))] + [p(q) for q in path], "accent")
    f.circle(*p((0, 0)), 5, "fill-ink")
    f.text(320, 18, words, "t-accent")
    f.text(490, 290, "dashed: truth", "dim", "start")
    f.text(490, 310, "blue: filter", "dim", "start")
    f.save(f"sensor-fusion/paths-{k}")

for k, words in enumerate(["a fix is measured", "it arrives one second later", "used as if new, it pulls the estimate back"], 1):
    f = Fig(640, 190)
    f.line(60, 120, 580, 120, "line")
    f.text(320, 24, words, "t-accent")
    robot = [200, 380, 380][k - 1]
    f.circle(200, 120, 7, "soft")
    f.text(200, 150, "fix: robot was here", "dim")
    f.circle(robot, 120, 10, "box")
    if k >= 2:
        f.text(380, 150 if k else 0, "robot is here now", "dim")
    if k == 3:
        f.arrow(370, 90, 230, 90, "second")
        f.text(300, 76, "wrong correction", "t-second")
    f.text(580, 176, "driving to the right", "dim", "end")
    f.save(f"sensor-fusion/late-{k}")

f = Fig(640, 190)
chain(f, 40, [("map", "may jump"), ("odom", "smooth, drifts"), ("base_link", "the robot")], x0=60, width=520, hot=(2,))
f.text(190, 135, "from the second filter", "dim")
f.text(450, 135, "from the first filter", "dim")
f.save("sensor-fusion/frames")

names = ["x", "y", "z", "roll", "pitch", "yaw", "vx", "vy", "vz", "vroll", "vpitch", "vyaw", "ax", "ay", "az"]
for k, (title, on) in enumerate([("odom0, the wheels", {"vx", "vy", "vyaw"}), ("imu0, the gyro", {"vyaw"}), ("pose0, a position fix, second filter only", {"x", "y"})], 1):
    f = Fig(640, 190)
    f.text(320, 24, title, "t-accent")
    for i, n in enumerate(names):
        x, y = 20 + 122 * (i % 5), 44 + 46 * (i // 5)
        f.box(x, y, 112, 36, n + (": true" if n in on else ""), "", "soft" if n in on else "box")
    f.save(f"sensor-fusion/config-{k}")

f = Fig(640, 250)
f.rect(210, 85, 160, 90, "soft")
f.rect(235, 65, 60, 18, "fill-ink", 3)
f.rect(235, 177, 60, 18, "fill-ink", 3)
f.rect(275, 112, 44, 36, "box", 3)
f.arrow(370, 130, 420, 130, "accent")
f.text(265, 52, "wheel encoders: count turns")
f.text(297, 216, "gyroscope on the body: feels turning")
f.line(297, 200, 297, 150, "line")
f.rect(520, 20, 60, 40, "box", 3)
f.text(550, 76, "camera", "dim")
f.line(530, 60, 340, 95, "line dash")
f.text(505, 100, "position fix, now and then", "dim")
f.text(320, 242, "a robot seen from above, with three sources", "dim")
f.save("sensor-fusion/robot")
