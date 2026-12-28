import numpy as np

rng = np.random.default_rng(3)

# One row of each picture, 60 pixels long. The left camera sees these three surfaces.
speckled = rng.integers(40, 220, 20)                 # pixels 0 to 19
plain = np.full(20, 120)                             # pixels 20 to 39
stripes = np.tile([60, 60, 60, 200, 200, 200], 4)[:20]  # pixels 40 to 59
left = np.concatenate([speckled, plain, stripes])

# All of it is at one depth, so the right camera sees it 8 pixels further left.
true_d = 8
right = np.concatenate([left[true_d:], rng.integers(40, 220, true_d)])
right = np.clip(right + rng.integers(-2, 3, 60), 0, 255)     # a little noise


def costs(x, half=3):
    """Sum of absolute differences for every shift d from 0 to 15."""
    window = left[x - half:x + half + 1]
    return [int(np.abs(window - right[x - d - half:x - d + half + 1]).sum()) for d in range(16)]


for name, x in [("speckled", 19), ("plain", 31), ("stripes", 50)]:
    c = costs(x)
    best = int(np.argmin(c))
    near = [d for d in range(16) if c[d] <= c[best] + 30]
    print(f"{name:<9} best shift {best:>2}  (true 8)  shifts nearly as good: {near}")
