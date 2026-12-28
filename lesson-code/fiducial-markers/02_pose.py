"""From four corners to a pose with solvePnP. Both possible answers are printed."""
import cv2 as cv
import numpy as np

K = np.array([[600, 0, 320], [0, 600, 240], [0, 0, 1]], dtype=float)
SIDE = 0.10                                        # printed width, metres
# The four corners in the marker's own frame, in the order IPPE_SQUARE demands.
square = np.array([[-1, 1, 0], [1, 1, 0], [1, -1, 0], [-1, -1, 0]]) * SIDE / 2


def turned(tilt):
    """A marker facing the camera, then turned so that its right side is farther by `tilt` degrees."""
    face = np.diag([1.0, -1.0, -1.0])               # marker z points back at the camera
    a = np.radians(-tilt)
    about_up = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    return about_up @ face


def solve(distance, tilt, noise, side_believed=SIDE):
    rvec = cv.Rodrigues(turned(tilt))[0]
    corners, _ = cv.projectPoints(square, rvec, np.array([0.0, 0.0, distance]), K, None)
    corners = corners.reshape(4, 2) + np.random.default_rng(6).normal(0, noise, (4, 2))
    model = square * side_believed / SIDE
    n, rvecs, tvecs, errors = cv.solvePnPGeneric(model, corners, K, None,
                                                 flags=cv.SOLVEPNP_IPPE_SQUARE)
    for i in range(n):
        R = cv.Rodrigues(rvecs[i])[0]
        out = R[:, 2]                                # the direction the marker faces
        found = np.degrees(np.arctan2(out[0], -out[2]))
        print(f"   answer {i + 1}: Z = {tvecs[i][2, 0]:.3f} m, tilt {found:6.1f} deg, "
              f"error {errors[i, 0]:.2f} px")


print("0.5 m, tilted 30 degrees, corners good to 0.3 px")
solve(0.5, 30, 0.3)
print("2.5 m, tilted 10 degrees, corners good to 0.3 px")
solve(2.5, 10, 0.3)
print("0.5 m, tilted 30 degrees, but the print is 90 mm and we say 100")
solve(0.5, 30, 0.0, side_believed=SIDE / 0.9)
