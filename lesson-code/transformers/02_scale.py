# Longer vectors give larger dot products, so attention divides them down.
import numpy as np


def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


rng = np.random.default_rng(0)
print("length d   typical dot   largest share   after dividing by sqrt(d)")
for d in (4, 64, 1024):
    q = rng.normal(size=(2000, d))                # 2000 trials
    k = rng.normal(size=(2000, 8, d))             # 8 items in each
    dots = (k @ q[:, :, None])[:, :, 0]
    raw = softmax(dots).max(axis=1).mean()
    scaled = softmax(dots / np.sqrt(d)).max(axis=1).mean()
    print(f"{d:8d}   {dots.std():11.1f}   {raw:13.2f}   {scaled:25.2f}")
