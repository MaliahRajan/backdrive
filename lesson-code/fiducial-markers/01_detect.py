"""Draw a marker into a made-up scene, find it, then damage it."""
import cv2 as cv
import numpy as np

words = cv.aruco.getPredefinedDictionary(cv.aruco.DICT_4X4_50)
strict = cv.aruco.ArucoDetector(words, cv.aruco.DetectorParameters())
loose = cv.aruco.DetectorParameters()
loose.errorCorrectionRate = 1.0                # repair as much as this dictionary can
forgiving = cv.aruco.ArucoDetector(words, loose)


def scene(marker):
    """A grey 640 by 480 picture with the marker, on a white card, seen at a slant."""
    card = cv.copyMakeBorder(marker, 40, 40, 40, 40, cv.BORDER_CONSTANT, value=255)
    size = card.shape[0]
    flat = np.float32([[0, 0], [size, 0], [size, size], [0, size]])
    seen = np.float32([[220, 120], [430, 150], [410, 350], [215, 370]])
    H = cv.getPerspectiveTransform(flat, seen)
    return cv.warpPerspective(card, H, (640, 480), borderValue=110)


def look(name, picture, detector=strict):
    corners, ids, rejected = detector.detectMarkers(picture)
    if len(corners) == 0:
        print(f"{name:22s} nothing found")
    else:
        first = corners[0].reshape(4, 2)[0].round().astype(int)
        print(f"{name:22s} id {np.ravel(ids)[0]}, first corner at ({first[0]}, {first[1]})")


marker = cv.aruco.generateImageMarker(words, 7, 240)   # 6 by 6 cells of 40 pixels
look("as printed", scene(marker))
look("turned a quarter", scene(np.rot90(marker, -1).copy()))


def flip(picture, cells):
    out = picture.copy()
    for row, col in cells:                              # inner cells are 0 to 3
        r, c = (row + 1) * 40, (col + 1) * 40
        out[r:r + 40, c:c + 40] = 255 - out[r:r + 40, c:c + 40]
    return out


look("1 cell wrong", scene(flip(marker, [(1, 1)])))
look("  forgiving detector", scene(flip(marker, [(1, 1)])), forgiving)
look("4 cells wrong", scene(flip(marker, [(0, 0), (1, 1), (2, 2), (3, 3)])), forgiving)
covered = marker.copy()
covered[:60, :60] = 255                                 # something over one corner
look("one corner covered", scene(covered), forgiving)
