# The loss is small when the right class gets a large share.
import numpy as np

for share in (0.99, 0.9, 0.5, 0.1, 0.01):
    print(f"share for the right class {share:4.2f}   loss {-np.log(share):5.2f}")
