# Softmax turns any scores into positive shares that add up to 1.
import numpy as np


def softmax(scores):
    e = np.exp(scores - scores.max())    # subtracting the largest avoids overflow
    return e / e.sum()


names = ["ball", "cup", "floor"]
for scores in ([2.0, 1.0, 0.1], [12.0, 11.0, 10.1], [20.0, 10.0, 1.0]):
    p = softmax(np.array(scores))
    shares = "  ".join(f"{n} {v:.3f}" for n, v in zip(names, p))
    print(f"{str(scores):20s} {shares}")
