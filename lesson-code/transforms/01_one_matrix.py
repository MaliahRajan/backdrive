"""One 3 x 3 matrix that turns a point and then shifts it."""
import numpy as np


def transform(deg, x, y):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[c, -s, x], [s, c, y], [0.0, 0.0, 1.0]])


np.set_printoptions(precision=3, suppress=True)
T = transform(90, 0.173, 0.100)          # the link's frame, as seen from the table
print(T)

mark = np.array([0.10, 0.05, 1.0])       # a point: note the 1 at the end
ahead = np.array([1.0, 0.0, 0.0])        # a direction: note the 0 at the end
print("the mark on the table: ", (T @ mark)[:2])
print("'ahead' on the table:  ", (T @ ahead)[:2])
