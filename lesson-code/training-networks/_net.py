"""Shared by the programs: made-up data and a network with one hidden layer."""
import numpy as np


class Random:
    """A small repeatable random number source, the same one the lab uses."""

    def __init__(self, seed):
        self.state = seed

    def next(self):                      # a number between 0 and 1
        self.state = (self.state * 48271) % 2147483647
        return self.state / 2147483647


def data(count, seed, wrong=0.0):
    """Points in a square; label 1 means the grab worked (inside a circle)."""
    r = Random(seed)
    X, y = [], []
    for _ in range(count):
        a, b = 2 * r.next() - 1, 2 * r.next() - 1
        label = 1 if a * a + b * b < 0.5 else 0
        if r.next() < wrong:             # some labels are written down wrongly
            label = 1 - label
        X.append((a, b))
        y.append(label)
    return np.array(X), np.array(y)


def start(hidden, seed=7):
    """Small random numbers to begin from: W1, b1, W2, b2."""
    r = Random(seed)

    def draw(n):
        return np.array([2 * r.next() - 1 for _ in range(n)])

    return [draw(2 * hidden).reshape(hidden, 2), draw(hidden),
            draw(2 * hidden).reshape(2, hidden), np.zeros(2)]


def forward(p, X):
    W1, b1, W2, b2 = p
    z = X @ W1.T + b1
    H = np.maximum(0, z)                                  # ReLU
    S = H @ W2.T + b2                                     # two scores
    e = np.exp(S - S.max(axis=1, keepdims=True))
    return z, H, e / e.sum(axis=1, keepdims=True)         # softmax


def loss(p, X, y):
    P = forward(p, X)[2]
    return -np.log(P[np.arange(len(y)), y] + 1e-12).mean()


def gradients(p, X, y):
    """Backpropagation: from the loss back towards the first layer."""
    W1, b1, W2, b2 = p
    z, H, P = forward(p, X)
    dS = P.copy()
    dS[np.arange(len(y)), y] -= 1                         # share minus 1 or 0
    dS /= len(y)
    dH = (dS @ W2) * (z > 0)                              # back through ReLU
    return [dH.T @ X, dH.sum(axis=0), dS.T @ H, dS.sum(axis=0)]


def step(p, X, y, rate):
    for numbers, slope in zip(p, gradients(p, X, y)):
        numbers -= rate * slope                           # changes p itself


def accuracy(p, X, y):
    return (forward(p, X)[2].argmax(axis=1) == y).mean()
