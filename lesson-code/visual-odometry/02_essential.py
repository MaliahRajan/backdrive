"""Camera motion from matched points with OpenCV, when a quarter of the matches are wrong."""
import cv2 as cv
import numpy as np

rng = np.random.default_rng(3)
cv.setRNGSeed(3)
K = np.array([[400, 0, 320], [0, 400, 240], [0, 0, 1]], dtype=float)


def pixels(points):
    p = points @ K.T
    return p[:, :2] / p[:, 2:]


points = rng.uniform((-3, -1.5, 3), (3, 1.5, 9), (120, 3))
a = np.radians(5)
turn = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])


def views(step):
    """Pixels before and after the camera moves by `step` and turns 5 degrees right."""
    one = pixels(points) + rng.normal(0, 0.3, (120, 2))
    two = pixels((points - step) @ turn) + rng.normal(0, 0.3, (120, 2))
    two[:30] = rng.uniform((0, 0), (640, 480), (30, 2))       # 30 matches are nonsense
    return one, two


def estimate(one, two):
    E, mask = cv.findEssentialMat(one, two, K, method=cv.RANSAC, prob=0.999, threshold=1.0)
    agree = int(mask.sum())
    count, R, t, _ = cv.recoverPose(E[:3], one, two, K, mask=mask.copy())
    angle = np.degrees(np.linalg.norm(cv.Rodrigues(R)[0]))
    way = -R.T @ t.ravel()                                     # where the camera went
    return agree, count, angle, way


step = np.array([0.3, 0.0, 0.4])
agree, count, angle, way = estimate(*views(step))
print("truth: turn 5.0 degrees, step (0.30, 0.00, 0.40), length 0.50 m")
print(f"matches that agree   {agree} of 120")
print(f"turn found           {angle:.1f} degrees")
print(f"direction found      {way.round(2)}")
print(f"its length           {np.linalg.norm(way):.2f}")

print("\nthe same turn with no step at all")
agree, count, angle, way = estimate(*views(np.zeros(3)))
print(f"matches that agree   {agree} of 120")
print(f"turn found           {angle:.1f} degrees")
print(f"direction 'found'    {way.round(2)}")
