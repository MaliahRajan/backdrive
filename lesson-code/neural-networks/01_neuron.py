# One neuron: a weighted sum, a bias term and a bend.
import numpy as np


def relu(z):
    return np.maximum(0, z)              # negative becomes 0, positive is kept


weights = np.array([-2.0, 3.0])          # for distance in m, speed in m/s
bias = 0.5

cases = np.array([[1.00, 0.2],
                  [0.50, 0.2],
                  [0.50, 0.6],
                  [0.10, 0.6]])

print("distance  speed    sum  output")
for x in cases:
    z = weights @ x + bias               # multiply pair by pair, add, add bias
    print(f"{x[0]:6.2f} m  {x[1]:.1f}  {z:6.2f}  {relu(z):6.2f}")
