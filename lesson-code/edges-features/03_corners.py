import cv2 as cv
import numpy as np

# A bright square on a dark floor.
image = np.full((60, 60), 50, dtype=np.uint8)
image[20:45, 20:45] = 200


def change(x, y, dx, dy):
    """Move a 9 by 9 window by (dx, dy) and add up the squared differences."""
    a = image[y - 4:y + 5, x - 4:x + 5].astype(float)
    b = image[y - 4 + dy:y + 5 + dy, x - 4 + dx:x + 5 + dx].astype(float)
    return int(((a - b) ** 2).sum())


print("window     right      down  diagonal")
for name, x, y in [("flat", 10, 10), ("edge", 20, 32), ("corner", 20, 20)]:
    print(f"{name:<7} {change(x, y, 2, 0):>8}  {change(x, y, 0, 2):>8}  {change(x, y, 2, 2):>8}")

# OpenCV's corner finder: at most 10, at least 1/10 as strong as the best, 5 pixels apart.
corners = cv.goodFeaturesToTrack(image, 10, 0.1, 5)
print("corners found:", len(corners))
for x, y in sorted((int(c[0][0]), int(c[0][1])) for c in corners):
    print(f"  x = {x}, y = {y}")
