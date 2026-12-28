import cv2 as cv
import numpy as np

f, cx, cy = 500.0, 320.0, 240.0        # focal length and image centre, in pixels
K = np.array([[f, 0, cx], [0, f, cy], [0, 0, 1]])


def project(point):
    """Camera frame: X right, Y down, Z forward, in metres."""
    X, Y, Z = point
    return f * X / Z + cx, f * Y / Z + cy


points = [(0.0, 0.0, 1.0), (0.2, 0.1, 1.0), (0.2, 0.1, 2.0), (0.4, 0.2, 2.0)]
print("point (m)          our pixel      with K         OpenCV")
for p in points:
    u, v = project(p)
    a, b, s = K @ p                     # K gives (u * Z, v * Z, Z)
    image, _ = cv.projectPoints(np.float64([p]), np.zeros(3), np.zeros(3), K, None)
    cu, cw = image[0, 0]
    print(f"{str(p):<18} ({u:.0f}, {v:.0f})     ({a / s:.0f}, {b / s:.0f})     ({cu:.0f}, {cw:.0f})")
