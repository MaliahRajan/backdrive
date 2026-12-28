# Nobody tells it what matches what: gradient descent finds out.
import numpy as np


def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


rng = np.random.default_rng(4)
codes = np.eye(3)                                    # red, green, blue
count = 200
items = np.array([rng.permutation(3) for _ in range(count)])   # order of colours
distance = rng.uniform(0.2, 2.0, size=(count, 3))    # metres, in the same order
asked = rng.integers(0, 3, size=count)               # which colour is wanted
target = distance[items == asked[:, None]]

Q = codes[asked]                                     # (200, 3)
K = codes[items]                                     # (200, 3, 3)


def loss(M):
    scores = np.einsum("nd,de,nie->ni", Q, M, K)     # question, matrix, key
    answer = (softmax(scores) * distance).sum(axis=1)
    return ((answer - target) ** 2).mean()


M = np.zeros((3, 3))                                 # knows nothing yet
for step in range(301):
    if step % 100 == 0:
        print(f"step {step:3d}   loss {loss(M):.4f}")
    grad = np.zeros_like(M)
    for i in range(9):                               # nudge each number
        nudge = np.zeros(9)
        nudge[i] = 1e-5
        nudge = nudge.reshape(3, 3)
        grad.flat[i] = (loss(M + nudge) - loss(M - nudge)) / 2e-5
    M -= 10 * grad
print(np.round(M, 1))
