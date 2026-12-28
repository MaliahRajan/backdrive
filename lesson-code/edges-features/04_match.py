import cv2 as cv
import numpy as np

W, H = 320, 240


def patterned():
    """A poster of 60 random grey rectangles: plenty of different corners."""
    rng = np.random.default_rng(3)
    image = np.full((H, W), 90, dtype=np.uint8)
    for _ in range(60):
        x, y = int(rng.integers(20, W - 60)), int(rng.integers(20, H - 50))
        w, h = int(rng.integers(8, 40)), int(rng.integers(8, 30))
        cv.rectangle(image, (x, y), (x + w, y + h), int(rng.integers(0, 256)), -1)
    return image


def tiles():
    """Floor tiles: the same corner again and again."""
    y, x = np.mgrid[0:H, 0:W]
    return np.where((x // 32 + y // 32) % 2 == 0, 60, 190).astype(np.uint8)


# The second picture: the camera has turned 10 degrees and moved a little.
M = cv.getRotationMatrix2D((W / 2, H / 2), 10, 1.0)
M[:, 2] += (12, 6)
orb = cv.ORB_create(nfeatures=200)
matcher = cv.BFMatcher(cv.NORM_HAMMING, crossCheck=True)

for name, first in [("rectangles", patterned()), ("tiles", tiles())]:
    second = cv.warpAffine(first, M, (W, H), borderValue=90)
    points1, words1 = orb.detectAndCompute(first, None)
    points2, words2 = orb.detectAndCompute(second, None)
    matches = matcher.match(words1, words2)
    right = 0
    for m in matches:
        truth = M @ (*points1[m.queryIdx].pt, 1)  # where the point really went
        miss = np.linalg.norm(truth - points2[m.trainIdx].pt)
        right += miss < 4
    print(f"{name:<10} {len(matches):>3} matches, {right:>3} within 4 pixels of the truth")

    # The ratio test needs the two closest candidates, so no cross checking here.
    two = cv.BFMatcher(cv.NORM_HAMMING).knnMatch(words1, words2, k=2)
    kept = [a for a, b in two if a.distance < 0.75 * b.distance]
    right = 0
    for m in kept:
        truth = M @ (*points1[m.queryIdx].pt, 1)
        right += np.linalg.norm(truth - points2[m.trainIdx].pt) < 4
    print(f"  ratio test keeps {len(kept):>3}, {right:>3} of them right")
print("descriptor size:", words1.shape[1], "bytes")
