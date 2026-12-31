import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig, Plot, chain  # noqa: E402

from _eval import chance, who_wins, wilson

S = "policy-evaluation"


def bar(f, y, label, k, n):
    X = lambda p: 170 + 440 * p
    low, high = wilson(k, n)
    f.text(150, y + 4, label, "", "end")
    f.line(X(low), y, X(high), y, "accent")
    for p in (low, high):
        f.line(X(p), y - 8, X(p), y + 8, "accent")
    f.circle(X(k / n), y, 5, "fill-ink")


def axis(f, y):
    for p in (0, 0.25, 0.5, 0.75, 1):
        f.line(170 + 440 * p, 16, 170 + 440 * p, y, "axis")
        f.text(170 + 440 * p, y + 18, f"{100 * p:.0f}%", "dim")


for upto in range(1, 5):
    f = Fig(640, 220)
    axis(f, 180)
    for i, (k, n) in enumerate([(7, 10), (14, 20), (70, 100), (700, 1000)][:upto]):
        bar(f, 40 + 40 * i, f"{k} of {n}", k, n)
    f.save(f"{S}/intervals-{upto}")

for i, n in enumerate([10, 50, 200]):
    values = who_wins(n, 0.7, 0.8)
    f = Fig(640, 210)
    for k, (name, v) in enumerate(zip(["B ahead (right)", "a tie", "A ahead (wrong)"], values)):
        y = 30 + 46 * k
        f.text(170, y + 20, name, "", "end")
        f.rect(182, y, max(round(380 * v, 1), 2), 30, "soft", 3)
        f.text(190 + 380 * v, y + 20, f"{100 * v:.0f}%" if v >= 0.01 else f"{100 * v:.1f}%", "dim", "start")
    f.text(320, 196, f"{n} trials for each policy, true rates 70% and 80%", "t-accent")
    f.save(f"{S}/wins-{i + 1}")

for i, many in enumerate([1, 5, 20]):
    f = Fig(640, 250)
    one = [chance(k, 10, 0.6) for k in range(11)]
    below = [sum(one[: k + 1]) for k in range(11)]
    best = [below[k] ** many - (below[k - 1] ** many if k else 0) for k in range(11)]
    for k, v in enumerate(best):
        h = 160 * v / 0.5
        if h >= 1:
            f.rect(40 + 52 * k, round(190 - h, 1), 44, round(h, 1), "soft", 3)
        f.text(62 + 52 * k, 208, k, "dim")
    f.line(30, 190, 620, 190)
    f.text(320, 234, f"best score out of 10 among {many} equal checkpoint{'s' if many > 1 else ''}", "t-accent")
    f.save(f"{S}/best-{i + 1}")

f = Fig(640, 170)
for k in range(10):
    for r, (name, first) in enumerate([("policy A", 0), ("policy B", 1)]):
        y = 40 + 46 * r
        f.circle(150 + 48 * k, y, 15, "soft" if r == 0 else "box")
        f.text(150 + 48 * k, y + 4, k % 5 + 1)
for r, name in enumerate(["policy A", "policy B"]):
    f.text(110, 44 + 46 * r, name, "", "end")
f.text(320, 140, "same five start positions for both, each used twice;", "dim")
f.text(320, 158, "trial by trial, A and B take turns in a shuffled order", "dim")
f.save(f"{S}/paired")

f = Fig(640, 130)
chain(f, 24, [("write the rules", "what counts"), ("fix the starts", "mark them"), ("run, mixed", "blind if you can"), ("report", "counts, failures")])
f.text(320, 112, "settle the rules, the starts and the order before the first trial", "dim")
f.save(f"{S}/protocol")


def limb(f, pts, cls="accent", width=9):
    """A robot arm seen from the side or above: thick links with round joints."""
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        f.raw(f'<line class="{cls}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke-width:{width}"/>')
    for x, y in pts[:-1]:
        f.circle(x, y, 8, "box")
    f.circle(pts[-1][0], pts[-1][1], 7, "fill-ink")


f = Fig(640, 250)
for i, (title, verdict, bx, by) in enumerate([("in the bin", "success", 130, 170), ("on the rim", "? decide before testing", 108, 128), ("beside the bin", "failure", 62, 184)]):
    x = 10 + 210 * i
    f.line(x, 200, x + 200, 200, "axis")
    f.path([(x + 108, 138), (x + 112, 198), (x + 164, 198), (x + 168, 138)], "line")
    limb(f, [(x + 30, 198), (x + 50, 70), (x + 128, 96)])
    f.rect(x + bx - 10, by, 22, 22, "soft", 3)
    f.text(x + 100, 222, title)
    f.text(x + 100, 242, verdict, "dim")
f.save(f"{S}/trial")
