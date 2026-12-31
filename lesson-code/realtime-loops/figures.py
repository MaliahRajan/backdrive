import sys
from importlib import import_module
from pathlib import Path
here = Path(__file__).parent
sys.path[:0] = [str(here), str(here.parents[0] / "_lib")]
sys.dont_write_bytecode = True
from svg import Fig, Plot

import io, contextlib
with contextlib.redirect_stdout(io.StringIO()):
    jitter = import_module("01_jitter")

# One period, with work that fits and work that does not.
steps = [(0, "The trip falls due at 0 ms. The next one falls due at 10 ms."),
         (4, "The work takes 4 ms. It finishes well before the deadline."),
         (8, "A slower trip takes 8 ms. Still on time."),
         (13, "This trip takes 13 ms. The deadline has passed: the answer is late.")]
for i, (work, words) in enumerate(steps, 1):
    f = Fig(640, 150)
    X = lambda t: 50 + t * 36
    f.line(X(0), 90, X(15), 90, "line")
    for t in range(0, 16, 5):
        f.line(X(t), 86, X(t), 96); f.text(X(t), 112, f"{t} ms", "dim")
    f.line(X(10), 30, X(10), 90, "line dash"); f.text(X(10), 22, "deadline")
    if work:
        f.rect(X(0), 52, work * 36, 30, "soft", 4); f.text(X(0) + work * 18, 72, f"{work} ms of work")
    f.text(320, 140, words, "dim")
    f.save(f"realtime-loops/tick-{i}")

f = Fig(640, 220)
for x, title, note in [(40, "soft deadline", "a late answer is worth less"), (350, "hard deadline", "a late answer is a failure")]:
    f.text(x + 120, 24, title)
    f.line(x, 160, x + 250, 160, "line"); f.line(x, 160, x, 46, "line")
    f.line(x + 130, 160, x + 130, 46, "line dash")
    f.text(x + 130, 178, "deadline", "dim"); f.text(x + 250, 178, "time", "dim", "end")
    f.text(x + 6, 44, "value", "dim", "start"); f.text(x + 125, 206, note, "dim")
f.path([(40, 70), (170, 70), (280, 156)], "accent")
f.path([(350, 70), (480, 70), (480, 156), (600, 156)], "accent")
f.save("realtime-loops/value")

times = [jitter.trip_time(i) for i in range(200)]
for i, (upto, words) in enumerate([(40, "The first 40 trips all fit under the deadline."), (60, "Trip 49 writes the log and breaks the deadline."),
                                   (200, "Over 200 trips there are four such spikes."), (200, "The average sits low, and says nothing about them.")], 1):
    p = Plot((0, 200), (0, 20), "trip number", "ms of work", xticks=4, yticks=4)
    p.hline(10)
    p.series([(k, times[k]) for k in range(upto)])
    p.label(5, 11, "deadline: 10 ms", "dim")
    if i == 4:
        p.hline(sum(times) / len(times), "second")
        p.label(110, 6.5, f"average {sum(times) / len(times):.1f} ms", "t-second")
    p.save(f"realtime-loops/trace-{i}")

sched = import_module("02_schedule")


def timeline(work, interrupting, upto=40):
    jobs = []
    for task in range(3):
        for start in range(0, upto, sched.PERIODS[task]):
            jobs.append([task, start, work[task]])
    out, cur = [], None
    for now in range(upto):
        if interrupting or cur is None or cur[2] == 0:
            cur = next((j for j in jobs if j[1] <= now and j[2] > 0), None)
        out.append(cur[0] if cur else None)
        if cur:
            cur[2] -= 1
    return out


def chart(name, work, interrupting, upto, words):
    f = Fig(640, 190)
    X = lambda t: 90 + t * 13
    for row, label in enumerate(["motor", "sensor", "log"]):
        y = 20 + row * 40
        f.text(20, y + 19, label, "", "start"); f.line(X(0), y + 28, X(40), y + 28, "axis")
        for t, task in enumerate(timeline(work, interrupting)[:upto]):
            if task == row:
                f.rect(X(t), y, 12, 28, "soft", 2)
    for t in range(0, 41, 10):
        f.line(X(t), 14, X(t), 136, "line dash"); f.text(X(t), 152, f"{t} ms", "dim")
    f.text(320, 180, words, "dim")
    f.save(name)


for i, (upto, words) in enumerate([(5, "Motor, then sensor, then the log job starts."), (10, "At 10 ms the motor job falls due, but the log job is still running."),
                                   (25, "25 ms: the motor job from 10 ms has missed its 20 ms deadline."), (40, "Then the waiting motor jobs run back to back.")], 1):
    chart(f"realtime-loops/block-{i}", [2, 3, 20], False, upto, words)
for i, (upto, words) in enumerate([(5, "The same start: motor, then sensor, then log."), (12, "At 10 ms the motor job interrupts the log job."),
                                   (40, "The log job fills the gaps and ends at 34 ms, well inside its 100 ms.")], 1):
    chart(f"realtime-loops/preempt-{i}", [2, 3, 20], True, upto, words)


def robot(f, x, floor=170):
    """The course's two-wheeled robot seen from the side, facing right. x is its left edge."""
    f.rect(x, floor - 66, 120, 46, "soft")
    f.circle(x + 26, floor - 16, 16); f.circle(x + 94, floor - 16, 16)
    f.circle(x + 26, floor - 16, 3, "fill-ink"); f.circle(x + 94, floor - 16, 3, "fill-ink")
    f.circle(x + 120, floor - 52, 7, "fill-accent")

# A robot near a table edge: the deadline is a distance.
f = Fig(640, 230)
f.line(30, 170, 430, 170, "line"); f.line(430, 170, 430, 205, "line")
robot(f, 270)
f.line(392, 118, 412, 166, "line dash")
f.line(395, 176, 430, 176, "accent"); f.text(412, 196, "2 cm", "t-accent")
f.text(330, 82, "40 cm per second")
f.arrow(290, 92, 370, 92, "accent")
f.text(470, 120, "edge sensor", "dim", "start"); f.line(464, 116, 398, 120, "line dash")
f.text(320, 222, "2 cm at 40 cm/s: 0.05 s to see the edge and tell the motors", "dim", "middle")
f.text(150, 140, "table", "dim")
f.save("realtime-loops/edge")
