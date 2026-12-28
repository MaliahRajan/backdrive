import cv2 as cv
import numpy as np

# A dark patch with one noisy bright speck and a real bright object.
image = np.full((5, 9), 40, dtype=np.uint8)
image[2, 1] = 250                 # a speck
image[1:4, 5:8] = 250             # the object

blurred = cv.blur(image, (3, 3))  # each pixel becomes the mean of a 3 x 3 window
_, mask_raw = cv.threshold(image, 150, 255, cv.THRESH_BINARY)
_, mask_blur = cv.threshold(blurred, 150, 255, cv.THRESH_BINARY)

print("middle row, before:", image[2])
print("middle row, blurred:", blurred[2])
print("white pixels without blur:", cv.countNonZero(mask_raw))
print("white pixels with blur:   ", cv.countNonZero(mask_blur))
print("speck still white:", bool(mask_blur[2, 1]))
