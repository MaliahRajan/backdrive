# Self-attention on four items at once, and what it does not know.
import numpy as np


def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


rng = np.random.default_rng(1)
Wq, Wk, Wv = (rng.normal(size=(3, 3)) for _ in range(3))


def attend(X, causal=False):
    Q, K, V = X @ Wq, X @ Wk, X @ Wv                   # one row per item
    scores = Q @ K.T / np.sqrt(K.shape[1])             # every item with every item
    if causal:                                         # no looking ahead
        later = np.triu(np.ones_like(scores), k=1) == 1
        scores = np.where(later, -np.inf, scores)
    A = softmax(scores)
    return A, A @ V


X = rng.normal(size=(4, 3))                            # 4 items, 3 numbers each
A, Y = attend(X)
print("X", X.shape, " A", A.shape, " Y", Y.shape)
print("each row of A adds to", np.round(A.sum(axis=1), 3))

order = [2, 0, 3, 1]                                   # shuffle the items
print("shuffled input gives shuffled output:", np.allclose(attend(X[order])[1], Y[order]))

place = np.arange(4)[:, None] * np.array([0.5, -0.3, 0.2])   # a mark for position
print("and with a position added:          ",
      np.allclose(attend(X[order] + place)[1], attend(X + place)[1][order]))

print("shares when later items are hidden:")
print(np.round(attend(X, causal=True)[0], 2))
