import cv2 as cv
import numpy as np

W, H = 320, 240
f, B = 500.0, 0.06
rng = np.random.default_rng(2)


def speckle(shape):
    small = rng.integers(0, 256, (shape[0] // 2, shape[1] // 2)).astype(np.uint8)
    return cv.resize(small, (shape[1], shape[0]), interpolation=cv.INTER_NEAREST)


# A wall 1.5 m away (disparity 20) with a box 0.75 m away (disparity 40) in front.
wall = speckle((H, W + 64))
box = speckle((100, 100))
left = wall[:, :W].copy()
right = wall[:, 20:W + 20].copy()                # everything moves 20 pixels left
left[70:170, 140:240] = box
right[70:170, 140 - 40:240 - 40] = box           # the box moves 40

matcher = cv.StereoBM_create(numDisparities=64, blockSize=15)
disparity = matcher.compute(left, right) / 16.0  # stored as 16 times the value


def report(name, region, true_d):
    d = disparity[region]
    found = d[d >= 0]
    good = np.mean(np.abs(d - true_d) <= 1)
    if found.size == 0:
        print(f"{name:<22} {100 * good:5.1f}% right   no answer anywhere")
        return
    middle = np.median(found)
    print(f"{name:<22} {100 * good:5.1f}% right   median {middle:5.1f} px  ->  {f * B / middle:.2f} m")


report("box (0.75 m)", (slice(80, 160), slice(150, 230)), 40)
report("wall (1.50 m)", (slice(180, 230), slice(80, 300)), 20)
report("wall left of the box", (slice(80, 160), slice(122, 138)), 20)
report("left border", (slice(10, 230), slice(0, 60)), 20)
