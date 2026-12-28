import cv2 as cv
import numpy as np

W, H = 640, 480
true_K = np.array([[500.0, 0, 320], [0, 500.0, 240], [0, 0, 1]])
true_dist = np.array([-0.30, 0.08, 0.0, 0.0, 0.0])

# A chessboard with 8 x 6 squares of 3 cm has 7 x 5 inner corners.
corners_3d = np.zeros((35, 3), np.float32)
corners_3d[:, :2] = np.mgrid[0:7, 0:5].T.reshape(-1, 2) * 0.03

# For each pixel, the line of sight through the bent lens (computed once).
v, u = np.mgrid[0:2 * H, 0:2 * W] / 2 - 0.25
pixels = np.stack([u.ravel(), v.ravel()], axis=1).reshape(-1, 1, 2)
# OpenCV 4 calls the version that accepts a stopping rule undistortPointsIter.
undistort_points = getattr(cv, "undistortPointsIter", cv.undistortPoints)
rays = undistort_points(pixels, true_K, true_dist, R=np.eye(3), P=np.eye(3),
                        criteria=(cv.TERM_CRITERIA_COUNT | cv.TERM_CRITERIA_EPS, 40, 1e-8))
rays = np.concatenate([rays.reshape(-1, 2), np.ones((u.size, 1))], axis=1)


def photograph(turn, place, rng):
    """Draw the board as this camera would see it. turn: rotation vector."""
    R = cv.Rodrigues(np.float64(turn))[0]
    centre = np.array([0.09, 0.06, 0])
    t = np.array(place) - R @ centre                 # put the middle at `place`
    to_board = np.linalg.inv(np.column_stack([R[:, 0], R[:, 1], t]))
    a, b, c = to_board @ rays.T
    x, y = a / c / 0.03 + 1, b / c / 0.03 + 1        # position in squares
    inside = (x >= 0) & (x < 8) & (y >= 0) & (y < 6)
    black = inside & ((np.floor(x) + np.floor(y)) % 2 == 0)
    image = np.full(u.size, 200.0)
    image[black] = 30
    image = image.reshape(2 * H, 2 * W).astype(np.float32)
    image = cv.resize(image, (W, H), interpolation=cv.INTER_AREA)
    return np.clip(image + rng.normal(0, 3, image.shape), 0, 255).astype(np.uint8)


def calibrate(views, seed=1):
    rng = np.random.default_rng(seed)
    found3d, found2d = [], []
    for turn, place in views:
        image = photograph(turn, place, rng)
        ok, corners = cv.findChessboardCorners(image, (7, 5))
        if not ok:
            continue
        stop = (cv.TERM_CRITERIA_EPS | cv.TERM_CRITERIA_MAX_ITER, 30, 0.001)
        found2d.append(cv.cornerSubPix(image, corners, (5, 5), (-1, -1), stop))
        found3d.append(corners_3d)
    rms, K, dist, _, _ = cv.calibrateCamera(found3d, found2d, (W, H), None, None,
                                            flags=cv.CALIB_FIX_K3 | cv.CALIB_ZERO_TANGENT_DIST)
    return len(found2d), rms, K, dist.ravel()


# Twelve views: tilted different ways, and reaching into the edges of the picture.
varied = [((0.0, 0.0, 0.0), (0, 0, 0.30)), ((0.5, 0.0, 0.0), (0, -0.07, 0.34)),
          ((-0.5, 0.0, 0.0), (0, 0.07, 0.34)), ((0.0, 0.5, 0.0), (-0.11, 0, 0.36)),
          ((0.0, -0.5, 0.0), (0.11, 0, 0.36)), ((0.3, 0.3, 0.1), (-0.11, -0.07, 0.38)),
          ((-0.3, 0.3, -0.1), (-0.11, 0.07, 0.38)), ((0.3, -0.3, -0.1), (0.11, -0.07, 0.38)),
          ((-0.3, -0.3, 0.1), (0.11, 0.07, 0.38)), ((0.0, 0.0, 0.8), (0.03, 0, 0.28)),
          ((0.4, -0.2, 1.5), (-0.03, 0.02, 0.33)), ((-0.2, 0.4, -0.6), (0.02, -0.02, 0.42))]
# Twelve views that are nearly all the same: flat on, near the middle, far off.
lazy = [((0.0, 0.0, 0.05 * i), (0.004 * i - 0.02, 0.0, 0.55)) for i in range(12)]

if __name__ == "__main__":
    print("set     photos    rms     fx     fy     cx     cy      k1      k2")
    print("truth                  500.0  500.0  320.0  240.0  -0.300   0.080")
    for name, views in [("varied", varied), ("lazy", lazy)]:
        n, rms, K, dist = calibrate(views)
        print(f"{name:<8}{n:>5}  {rms:>5.2f}  {K[0, 0]:>5.1f}  {K[1, 1]:>5.1f}  "
              f"{K[0, 2]:>5.1f}  {K[1, 2]:>5.1f}  {dist[0]:>6.3f}  {dist[1]:>6.3f}")
