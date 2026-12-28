"""A pose from keypoints, one of them badly wrong, then handed on to the robot's frame."""
import cv2 as cv
import numpy as np

cv.setRNGSeed(1)
rng = np.random.default_rng(8)
K = np.array([[600, 0, 320], [0, 600, 240], [0, 0, 1]], dtype=float)

# Eight corners of a carton 8 x 6 x 4 cm, in its own frame, origin at its centre.
corners = np.array([[x, y, z] for x in (-0.04, 0.04) for y in (-0.03, 0.03) for z in (-0.02, 0.02)])
true_rvec = np.array([2.6, 0.3, 0.4])
true_tvec = np.array([0.05, 0.02, 0.50])

pixels, _ = cv.projectPoints(corners, true_rvec, true_tvec, K, None)
pixels = pixels.reshape(-1, 2) + rng.normal(0, 0.5, (8, 2))   # what a network might report
pixels[5] += (45, -30)                                        # one keypoint badly wrong


def report(name, rvec, tvec):
    R, truth = cv.Rodrigues(rvec)[0], cv.Rodrigues(true_rvec)[0]
    angle = np.degrees(np.arccos(np.clip((np.trace(truth.T @ R) - 1) / 2, -1, 1)))
    off = 100 * np.linalg.norm(tvec.ravel() - true_tvec)
    print(f"{name:12s} position off {off:5.1f} cm, turn off {angle:5.1f} degrees")
    return R


ok, rvec, tvec = cv.solvePnP(corners, pixels, K, None)
report("all eight", rvec, tvec)
ok, rvec, tvec, good = cv.solvePnPRansac(corners, pixels, K, None, reprojectionError=3.0,
                                         flags=cv.SOLVEPNP_EPNP)
# A solver that fails can still hand back numbers. Never pass them on.
if not ok or good is None or len(good) < 6:
    raise SystemExit("too few keypoints agree: no pose")
R = report("with RANSAC", rvec, tvec)
print(f"points it kept: {np.ravel(good).tolist()}")

# The camera looks straight down from 60 cm, 30 cm in front of the robot's base.
T_base_camera = np.array([[0, -1, 0, 0.30], [-1, 0, 0, 0.0], [0, 0, -1, 0.60], [0, 0, 0, 1]])
T_camera_object = np.eye(4)
T_camera_object[:3, :3], T_camera_object[:3, 3] = R, tvec.ravel()
T_base_object = T_base_camera @ T_camera_object
x, y, z = T_base_object[:3, 3]
# Refuse what cannot be: behind the camera, under the table, too high or out of reach.
if not (tvec[2, 0] > 0 and 0.0 < z < 0.25 and np.hypot(x, y) < 0.50):
    raise SystemExit("pose is not plausible: do not move")
print(f"object in the base frame: {T_base_object[:3, 3].round(3)}")
