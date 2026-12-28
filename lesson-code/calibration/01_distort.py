import cv2 as cv
import numpy as np

f, cx, cy = 500.0, 320.0, 240.0
K = np.array([[f, 0, cx], [0, f, cy], [0, 0, 1]])
k1, k2 = -0.30, 0.08                    # a wide lens: negative k1 pulls outwards points in


def distort(x, y):
    r2 = x * x + y * y
    scale = 1 + k1 * r2 + k2 * r2 * r2
    return x * scale, y * scale


print(" straight lens    bent lens   moved by")
for x in (0.0, 0.1, 0.3, 0.5, 0.64):
    u = f * x + cx
    u_bent = f * distort(x, 0.0)[0] + cx
    print(f"{u:>12.1f} {u_bent:>12.1f} {u_bent - u:>10.1f}")

# OpenCV uses the same formula. Its list is k1, k2, p1, p2, k3.
point = np.float64([[0.4, 0.3, 1.0]])
image, _ = cv.projectPoints(point, np.zeros(3), np.zeros(3), K, np.float64([k1, k2, 0, 0, 0]))
xd, yd = distort(0.4, 0.3)
print(f"ours:   ({f * xd + cx:.2f}, {f * yd + cy:.2f})")
print(f"OpenCV: ({image[0, 0, 0]:.2f}, {image[0, 0, 1]:.2f})")
