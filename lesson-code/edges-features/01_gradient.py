import cv2 as cv
import numpy as np

# A dark floor (40) meeting a bright wall (200), as a 5 by 6 grey image.
image = np.full((5, 6), 40, dtype=np.uint8)
image[:, 3:] = 200

# Sobel measures how fast brightness changes: across (1, 0), then down (0, 1).
gx = cv.Sobel(image, cv.CV_64F, 1, 0, ksize=3)
gy = cv.Sobel(image, cv.CV_64F, 0, 1, ksize=3)
print("one row of the image:", image[2])
print("change across:       ", gx[2].astype(int))
print("change down:         ", gy[2].astype(int))

# The same step the other way round, bright on the left.
flipped = cv.Sobel(image[:, ::-1], cv.CV_64F, 1, 0, ksize=3)
print("flipped step:        ", flipped[2].astype(int))

# Asking for an 8-bit answer throws away negative changes and clips large ones.
lost = cv.Sobel(image[:, ::-1], cv.CV_8U, 1, 0, ksize=3)
print("flipped, 8-bit:      ", lost[2])
