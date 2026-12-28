# Attention: a weighted average, with weights worked out from the input.
import numpy as np


def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


names = ["ball", "cup", "box"]
keys = np.array([[1.0, 0.0], [0.0, 1.0], [-1.0, 0.0]])   # what each item is
values = np.array([80.0, 45.0, 120.0])                   # its distance in cm

for length in (1.0, 5.0):
    query = length * np.array([0.0, 1.0])                # "looking for a cup"
    shares = softmax(keys @ query)                       # one dot product each
    text = "  ".join(f"{n} {s:.3f}" for n, s in zip(names, shares))
    print(f"query length {length:g}:  {text}   answer {shares @ values:5.1f} cm")
