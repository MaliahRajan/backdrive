import cv2 as cv
import numpy as np

W, H = 32, 24
LAMPS = {"white": (1.0, 1.0, 1.0), "warm": (0.6, 0.8, 1.0)}


def scene(lamp, ball):
    image = np.full((H, W, 3), 95.0)
    image[1:10, 12:24] = (70, 170, 190)                      # cardboard box
    y, x = np.mgrid[0:H, 0:W]
    image[np.hypot(x - ball, y - 16) <= 4] = (30, 130, 230)  # orange ball
    return np.floor(image * LAMPS[lamp] + 0.5).astype(np.uint8)


def steer(image):
    hsv = cv.cvtColor(image, cv.COLOR_BGR2HSV)
    mask = cv.inRange(hsv, (5, 120, 120), (20, 255, 255))
    contours, _ = cv.findContours(mask, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
    if not contours:
        return None
    m = cv.moments(max(contours, key=cv.contourArea))
    x = m["m10"] / m["m00"]
    return x, (x - W / 2) / (W / 2)


for lamp in ("white", "warm"):
    for ball in (6, 16, 26):
        x, s = steer(scene(lamp, ball))
        print(f"{lamp:<5} ball at {ball:>2}: found x = {x:4.1f}, steer {s:+.2f}")
