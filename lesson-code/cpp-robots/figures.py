import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, chain

N = "cpp-robots"


def cells(f, y, values, hot=None, x0=170, w=75):
    for i, v in enumerate(values):
        f.rect(x0 + i * w, y, w, 44, "soft" if i == hot else "box", 0)
        f.text(x0 + i * w + w / 2, y + 27, v)
        f.text(x0 + i * w + w / 2, y + 62, f"slot {i}", "dim")


# A fixed array used as a ring: the same readings as 01_fixed.cpp.
readings = [100 - 10 * i for i in range(10)]
for frame, upto in enumerate([1, 4, 5, 10], 1):
    a = [0, 0, 0, 0]
    for i in range(upto):
        a[i % 4] = readings[i]
    f = Fig(640, 150)
    cells(f, 40, a, (upto - 1) % 4, x0=170)
    f.text(320, 24, f"reading number {upto}: {readings[upto - 1]} cm goes into slot {(upto - 1) % 4}")
    f.text(320, 140, "the array never gets longer", "dim")
    f.save(f"{N}/ring-{frame}")

f = Fig(640, 210)
f.text(20, 24, "vector, before: room for 2, full", "dim", "start")
cells_y = 34
for i, v in enumerate(["100", "90"]):
    f.rect(20 + i * 60, cells_y, 60, 36, "box", 0); f.text(50 + i * 60, cells_y + 23, v)
f.arrow(80, 76, 80, 120, "accent"); f.text(100, 102, "ask for more room, copy, give the old back", "dim", "start")
for i, v in enumerate(["100", "90", "80", ""]):
    f.rect(20 + i * 60, 128, 60, 36, "soft" if i == 2 else "box", 0); f.text(50 + i * 60, 151, v)
f.text(20, 194, "vector, after adding a third: a new, larger block", "dim", "start")
f.save(f"{N}/grow")

items = [("period_ms", "20 ms"), ("dt_s", "0.02 s"), ("speed_cm_s", "20 cm/s"), ("step_cm", "0.4 cm")]
for i, words in enumerate(["the setting, in milliseconds", "divide by 1000.0 to get seconds", "bring in the speed, per second", "seconds cancel and centimetres are left"], 1):
    f = Fig(640, 130)
    chain(f, 16, items[:i] + [("?", "")] * (4 - i), (i - 1,))
    f.text(320, 108, words, "dim")
    f.save(f"{N}/units-{i}")

# A 16-bit counter passing its top value.
for i, (value, words) in enumerate([(65530, "start_ms keeps a copy: 65530"), (65535, "the largest value 16 bits can hold"), (0, "one more tick and it starts again at 0"), (4, "ten ticks after the start it reads 4")], 1):
    f = Fig(640, 150)
    f.line(40, 70, 600, 70, "line")
    for v, x in [(0, 40), (65535, 600)]:
        f.line(x, 62, x, 78, "line"); f.text(x, 100, str(v), "dim")
    x = 40 + value / 65535 * 560
    f.circle(x, 70, 8, "fill-accent")
    f.text(min(max(x, 90), 550), 40, f"clock_ms = {value}", "t-accent")
    f.text(320, 136, words)
    f.save(f"{N}/wrap-{i}")


def starts(deadline, work, slow=None, n=8):
    now, nxt, out = 0, 0, []
    for k in range(n):
        if deadline:
            now = max(now, nxt)
        out.append(now)
        now += slow if slow and k == 2 else work
        if deadline:
            nxt += 20
        else:
            now += 20
    return out


def timeline(f, y, label, times, cls):
    f.text(20, y - 8, label, "dim", "start")
    f.line(20, y + 20, 620, y + 20, "axis")
    for k, t in enumerate(times):
        x = 40 + t * 2.6
        f.line(x, y, x, y + 20, cls)
        if k % 2 == 0:
            f.text(x, y + 36, str(t), "dim")


for i, (n, words) in enumerate([(2, "trip 2 starts late by the length of trip 1's work"), (4, "each trip adds another 5 ms"), (8, "after 7 gaps: 175 ms instead of 140")], 1):
    f = Fig(640, 190)
    timeline(f, 30, "wanted (ms)", [20 * k for k in range(n)], "line")
    timeline(f, 100, "sleep for 20 ms after 5 ms of work", starts(False, 5, n=n), "accent")
    f.text(320, 180, words)
    f.save(f"{N}/drift-{i}")

f = Fig(640, 190)
timeline(f, 30, "wanted (ms)", [20 * k for k in range(8)], "line")
s = starts(True, 5, slow=65)
assert s == [0, 20, 40, 105, 110, 115, 120, 140]
f.text(20, 92, "sleep until the deadline; trip 3 takes 65 ms", "dim", "start")
f.line(20, 120, 620, 120, "axis")
for t in s:
    f.line(40 + t * 2.6, 100, 40 + t * 2.6, 120, "accent")
for t in (0, 40, 105, 140):
    f.text(40 + t * 2.6, 138, str(t), "dim")
f.text(320, 176, "three trips bunch together, 5 ms apart, to catch up")
f.save(f"{N}/burst")

f = Fig(640, 180)
for x, head, items, cls in [(20, "before the loop", ["make arrays", "open devices", "set constants"], "box"), (330, "inside the loop", ["read", "decide", "command, then wait"], "soft")]:
    f.rect(x, 14, 290, 150, cls); f.text(x + 145, 42, head, "t-accent")
    for k, item in enumerate(items):
        f.text(x + 145, 76 + k * 30, item)
f.save(f"{N}/setup")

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

# Where a robot at 20 cm/s is at each look: the trips of 20 ms move it 0.4 cm, one of 65 ms moves it 1.3 cm.
f = Fig(640, 200)
looks = [0]
for ms in [20, 20, 20, 65, 20]:
    looks.append(looks[-1] + 20 * ms / 1000)
X = lambda cm: 100 + cm * 160
robot(f, X(looks[-1]) + 35, 96)
f.line(20, 96, 620, 96, "axis")
for i, cm in enumerate(looks):
    f.line(X(cm), 108, X(cm), 130, "accent")
for a, b in zip(looks, looks[1:]):
    f.text((X(a) + X(b)) / 2, 150, f"{b - a:.1f} cm", "t-accent" if b - a > 0.5 else "dim")
f.line(X(0), 120, X(looks[-1]), 120)
f.text(320, 184, "distance moved between looks (ruler much enlarged)", "dim")
f.save("cpp-robots/beat")
