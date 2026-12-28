# A network is matrices: one row of weights for each neuron.
import numpy as np


def relu(z):
    return np.maximum(0, z)


W1 = np.array([[1.0, 1.0],               # hidden neuron 1
               [1.0, 1.0]])              # hidden neuron 2
b1 = np.array([0.0, -1.0])
W2 = np.array([[1.0, -2.0]])             # the one output neuron
b2 = np.array([0.0])

x = np.array([1.0, 0.0])                 # one example: two inputs
h = relu(W1 @ x + b1)
y = W2 @ h + b2
print("one example  h =", h, " y =", y)

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
H = relu(X @ W1.T + b1)                  # one row per example
Y = H @ W2.T + b2
print("shapes  X", X.shape, " H", H.shape, " Y", Y.shape)
print("four answers", Y.ravel())

count = W1.size + b1.size + W2.size + b2.size
print("numbers to choose:", count)
