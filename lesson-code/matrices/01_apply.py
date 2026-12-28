"""One matrix, applied to the corners of a shape."""
import numpy as np

# Three corners of a triangle, one per column, in centimetres.
corners = np.array([[0, 4, 0],
                    [0, 0, 2]])

quarter = np.array([[0, -1],
                    [1, 0]])

print("shape of the matrix ", quarter.shape)
print("shape of the corners", corners.shape)
print("turned corners:")
print(quarter @ corners)

p = np.array([4, 2])
print("one point", p, "goes to", quarter @ p)
