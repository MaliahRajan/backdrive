"""The same two quarter turns, taken in both orders."""
import numpy as np

Rx = np.array([[1, 0, 0],
               [0, 0, -1],
               [0, 1, 0]])      # 90 degrees about x
Rz = np.array([[0, -1, 0],
               [1, 0, 0],
               [0, 0, 1]])      # 90 degrees about z
nose = np.array([1, 0, 0])      # the part's x arrow before turning

print("x first, then z:")
print(Rz @ Rx)
print("nose ends along", Rz @ Rx @ nose)
print("z first, then x:")
print(Rx @ Rz)
print("nose ends along", Rx @ Rz @ nose)

apart = (Rz @ Rx).T @ (Rx @ Rz)
angle = np.degrees(np.arccos((np.trace(apart) - 1) / 2))
print(f"the two results are {angle:.0f} degrees apart")
