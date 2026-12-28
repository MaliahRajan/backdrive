# Without a bend, two layers are no better than one.
import numpy as np

rng = np.random.default_rng(3)           # seeded: the same numbers every run
W1, b1 = rng.normal(size=(5, 2)), rng.normal(size=5)
W2, b2 = rng.normal(size=(1, 5)), rng.normal(size=1)

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
two_layers = (X @ W1.T + b1) @ W2.T + b2

W = W2 @ W1                              # one matrix that does both
b = W2 @ b1 + b2
one_layer = X @ W.T + b
print("same answers:", np.allclose(two_layers, one_layer))

# "Exactly one of the two" needs answers 0, 1, 1, 0.
target = np.array([0, 1, 1, 0], dtype=float)
A = np.column_stack([X, np.ones(4)])     # weight 1, weight 2, bias
best = np.linalg.lstsq(A, target, rcond=None)[0]
print("best straight fit gives", np.round(A @ best, 2))

s = X.sum(axis=1)
bent = np.maximum(0, s) - 2 * np.maximum(0, s - 1)
print("with a bend we get     ", bent)
