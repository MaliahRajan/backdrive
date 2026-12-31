import sys
from pathlib import Path
here = Path(__file__).parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(here), str(here.parent / "_lib")]
from importlib import import_module
import io, contextlib
from svg import Fig, chain

with contextlib.redirect_stdout(io.StringIO()):
    count = import_module("01_count")


def wave(f, rate, window_ms, y=60):
    """A square wave, low first, over window_ms."""
    X = lambda t_us: 60 + t_us / (window_ms * 1000) * 540
    period = round(1_000_000 / rate)
    pts, t = [(X(0), y + 40)], 0
    while t < window_ms * 1000:
        for a, b, level in [(t, t + period / 2, y + 40), (t + period / 2, t + period, y)]:
            if a < window_ms * 1000:
                pts += [(X(a), level), (X(min(b, window_ms * 1000)), level)]
        t += period
    f.path(pts, "line")
    for ms in range(0, window_ms + 1, 10):
        f.text(X(ms * 1000), y + 62, f"{ms} ms", "dim")
    return X


for i, (rate, look, words) in enumerate([(20, 0, "The sensor sends 20 pulses a second. Each period is 50 ms: low, then high."),
                                         (20, 10, "Looking every 10 ms sees each change from low to high."),
                                         (90, 10, "At 90 a second the wave went low between the looks, unseen. Most pulses are lost."),
                                         (100, 10, "At 100 a second every look lands at the same point of the wave. Nothing seems to change.")], 1):
    f = Fig(640, 170)
    X = wave(f, rate, 50, 40)
    if look:
        for ms in range(0, 50, look):
            p = round(1_000_000 / rate)
            high = 2 * ((ms * 1000) % p) >= p
            f.circle(X(ms * 1000), 40 if high else 80, 6, "fill-accent")
    f.text(320, 156, words, "dim")
    f.save(f"interrupts-timers/poll-{i}")

f = Fig(640, 170)
f.text(20, 40, "main loop", "", "start"); f.text(20, 110, "handler", "", "start")
for x, w in [(130, 150), (330, 130), (510, 100)]:
    f.rect(x, 20, w, 32, "box", 4)
for x in (280, 460):
    f.rect(x, 90, 50, 32, "soft", 4); f.line(x, 52, x, 90, "line dash"); f.line(x + 50, 90, x + 50, 52, "line dash")
    f.arrow(x, 142, x, 124, "second", 6); f.text(x, 160, "edge", "t-second")
f.save("interrupts-timers/pause")

frames = [("255", None, None, "The count is 255: low byte 255, high byte 0."),
          ("255", "255", None, "The main loop reads the low byte, 255."),
          ("256", "255", None, "The handler runs. The count becomes 256: low byte 0, high byte 1."),
          ("256", "255", "1", "The main loop reads the high byte, 1, and puts them together: 511.")]
for i, (value, low, high, words) in enumerate(frames, 1):
    f = Fig(640, 190)
    n = int(value)
    f.text(120, 30, "count in memory", "dim")
    f.box(30, 46, 90, 54, str(n >> 8), "high byte", "soft" if i == 3 else "box")
    f.box(126, 46, 90, 54, str(n & 255), "low byte", "soft" if i == 3 else "box")
    f.text(480, 30, "what the main loop has read", "dim")
    f.box(390, 46, 90, 54, high or "?", "high byte", "soft" if i == 4 else "box")
    f.box(486, 46, 90, 54, low or "?", "low byte", "soft" if i == 2 else "box")
    if high:
        f.text(480, 134, f"{high} × 256 + {low} = {int(high) * 256 + int(low)}", "t-accent")
    f.text(320, 176, words, "dim")
    f.save(f"interrupts-timers/torn-{i}")

for i, (n, words) in enumerate([(0, "The counter starts at 0."), (3, "Each tick of the divided clock adds one."),
                                (7, "It reaches the top value, here 7."), (8, "The next tick takes it back to 0 and raises an interrupt.")], 1):
    f = Fig(640, 130)
    for k in range(8):
        f.box(40 + k * 70, 20, 62, 46, str(k), "", "soft" if k == n % 8 else "box")
    if i == 4:
        f.path([(561, 66), (561, 84), (71, 84)], "accent"); f.arrow(71, 84, 71, 70, "accent")
    f.text(320, 114, words, "dim")
    f.save(f"interrupts-timers/count-{i}")

f = Fig(640, 200)
for y, title, starts in [(50, "delay from end to next start", [0, 130, 260, 390]), (140, "delay from start to next start", [0, 100, 200, 300])]:
    f.text(20, y - 26, title, "", "start")
    f.line(40, y + 14, 600, y + 14, "axis")
    for s in starts:
        f.rect(40 + s, y - 14, 30, 28, "soft", 3)
        f.line(40 + s, y + 14, 40 + s, y + 22)
f.text(320, 192, "each block is one callback taking 3 ms, with a setting of 10 ms", "dim")
f.save("interrupts-timers/repeat")


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# A slotted disc on the wheel makes the pulses.
import math
f = Fig(640, 240)
f.circle(150, 120, 90); f.circle(150, 120, 56, "soft"); f.circle(150, 120, 8, "fill-ink")
for k in range(12):
    a = k * math.pi / 6
    f.line(150 + 62 * math.cos(a), 120 + 62 * math.sin(a), 150 + 84 * math.cos(a), 120 + 84 * math.sin(a), "accent")
f.box(250, 94, 90, 52, "sensor", "", "soft")
f.arrow(344, 120, 386, 120)
pts = [(394, 140)]
for k in range(4):
    x = 394 + k * 52
    pts += [(x + 26, 140), (x + 26, 100), (x + 52, 100), (x + 52, 140)]
f.path(pts, "line")
f.text(150, 232, "wheel with marks", "dim"); f.text(498, 176, "one pulse for each mark that passes", "dim")
f.save("interrupts-timers/wheel")
