import cv2 as cv
import numpy as np

K = np.array([[500.0, 0, 320], [0, 500.0, 240], [0, 0, 1]])
dist = np.float64([-0.30, 0.08, 0, 0, 0])

# Five points on one straight edge in the world, near the top of the picture.
line = np.float64([[x, -0.4, 1.0] for x in (-0.6, -0.3, 0.0, 0.3, 0.6)])
seen, _ = cv.projectPoints(line, np.zeros(3), np.zeros(3), K, dist)
# OpenCV 4 calls the version that accepts a stopping rule undistortPointsIter.
undistort_points = getattr(cv, "undistortPointsIter", cv.undistortPoints)
fixed = undistort_points(seen, K, dist, R=np.eye(3), P=K,
                         criteria=(cv.TERM_CRITERIA_COUNT | cv.TERM_CRITERIA_EPS, 40, 1e-8))

print("height in the picture, v, of the five points")
print("through the lens:", [round(float(v), 1) for v in seen[:, 0, 1]])
print("after undistort: ", [round(float(v), 1) for v in fixed[:, 0, 1]])
