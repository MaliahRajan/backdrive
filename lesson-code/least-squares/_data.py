"""Made-up readings from a distance sensor. Distances are in units of 10 cm (decimetres)."""
import numpy as np

true = np.array([1.0, 2.0, 3.0, 4.0, 5.0])
reading = np.array([1.21, 2.18, 3.25, 4.19, 5.22])
u = true - 3.0                      # measured from the middle distance, 30 cm


def cost(a, c, y=reading, x=u):
    miss = a * x + c - y
    return np.sum(miss ** 2)
