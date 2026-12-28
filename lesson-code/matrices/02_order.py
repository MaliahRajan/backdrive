"""Stretch then turn is not the same as turn then stretch."""
import numpy as np

stretch = np.array([[2, 0],
                    [0, 1]])
turn = np.array([[0, -1],
                 [1, 0]])
p = np.array([3, 1])

print("stretch first, then turn:")
print(turn @ stretch)
print("turn first, then stretch:")
print(stretch @ turn)
print("point", p, "->", turn @ stretch @ p, "or", stretch @ turn @ p)
print("item by item, a different thing:")
print(turn * stretch)
