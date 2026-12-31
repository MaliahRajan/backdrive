import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot, chain

HERE = Path(__file__).parent
rows = [[float(v) for v in line.split(",")] for line in (HERE / "drive.csv").read_text().split()[1:]]
reading = [(t, r) for t, r, _ in rows]
speed = [(t, s) for t, _, s in rows]

# Walk 1: from readings in memory to a file.
cells = [("t_s", "reading_cm", "speed_cm_s"), ("0.0", "100.0", "20"), ("0.1", "98.0", "20"), ("0.2", "96.0", "20")]
for n in range(1, 4):
    f = Fig(640, 210)
    for r, row in enumerate(cells[: [1, 2, 4][n - 1]]):
        for c, v in enumerate(row):
            f.box(80 + c * 165, 20 + r * 42, 150, 34, v, "", "soft" if r == [0, 1, 3][n - 1] else "box")
    f.text(320, 202, ["the header names the columns", "one row for one moment", "one more row each time round the loop"][n - 1], "dim")
    f.save(f"plotting-logs/rows-{n}")


def axes():
    return Plot((0, 4), (0, 100), "time (s)", "", xticks=4, yticks=4)


# Walk 2: building a plot.
for n in range(1, 5):
    p = Plot((0, 4), (0, 100), "time (s)" if n >= 2 else "", "reading (cm)" if n >= 2 else "", xticks=4, yticks=4)
    if n >= 3:
        p.series(reading)
    if n >= 4:
        p.series(speed, "second")
        p.text(600, 40, "reading (cm), blue", "t-accent", "end")
        p.text(600, 58, "command (cm/s), orange", "t-second", "end")
    p.save(f"plotting-logs/build-{n}")

# Figure: the same data with every fifth sample only.
p = axes()
p.series(reading[::5])
for t, r in reading[::5]:
    p.circle(p.X(t), p.Y(r), 4, "fill-accent")
p.text(600, 40, "one sample in five", "dim", "end")
p.save("plotting-logs/thinned")
p = axes()
p.series(reading)
for t, r in reading:
    p.circle(p.X(t), p.Y(r), 2.5, "fill-accent")
p.text(600, 40, "every sample", "dim", "end")
p.save("plotting-logs/full")

# Walk 3: three shapes of fault.
times = [i / 10 for i in range(41)]
healthy = [(t, max(30, 100 - 20 * t)) for t in times]
dropout = reading
stuck = [(t, 100 - 20 * min(t, 1.7)) for t in times]
noisy = [(t, max(0, 100 - 20 * t + (6 if i % 3 == 0 else -5 if i % 3 == 1 else 0))) for i, t in enumerate(times)]
for n, (data, name) in enumerate([(healthy, "healthy"), (dropout, "spikes to zero"), (stuck, "a flat line"), (noisy, "a fuzzy line")], 1):
    p = axes()
    p.series(data)
    p.text(600, 40, name, "dim", "end")
    p.save(f"plotting-logs/shapes-{n}")

# Walk 4: levels.
levels = [("DEBUG", "every reading"), ("INFO", "started, stopped"), ("WARNING", "no echo"), ("ERROR", "motor no reply")]
for n, threshold in enumerate([0, 1, 2], 1):
    f = Fig(640, 190)
    for i, (name, note) in enumerate(levels):
        shown = i >= threshold
        f.box(12 + i * 157, 40, 143, 56, name, note, "soft" if shown else "box")
        f.text(83 + i * 157, 122, "shown" if shown else "hidden", "t-accent" if shown else "dim")
    f.text(320, 176, f"threshold: {levels[threshold][0]}", "dim")
    f.save(f"plotting-logs/levels-{n}")

f = Fig(640, 130)
chain(f, 30, [("program", "runs"), ("CSV file", "numbers"), ("plot", "shapes"), ("you", "decide")], (1,))
f.text(320, 116, "the robot can be switched off before you look", "dim")
f.save("plotting-logs/path")

def robot(f, x, y):
    """A two-wheeled robot seen from the side. x is its front and y the ground."""
    f.rect(x - 70, y - 52, 70, 38, "soft"); f.circle(x - 54, y - 11, 11); f.circle(x - 16, y - 11, 11)
    f.circle(x - 7, y - 40, 5, "fill-accent")


def facing(f, gap, y, wall=560, note=""):
    """The robot `gap` cm short of a wall, drawn at 4 units to the cm."""
    x = wall - gap * 4
    robot(f, x, y)
    f.line(wall, y - 78, wall, y, "line"); f.text(wall + 30, y - 30, "wall", "dim")
    f.line(20, y, 620, y, "axis")
    if gap:
        f.line(x, y - 40, wall, y - 40, "line dash"); f.text((x + wall) / 2, y - 48, f"{gap:g} cm", "t-accent")
    if note:
        f.text(320, y + 24, note, "dim")

for n, (t, gap, read) in enumerate([("1.1", 78, "78.0"), ("1.2", 76, "0"), ("1.3", 74, "74.0")], 1):
    f = Fig(640, 180)
    facing(f, gap, 100)
    for i, (head, value) in enumerate([("t_s", t), ("reading_cm", read), ("speed_cm_s", "20")]):
        x = 125 + i * 130
        f.text(x + 65, 128, head, "dim"); f.rect(x, 136, 130, 32, "soft" if value == "0" else "box", 0); f.text(x + 65, 157, value)
    f.save(f"plotting-logs/record-{n}")
