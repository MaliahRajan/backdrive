import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "_lib"))
from svg import Fig

F = [(0, 0), (0.4, 0), (0.4, 0.8), (1, 0.8), (1, 1.2), (0.4, 1.2), (0.4, 1.6), (1.2, 1.6), (1.2, 2), (0, 2)]


def apply(m, p):
    return (m[0][0] * p[0] + m[0][1] * p[1], m[1][0] * p[0] + m[1][1] * p[1])


def mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(2)) for j in range(2)] for i in range(2)]


I = [[1, 0], [0, 1]]
S = [[2, 0], [0, 1]]
Q = [[0, -1], [1, 0]]


def grid(f, ox, oy, s, r=2.5, down=0.4):
    f.line(ox - r * s, oy, ox + r * s, oy, "axis").line(ox, oy + down * s, ox, oy - r * s, "axis")
    f.circle(ox, oy, 4, "fill-ink")


def shape(f, ox, oy, s, m, cls):
    pts = [(ox + s * x, oy - s * y) for x, y in (apply(m, p) for p in F)]
    f.path(pts + pts[:1], cls)


def rows(f, x, y, m, title, cls=""):
    f.text(x, y, title, cls, "start")
    for i in range(2):
        f.text(x, y + 22 + 20 * i, f"[ {m[i][0]:>2g}  {m[i][1]:>2g} ]", "", "start")


# Walk 1: the two unit arrows, then the whole letter.
for i in range(1, 5):
    f = Fig(640, 300)
    ox, oy, s = 210, 220, 80
    grid(f, ox, oy, s)
    if i >= 3:
        shape(f, ox, oy, s, I, "line dash")
    if i < 4:
        xa, ya = (1, 0), (0, 1)
        if i >= 2:
            xa, ya = apply(Q, xa), apply(Q, ya)
        f.arrow(ox, oy, ox + s * xa[0], oy - s * xa[1], "accent")
        f.arrow(ox, oy, ox + s * ya[0], oy - s * ya[1], "second")
    if i == 4:
        shape(f, ox, oy, s, Q, "accent")
    f.text(385, 40, ["start: the two unit arrows", "where the matrix sends them", "a letter drawn on the same grid", "every corner moved by the matrix"][i - 1], "", "start")
    rows(f, 385, 80, Q, "matrix")
    f.text(385, 160, "x arrow -> (0, 1)", "t-accent", "start")
    f.text(385, 184, "y arrow -> (-1, 0)", "t-second", "start")
    f.save(f"matrices/columns-{i}")

# Walk 2: the same two steps in two orders.
for i in range(1, 4):
    f = Fig(640, 340)
    for ox, first, second, title in [(160, S, Q, "stretch, then turn"), (480, Q, S, "turn, then stretch")]:
        grid(f, ox, 220, 40, r=3.8, down=0.6)
        m = [I, first, mul(second, first)][i - 1]
        shape(f, ox, 220, 40, I, "line dash")
        if i > 1:
            shape(f, ox, 220, 40, m, "accent")
        f.text(ox, 30, title)
        if i == 3:
            f.text(ox, 290, f"rows ({m[0][0]}, {m[0][1]}) and ({m[1][0]}, {m[1][1]})", "t-accent")
    f.text(320, 322, ["the same starting letter", "after the first step", "after the second step"][i - 1], "dim")
    f.save(f"matrices/order-{i}")

# Walk 3: a matrix, its inverse, and a matrix with no inverse.
K, Ki, B = [[1, 1], [0, 1]], [[1, -1], [0, 1]], [[1, 1], [0.5, 0.5]]
for i, (m, title, note, mat) in enumerate([(I, "the letter", "nothing done yet", I), (K, "after K", "it leans", K),
                                            (mul(Ki, K), "after the inverse of K", "upright again", Ki), (B, "after B", "flat: no way back", B)], 1):
    f = Fig(640, 300)
    grid(f, 180, 220, 60, r=2.8)
    shape(f, 180, 220, 60, I, "line dash")
    if i > 1:
        shape(f, 180, 220, 60, m, "accent")
    f.text(450, 50, title, "", "start").text(450, 74, note, "dim", "start")
    rows(f, 450, 120, mat, "matrix used")
    f.save(f"matrices/undo-{i}")

# Static: how one number of a product is found.
f = Fig(640, 220)
f.rect(60, 60, 170, 80, "box").rect(290, 60, 70, 80, "box").rect(430, 60, 70, 80, "box")
f.rect(68, 68, 154, 30, "soft").rect(298, 68, 54, 64, "soft").rect(438, 68, 54, 30, "soft")
f.text(145, 88, "a      b").text(145, 122, "c      d").text(325, 88, "x").text(325, 122, "y").text(465, 88, "ax + by").text(465, 122, "cx + dy")
f.text(260, 105, "times").text(395, 105, "=")
f.text(145, 165, "matrix: 2 by 2", "dim").text(325, 165, "point: 2 by 1", "dim").text(465, 165, "answer: 2 by 1", "dim")
f.text(320, 200, "top row of the matrix with the column gives the top number", "dim")
f.save("matrices/rowcol")

# Static: the two motors and the pen.
f = Fig(640, 260)
ox, oy = 140, 200
f.line(ox - 40, oy, ox + 200, oy, "axis").line(ox, oy + 30, ox, oy - 160, "axis")
f.arrow(ox, oy, ox + 150, oy - 50, "line")
f.arrow(ox, oy, ox + 100, oy - 100, "accent").arrow(ox + 100, oy - 100, ox + 150, oy - 50, "second")
f.text(385, 60, "motor 1 alone, 40 mm of travel", "t-accent", "start")
f.text(385, 84, "moves the pen (20, 20)", "dim", "start")
f.text(385, 120, "motor 2 alone, 20 mm of travel", "t-second", "start")
f.text(385, 144, "moves the pen (10, -10)", "dim", "start")
f.text(385, 180, "together: (30, 10)", "", "start")
f.save("matrices/motors")
