import sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "_lib"))
sys.path.insert(0, str(Path(__file__).parent))
from svg import Fig
from _scene import SIZE, detect, draw, forward, iou, patches, scene, suppress, train


def picture(f, image, x0, y0, s):
    """Draw grey pixels as squares of side s."""
    for r, row in enumerate(image):
        for c, v in enumerate(row):
            g = int(v)
            f.raw(f'<rect x="{x0 + c * s}" y="{y0 + r * s}" width="{s + 0.3}" height="{s + 0.3}" fill="rgb({g},{g},{g})"/>')


def frame(f, box, x0, y0, s, cls="accent"):
    left, top, right, bottom = box
    f.raw(f'<rect class="{cls}" x="{x0 + left * s}" y="{y0 + top * s}" width="{(right - left) * s}" height="{(bottom - top) * s}"/>')


image, truth = scene("apart")

f = Fig(640, 210)
picture(f, image, 20, 20, 5)
picture(f, (image > 150) * 255, 370, 20, 5)
f.arrow(272, 100, 356, 100)
f.text(314, 88, "over 150?", "dim")
f.text(140, 200, "two balls and a square block", "dim")
f.text(490, 200, "brightness alone keeps all three", "dim")
f.save("learned-detection/threshold")

# Walk: intersection over union.
real = (10, 10, 20, 20)
for i, other in enumerate([(12, 10, 22, 20), (15, 10, 25, 20), (22, 10, 32, 20)], 1):
    f = Fig(640, 200)
    s, x0, y0 = 10, 60, -60
    left, right = max(real[0], other[0]), min(real[2], other[2])
    if right > left:
        f.raw(f'<rect class="soft" style="stroke:none" x="{x0 + left * s}" y="{y0 + real[1] * s}" width="{(right - left) * s}" height="100"/>')
    frame(f, real, x0, y0, s, "line")
    frame(f, other, x0, y0, s, "accent")
    both = max(0, right - left) * 10
    f.text(500, 75, f"shared area {both}")
    f.text(500, 100, f"total area {200 - both}")
    f.text(500, 130, f"IoU {iou(real, other):.2f}", "t-accent")
    f.text(160, 180, "black: true box", "dim")
    f.text(330, 180, "blue: found box", "t-accent")
    f.save(f"learned-detection/iou-{i}")

p = train(*patches(170, 230))

# The kinds of training patch.
f = Fig(640, 170)
kinds = [("ball: 1", draw([(10, 10, 200)], seed=1, height=21, width=21)),
         ("block: 0", draw([], [(10, 10, 200)], seed=2, height=21, width=21)),
         ("off centre: 0", draw([(10, 15, 200)], seed=3, height=21, width=21)),
         ("floor: 0", draw([], seed=4, height=21, width=21))]
for i, (name, im) in enumerate(kinds):
    x = 40 + i * 150
    picture(f, im[5:16, 5:16], x, 20, 10)
    f.text(x + 55, 155, name)
f.save("learned-detection/patches")

# Walk: the window sliding, with the score the network gives at each stop.
for i, (top, left) in enumerate([(0, 0), (10, 34), (15, 25), (4, 4)], 1):
    f = Fig(640, 230)
    picture(f, image, 20, 10, 6)
    frame(f, (left, top, left + SIZE, top + SIZE), 20, 10, 6)
    patch = image[top:top + SIZE, left:left + SIZE]
    picture(f, patch, 400, 30, 8)
    score = forward(p, patch.ravel()[None, :] / 255 - 0.5)[2][0, 1]
    f.arrow(492, 74, 530, 74)
    f.text(580, 70, "ball score", "dim")
    f.text(580, 92, f"{score:.3f}", "t-accent")
    f.text(444, 145, "what the network sees", "dim")
    f.save(f"learned-detection/slide-{i}")

# Walk: non-maximum suppression on the two separate balls.
found = detect(p, image, 0.5)
kept = suppress(found, 0.3)
stages = [[b for _, b in found],
          [kept[0][1]] + [b for _, b in found if iou(b, kept[0][1]) <= 0.3],
          [b for _, b in kept]]
words = [f"{len(found)} windows score above 0.5", "keep the best, drop its neighbours", "repeat for what is left"]
for i, (boxes, say) in enumerate(zip(stages, words), 1):
    f = Fig(640, 230)
    picture(f, image, 176, 4, 6)
    for b in boxes:
        frame(f, b, 176, 4, 6)
    f.text(320, 220, say, "dim")
    f.save(f"learned-detection/nms-{i}")

# Precision and recall as counts.
f = Fig(640, 220)
f.rect(60, 50, 320, 90, "box", 40)
f.rect(240, 70, 320, 90, "soft", 40)
f.rect(60, 50, 320, 90, "line", 40)
f.text(150, 100, "missed balls")
f.text(310, 110, "hits")
f.text(470, 120, "extra boxes")
f.text(170, 30, "real balls", "dim")
f.text(460, 185, "boxes reported", "dim")
f.text(320, 212, "recall = hits / real balls    precision = hits / boxes reported", "dim")
f.save("learned-detection/precision")

# The dim ball, missed and found.
dim, _ = scene("dim")
f = Fig(640, 230)
for x, (low, keep, say) in zip((20, 332), [(170, 0.99, "trained on bright balls"), (100, 0.99, "trained on dim ones too")]):
    q = train(*patches(low, 230))
    picture(f, dim, x, 10, 6)
    for _, b in suppress(detect(q, dim, keep), 0.3):
        frame(f, b, x, 10, 6)
    f.text(x + 144, 222, say, "dim")
f.save("learned-detection/dim")
