import cv2 as cv
import numpy as np

W, H = 160, 120
rng = np.random.default_rng(1)

# A grey floor, a ball and a box, with a little camera noise.
scene = np.full((H, W), 90.0)
scene[20:55, 20:60] = 160                                    # box
y, x = np.mgrid[0:H, 0:W]
scene[np.hypot(x - 105, y - 70) <= 25] = 180                 # ball
noisy = np.clip(scene + rng.normal(0, 8, scene.shape), 0, 255).astype(np.uint8)
smooth = cv.GaussianBlur(noisy, (5, 5), 0)

print("image   low high  edge pixels")
for name, image, low, high in [("noisy", noisy, 30, 60), ("smooth", smooth, 30, 60),
                               ("smooth", smooth, 80, 160), ("smooth", smooth, 250, 400)]:
    edges = cv.Canny(image, low, high)
    print(f"{name:<7} {low:>3} {high:>4}  {cv.countNonZero(edges):>11}")
