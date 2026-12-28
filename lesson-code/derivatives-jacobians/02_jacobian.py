"""The Jacobian two ways: by nudging, and from the formula."""
import numpy as np
from _arm import hand, jacobian, numerical

np.set_printoptions(precision=4, suppress=True)
q = np.radians([30, 60])
print("by nudging:")
print(numerical(hand, q))
print("from the formula:")
print(jacobian(q))
print("they agree:", np.allclose(numerical(hand, q), jacobian(q)))
