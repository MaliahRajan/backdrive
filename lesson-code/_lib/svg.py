"""Tiny helpers that draw lesson figures as SVG, using the classes in src/styles/sheets.css.
Plots take real numbers from the lesson's own code, so a figure cannot disagree with it."""
from pathlib import Path
from xml.sax.saxutils import escape

FIGURES = Path(__file__).resolve().parents[2] / "src" / "figures"


class Fig:
    def __init__(self, w=640, h=320):
        self.w, self.h, self.items = w, h, []

    def raw(self, s):
        self.items.append(s)
        return self

    def line(self, x1, y1, x2, y2, cls="line"):
        return self.raw(f'<line class="{cls}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"/>')

    def path(self, points, cls="accent"):
        d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in points)
        return self.raw(f'<path class="{cls}" d="{d}"/>')

    def arrow(self, x1, y1, x2, y2, cls="line", head=8):
        import math
        a = math.atan2(y2 - y1, x2 - x1)
        self.line(x1, y1, x2, y2, cls)
        return self.path([(x2 - head * math.cos(a - 0.5), y2 - head * math.sin(a - 0.5)), (x2, y2),
                          (x2 - head * math.cos(a + 0.5), y2 - head * math.sin(a + 0.5))], cls)

    def rect(self, x, y, w, h, cls="box", r=8):
        return self.raw(f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>')

    def circle(self, x, y, r, cls="box"):
        return self.raw(f'<circle class="{cls}" cx="{x:.1f}" cy="{y:.1f}" r="{r}"/>')

    def text(self, x, y, s, cls="", anchor="middle"):
        c = f' class="{cls}"' if cls else ""
        return self.raw(f'<text{c} x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}">{escape(str(s))}</text>')

    def box(self, x, y, w, h, title, sub="", cls="box"):
        self.rect(x, y, w, h, cls)
        self.text(x + w / 2, y + h / 2 + (0 if sub else 4), title)
        if sub:
            self.text(x + w / 2, y + h / 2 + 17, sub, "dim")
        return self

    def save(self, name):
        path = FIGURES / f"{name}.svg"
        path.parent.mkdir(parents=True, exist_ok=True)
        body = "\n".join(self.items)
        path.write_text(f'<svg viewBox="0 0 {self.w} {self.h}" xmlns="http://www.w3.org/2000/svg">\n{body}\n</svg>\n')


class Plot(Fig):
    """Axes with ticks; series are lists of (x, y) in data units."""

    def __init__(self, xlim, ylim, xlabel="", ylabel="", w=640, h=320, xticks=5, yticks=4):
        super().__init__(w, h)
        self.xlim, self.ylim = xlim, ylim
        self.l, self.r, self.t, self.b = 56, w - 16, 16, h - 44
        for i in range(yticks + 1):
            v = ylim[0] + (ylim[1] - ylim[0]) * i / yticks
            self.line(self.l, self.Y(v), self.r, self.Y(v), "axis")
            self.text(self.l - 8, self.Y(v) + 4, f"{v:g}", "dim", "end")
        for i in range(xticks + 1):
            v = xlim[0] + (xlim[1] - xlim[0]) * i / xticks
            self.text(self.X(v), self.b + 18, f"{v:g}", "dim")
        self.line(self.l, self.b, self.r, self.b, "line")
        self.line(self.l, self.t, self.l, self.b, "line")
        self.text((self.l + self.r) / 2, h - 8, xlabel, "dim")
        self.text(self.l + 6, self.t + 8, ylabel, "dim", "start")

    def X(self, x):
        return self.l + (x - self.xlim[0]) / (self.xlim[1] - self.xlim[0]) * (self.r - self.l)

    def Y(self, y):
        return self.b - (y - self.ylim[0]) / (self.ylim[1] - self.ylim[0]) * (self.b - self.t)

    def series(self, pts, cls="accent"):
        lo, hi = self.ylim
        return self.path([(self.X(x), self.Y(min(max(y, lo), hi))) for x, y in pts], cls)

    def hline(self, y, cls="line dash"):
        return self.line(self.l, self.Y(y), self.r, self.Y(y), cls)

    def label(self, x, y, s, cls="t-accent", anchor="start"):
        return self.text(self.X(x), self.Y(y), s, cls, anchor)


def chain(f, y, items, hot=(), x0=8, width=624, h=56):
    """A row of boxes joined by arrows; `hot` lists the ones to light up. Items are (title, note)."""
    n, gap = len(items), 18
    w = (width - gap * (n - 1)) / n
    for i, (title, note) in enumerate(items):
        x = x0 + i * (w + gap)
        f.box(round(x, 1), y, round(w, 1), h, title, note, "soft" if i in hot else "box")
        if i:
            f.arrow(x - gap + 2, y + h / 2, x - 2, y + h / 2, head=5)
    return f
