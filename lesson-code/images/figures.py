import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
from svg import Fig, Plot


def square(f, x, y, s, rgb, text=None):
    r, g, b = (int(v) for v in rgb)
    f.raw(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" style="fill:rgb({r},{g},{b});stroke:#888;stroke-width:0.5"/>')
    if text is not None:
        ink = "#000" if 0.299 * r + 0.587 * g + 0.114 * b > 128 else "#fff"
        f.raw(f'<text x="{x + s / 2}" y="{y + s / 2 + 4}" text-anchor="middle" style="fill:{ink};font-size:11px">{text}</text>')


# A 16 by 12 orange ball on a grey floor, as in the lab (light arriving, no noise).
rows, cols = np.mgrid[0:12, 0:16]
dist = np.hypot(cols - 10, rows - 6)
bgr = np.repeat((70 + 4 * rows)[:, :, None], 3, axis=2).astype(float)
bgr[dist <= 3.2] = np.array([30, 130, 230]) * (1 - 0.06 * dist[dist <= 3.2])[:, None]
bgr = np.floor(bgr + 0.5).astype(int)
grey = np.floor(bgr @ np.array([0.114, 0.587, 0.299]) + 0.5).astype(int)

# Walk: from picture to numbers
for i, note in enumerate(["a small image, 16 columns by 12 rows", "a block of 4 rows and 6 columns marked", "the same block, with its grey values"], 1):
    f = Fig(640, 250)
    for r in range(12):
        for c in range(16):
            square(f, 20 + c * 18, 10 + r * 18, 18, bgr[r, c][::-1])
    if i >= 2:
        f.raw('<rect class="accent" x="128" y="64" width="108" height="72" style="fill:none;stroke-width:3"/>')
    if i == 3:
        for r in range(4):
            for c in range(6):
                v = grey[3 + r, 6 + c]
                square(f, 370 + c * 40, 40 + r * 40, 40, (v, v, v), v)
    f.text(320, 244, note, "dim"); f.save(f"images/zoom-{i}")

# Row and column
f = Fig(640, 260)
for r in range(4):
    for c in range(6):
        square(f, 170 + c * 50, 50 + r * 50, 50, (255, 255, 255) if (r, c) != (1, 4) else (61, 59, 243))
for c in range(6):
    f.text(195 + c * 50, 40, c, "dim")
for r in range(4):
    f.text(155, 80 + r * 50, r, "dim")
f.text(320, 18, "column (x) counts to the right", "t-accent")
f.text(78, 150, "row (y)", "t-accent"); f.text(78, 170, "counts down", "t-accent")
f.text(560, 120, "image[1, 4]", "t-accent")
f.save("images/coords")

# Walk: the three channels of a few pixels
sample = [(30, 130, 230), (255, 0, 0), (0, 0, 255), (90, 90, 90)]
names = ["orange", "blue", "red", "grey"]
for i, title in enumerate(["all three together", "channel 0: blue", "channel 1: green", "channel 2: red"], 1):
    f = Fig(640, 170)
    for k, p in enumerate(sample):
        x = 100 + k * 120
        if i == 1:
            square(f, x, 30, 80, p[::-1])
            f.text(x + 40, 132, ", ".join(map(str, p)), "dim")
        else:
            v = p[i - 2]
            square(f, x, 30, 80, (v, v, v), v)
        f.text(x + 40, 20, names[k], "dim")
    f.text(320, 160, title, "t-accent"); f.save(f"images/channels-{i}")

# Walk: exposure
for i, exposure in enumerate((0.5, 1.0, 2.0), 1):
    f = Fig(640, 250)
    shot = np.clip(np.floor(bgr * exposure + 0.5), 0, 255).astype(int)
    for r in range(12):
        for c in range(16):
            square(f, 40 + c * 18, 10 + r * 18, 18, shot[r, c][::-1])
    f.text(480, 60, f"exposure {exposure:g}", "t-accent")
    f.text(480, 100, "red along row 6,", "dim"); f.text(480, 118, "columns 7 to 13:", "dim")
    f.text(480, 142, " ".join(str(v) for v in shot[6, 7:14, 2]), "")
    stuck = int((shot == 255).any(axis=2).sum())
    f.text(480, 180, f"{stuck} pixels hit 255", "dim")
    f.save(f"images/exposure-{i}")

# Noise: one shot and an average of sixteen
rng = np.random.default_rng(1)
shots = np.clip(grey[None] + rng.normal(0, 25, size=(16, 12, 16)), 0, 255)
f = Fig(640, 250)
for x0, img, title in [(20, shots[0], "one shot"), (332, shots.mean(axis=0), "average of 16 shots")]:
    for r in range(12):
        for c in range(16):
            v = int(img[r, c] + 0.5)
            square(f, x0 + c * 18, 10 + r * 18, 18, (v, v, v))
    f.text(x0 + 144, 244, title, "dim")
f.save("images/noise")

p = Plot((0, 15), (0, 300), "column", "grey level along row 6", xticks=5, yticks=3)
p.series(list(enumerate(shots[0][6])), "line dash")
p.series(list(enumerate(grey[6])), "accent")
p.label(0.5, 270, "solid: no noise", "t-accent")
p.label(0.5, 230, "dashed: one noisy shot", "dim")
p.save("images/profile")
