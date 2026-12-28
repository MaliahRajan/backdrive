"""Shared by the programs: made-up grey pictures, a patch classifier and box arithmetic."""
import numpy as np

SIZE = 11                                   # the network looks at 11 by 11 pixels
HALF = SIZE // 2


def draw(balls, squares=(), seed=1, height=32, width=48):
    """A picture with round balls (row, col, grey) and square blocks (row, col, grey)."""
    rng = np.random.default_rng(seed)
    image = rng.normal(70, 6, (height, width))          # the floor, with noise
    rows, cols = np.mgrid[0:height, 0:width]
    for r, c, grey in balls:
        image[(rows - r) ** 2 + (cols - c) ** 2 <= 18] = grey
    for r, c, grey in squares:
        image[(abs(rows - r) <= 3) & (abs(cols - c) <= 3)] = grey
    return np.clip(image + rng.normal(0, 4, image.shape), 0, 255)


def patches(low, high, count=3000, seed=2):
    """Labelled squares cut from random pictures. Label 1: a ball in the middle."""
    rng = np.random.default_rng(seed)
    X, y = [], []
    for i in range(count):
        kind = i % 6                        # 0,1,2 ball; 3 square; 4 off-centre; 5 floor
        grey = rng.uniform(low, high)
        dr, dc = rng.integers(-1, 2, 2)
        if kind < 3:
            balls, squares = [(10 + dr, 10 + dc, grey)], []
        elif kind == 3:
            dr, dc = rng.integers(-4, 5, 2)
            balls, squares = [], [(10 + dr, 10 + dc, grey)]
        elif kind == 4:
            angle, far = rng.uniform(0, 2 * np.pi), rng.uniform(4, 8)
            balls, squares = [(10 + far * np.sin(angle), 10 + far * np.cos(angle), grey)], []
        else:
            balls, squares = [], []
        image = draw(balls, squares, seed=1000 + i, height=21, width=21)
        X.append(image[10 - HALF:11 + HALF, 10 - HALF:11 + HALF].ravel())
        y.append(1 if kind < 3 else 0)
    return np.array(X) / 255 - 0.5, np.array(y)


def forward(p, X):
    W1, b1, W2, b2 = p
    z = X @ W1.T + b1
    H = np.maximum(0, z)
    S = H @ W2.T + b2
    e = np.exp(S - S.max(axis=1, keepdims=True))
    return z, H, e / e.sum(axis=1, keepdims=True)


def train(X, y, hidden=16, steps=1500, rate=0.2, seed=3):
    """The training loop of the last lesson, with batches of 100."""
    rng = np.random.default_rng(seed)
    p = [rng.normal(0, 0.1, (hidden, X.shape[1])), np.zeros(hidden),
         rng.normal(0, 0.1, (2, hidden)), np.zeros(2)]
    for _ in range(steps):
        pick = rng.integers(0, len(y), 100)
        xs, ys = X[pick], y[pick]
        z, H, P = forward(p, xs)
        P[np.arange(100), ys] -= 1
        dS = P / 100
        dH = (dS @ p[2]) * (z > 0)
        for numbers, slope in zip(p, (dH.T @ xs, dH.sum(0), dS.T @ H, dS.sum(0))):
            numbers -= rate * slope
    return p


def detect(p, image, keep=0.5):
    """Slide the window over every position. Returns (score, box) for scores above keep."""
    found = []
    for top in range(image.shape[0] - SIZE + 1):
        for left in range(image.shape[1] - SIZE + 1):
            patch = image[top:top + SIZE, left:left + SIZE].ravel() / 255 - 0.5
            score = float(forward(p, patch[None, :])[2][0, 1])
            if score > keep:
                box = (left + 1, top + 1, left + SIZE - 1, top + SIZE - 1)
                found.append((score, box))
    return sorted(found, reverse=True)


def iou(a, b):
    """Overlap of two boxes (left, top, right, bottom), from 0 to 1."""
    wide = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    tall = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    both = wide * tall
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return both / (area(a) + area(b) - both)


def suppress(found, limit):
    """Keep the best box, drop those that overlap it by more than limit, repeat."""
    kept = []
    for score, box in found:                 # best first
        if all(iou(box, other) <= limit for _, other in kept):
            kept.append((score, box))
    return kept


def truth_box(row, col):
    return (col - 4, row - 4, col + 5, row + 5)


def count(kept, truth):
    """Match boxes to real balls, best score first. Returns (hits, extras, misses)."""
    free = list(truth)
    hits = 0
    for _, box in kept:
        best = max(free, key=lambda t: iou(box, t), default=None)
        if best is not None and iou(box, best) >= 0.5:
            free.remove(best)               # each real ball can be claimed once
            hits += 1
    return hits, len(kept) - hits, len(free)


# Three test pictures: (balls, square blocks).
SCENES = {
    "apart": ([(9, 9, 200), (20, 30, 210)], [(10, 39, 200)]),
    "touching": ([(15, 17, 205), (15, 24, 195)], [(8, 38, 200)]),
    "dim": ([(10, 12, 200), (21, 34, 135)], [(22, 12, 200)]),
}


def scene(name):
    balls, squares = SCENES[name]
    return draw(balls, squares, seed=5), [truth_box(r, c) for r, c, _ in balls]
