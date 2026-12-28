import contextlib
import io
import runpy
import sys
from pathlib import Path
import cv2 as cv
import numpy as np
here = Path(__file__).parent
sys.path.insert(0, str(here.parent / "_lib"))
from svg import Fig

with contextlib.redirect_stdout(io.StringIO()):
    blur = runpy.run_path(str(here / "01_blur.py"))
    st = runpy.run_path(str(here / "03_steer.py"))


def square(f, x, y, s, rgb, text=None):
    r, g, b = (int(v) for v in rgb)
    f.raw(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" style="fill:rgb({r},{g},{b});stroke:#888;stroke-width:0.5"/>')
    if text is not None:
        ink = "#000" if 0.299 * r + 0.587 * g + 0.114 * b > 128 else "#fff"
        f.raw(f'<text x="{x + s / 2}" y="{y + s / 2 + 4}" text-anchor="middle" style="fill:{ink};font-size:12px">{text}</text>')


def grid(f, x0, y0, s, img, numbers=True, window=None):
    for r in range(img.shape[0]):
        for c in range(img.shape[1]):
            v = int(img[r, c])
            square(f, x0 + c * s, y0 + r * s, s, (v, v, v), v if numbers else None)
    if window:
        r, c = window
        f.raw(f'<rect class="accent" x="{x0 + (c - 1) * s}" y="{y0 + (r - 1) * s}" width="{3 * s}" height="{3 * s}" style="fill:none;stroke-width:3"/>')


image, blurred = blur["image"], blur["blurred"]
# Walk: the blur window
for i, (col, note) in enumerate([(1, "window on the speck"), (6, "window inside the object"), (4, "window on the object's edge")], 1):
    f = Fig(640, 260)
    grid(f, 140, 10, 40, image, window=(2, col))
    total = int(image[1:4, col - 1:col + 2].astype(int).sum())
    f.text(320, 232, f"{note}: {total} / 9 = {total / 9:.0f}", "t-accent")
    f.text(320, 252, "one output pixel is the mean of the nine inside the window", "dim")
    f.save(f"opencv/blur-{i}")

# Walk: threshold
for i, (img, title) in enumerate([(image, "the noisy image"), (blurred, "after a 3 by 3 blur"), (blur["mask_blur"], "after a threshold at 150")], 1):
    f = Fig(640, 230)
    grid(f, 140, 10, 40, img)
    f.text(320, 224, title, "t-accent"); f.save(f"opencv/threshold-{i}")

# Hue strip, computed with OpenCV
f = Fig(640, 140)
hues = np.zeros((1, 180, 3), np.uint8)
hues[0, :, 0] = np.arange(180); hues[0, :, 1:] = 255
rgb = cv.cvtColor(hues, cv.COLOR_HSV2RGB)[0]
for h in range(180):
    f.raw(f'<rect x="{50 + h * 3}" y="34" width="3.2" height="50" style="fill:rgb({rgb[h][0]},{rgb[h][1]},{rgb[h][2]})"/>')
for h in (0, 30, 60, 90, 120, 150, 179):
    f.text(50 + h * 3, 102, h, "dim")
f.line(65, 26, 110, 26, "accent"); f.line(65, 22, 65, 32, "accent"); f.line(110, 22, 110, 32, "accent")
f.text(150, 30, "5 to 20", "t-accent", "start")
f.text(320, 128, "hue in OpenCV's 8-bit scale, 0 to 179", "dim")
f.save("opencv/hue")


def picture(f, x0, y0, s, bgr):
    for r in range(bgr.shape[0]):
        for c in range(bgr.shape[1]):
            square(f, x0 + c * s, y0 + r * s, s, bgr[r, c][::-1])


def mask_of(bgr):
    return cv.inRange(cv.cvtColor(bgr, cv.COLOR_BGR2HSV), (5, 120, 120), (20, 255, 255))


# Walk: from frame to steering, ball at column 26
frame = st["scene"]("white", 26)
x, s = st["steer"](frame)
mask = mask_of(frame)
for i, note in enumerate(["the frame", "the mask: pixels inside the HSV bounds", f"centre of the largest region: x = {x:.0f}", f"({x:.0f} - 16) / 16 = {s:+.2f}: turn right"], 1):
    f = Fig(640, 280)
    if i == 1:
        picture(f, 192, 10, 8, frame)
    else:
        picture(f, 192, 10, 8, cv.cvtColor(mask, cv.COLOR_GRAY2BGR))
    if i >= 3:
        cx, cy = 192 + x * 8 + 4, 10 + 16 * 8 + 4
        f.line(cx - 12, cy, cx + 12, cy, "accent"); f.line(cx, cy - 12, cx, cy + 12, "accent")
    if i == 4:
        f.line(192 + 16 * 8, 10, 192 + 16 * 8, 202, "accent")
    f.text(320, 250, note, "t-accent"); f.save(f"opencv/steer-{i}")

# White lamp against warm lamp
f = Fig(640, 436)
for col, lamp in enumerate(("white", "warm")):
    frame = st["scene"](lamp, 26)
    picture(f, 40 + col * 304, 10, 8, frame)
    picture(f, 40 + col * 304, 214, 8, cv.cvtColor(mask_of(frame), cv.COLOR_GRAY2BGR))
    f.text(168 + col * 304, 428, f"{lamp} lamp", "t-accent")
f.save("opencv/lamps")
