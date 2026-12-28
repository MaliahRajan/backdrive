import contextlib, io, math, runpy, sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "_lib"))
from svg import Fig, Plot
import random


def board(f, cx, cy, angle, length=150):
    a = math.radians(angle)
    dx, dy = math.cos(a) * length / 2, -math.sin(a) * length / 2
    f.line(cx - dx, cy - dy, cx + dx, cy + dy, "line")
    f.circle(cx, cy, 6, "fill-ink")
    return a


def reading(f, cx, cy, angle, scale=9):
    """The accelerometer's arrow (straight up, 9.81 long) and its two parts along the board's axes."""
    a = math.radians(angle)
    ax, az = 9.81 * math.sin(a), 9.81 * math.cos(a)
    ex, ez = (math.cos(a), -math.sin(a)), (-math.sin(a), -math.cos(a))
    if abs(ax) > 0.01:
        f.arrow(cx, cy, cx + ex[0] * ax * scale, cy + ex[1] * ax * scale, "second")
    if abs(az) > 0.01:
        f.arrow(cx, cy, cx + ez[0] * az * scale, cy + ez[1] * az * scale, "second")
    f.arrow(cx, cy, cx, cy - 9.81 * scale, "accent")
    return ax, az


for i, (angle, words) in enumerate([(0, "Flat: all of it is on the upward axis."), (30, "Tilted 30°: it is shared between the two axes."),
                                     (90, "Standing on end: all of it is on the forward axis."), (None, "Falling freely: nothing holds it, so it reads zero.")], 1):
    f = Fig(640, 260)
    if angle is None:
        board(f, 250, 150, 20)
        f.arrow(250, 165, 250, 225, "line dash")
        f.text(262, 215, "falling", "dim", "start")
        ax = az = 0.0
    else:
        board(f, 250, 150, angle)
        ax, az = reading(f, 250, 150, angle)
    f.text(440, 100, f"forward (ax): {ax:.2f}", "t-second", "start")
    f.text(440, 122, f"upward (az): {az:.2f}", "t-second", "start")
    f.text(440, 144, "m/s²", "dim", "start")
    f.text(320, 250, words)
    f.save(f"imu/tilt-{i}")

f = Fig(640, 280)
board(f, 260, 170, 25, 220)
reading(f, 260, 170, 25, 11)
f.text(272, 56, "push holding it up, 9.81", "t-accent", "start")
f.text(382, 112, "az", "t-second", "start")
f.text(200, 70, "az axis part", "dim", "end")
f.items.pop(); f.items.pop()
f.text(198, 72, "az", "t-second", "end")
f.text(322, 158, "ax", "t-second", "start")
f.text(260, 262, "nose up by 25°: tilt = atan2(ax, az)")
f.save("imu/axes")

for i, (a, words) in enumerate([(0.0, "Standing still: only the push that holds it up."),
                                (4.0, "Speeding up at 4 m/s²: a forward push is added."),
                                (4.0, "The sensor feels only the sum, and calls it “up”.")], 1):
    f = Fig(640, 260)
    cx, cy, k = 240, 200, 14
    f.rect(cx - 60, cy, 120, 26, "soft"); f.circle(cx - 36, cy + 34, 9); f.circle(cx + 36, cy + 34, 9)
    f.arrow(cx, cy, cx, cy - 9.81 * k, "accent" if i == 1 else "line dash")
    if a:
        f.arrow(cx, cy - 9.81 * k, cx + a * k, cy - 9.81 * k, "line dash")
    if i == 3:
        f.arrow(cx, cy, cx + a * k, cy - 9.81 * k, "accent")
        f.text(360, 140, f"apparent tilt {math.degrees(math.atan2(a, 9.81)):.1f}°", "t-accent", "start")
    f.text(cx - 14, 130, "9.81", "dim", "end")
    if a:
        f.text(cx + a * k / 2, cy - 9.81 * k - 10, "4.0", "dim")
    f.text(320, 254, words)
    f.save(f"imu/moving-{i}")

f = Plot((0, 4), (0, 25), "forward acceleration, m/s²", "false tilt, degrees", xticks=4, yticks=5)
f.series([(a / 10, math.degrees(math.atan2(a / 10, 9.81))) for a in range(41)])
f.save("imu/false-tilt")

random.seed(3)
still = [0.5 + random.gauss(0, 0.3) for _ in range(500)]
bias = sum(still) / len(still)
raw, cor, a, b = [(0, 0)], [(0, 0)], 0.0, 0.0
for step in range(1, 6001):
    r = 0.5 + random.gauss(0, 0.3)
    a += r * 0.01
    b += (r - bias) * 0.01
    if step % 20 == 0:
        raw.append((step / 100, a)); cor.append((step / 100, b))
for i, end in enumerate([1, 10, 60], 1):
    f = Plot((0, end), (0, {1: 1, 10: 6, 60: 35}[end]), "seconds", "degrees", xticks=5, yticks=5)
    if end == 1:
        random.seed(3); [random.gauss(0, 0.3) for _ in range(500)]
        x, pts = 0.0, [(0, 0)]
        for step in range(1, 101):
            x += (0.5 + random.gauss(0, 0.3)) * 0.01
            pts.append((step / 100, x))
        f.series(pts)
    else:
        f.series([p for p in raw if p[0] <= end])
    f.label(end * 0.35, {1: 0.85, 10: 5.1, 60: 30}[end], f"after {end} s: about {0.5 * end:g}° out", "t-accent")
    f.save(f"imu/adding-{i}")

f = Plot((0, 60), (-5, 35), "seconds", "degrees", xticks=6, yticks=8)
f.series(raw); f.series(cor, "second")
f.label(24, 22, "raw gyro added up", "t-accent")
f.label(36, 4, "bias taken off first", "t-second")
f.save("imu/drift")

f = Fig(640, 190)
for x, title, good, bad in [(20, "accelerometer", "right on average when still", "fooled by speeding up and shaking"),
                            (330, "gyroscope", "ignores speeding up", "errors pile up with time")]:
    f.rect(x, 20, 290, 150, "box")
    f.text(x + 145, 52, title)
    f.text(x + 145, 92, "good", "dim"); f.text(x + 145, 110, good, "t-accent")
    f.text(x + 145, 136, "bad", "dim"); f.text(x + 145, 154, bad, "t-second")
f.save("imu/pair")
