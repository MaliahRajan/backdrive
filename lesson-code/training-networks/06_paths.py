# Slopes through two paths add up; then check every slope of a whole network.
import numpy as np

from _net import data, gradients, loss, start

slope_s = np.array([0.7, -0.7])            # at the scores: miss, success
w_out = np.array([-1.0, 2.0])              # from one hidden output h to each
for name, s, w in zip(("miss   ", "success"), slope_s, w_out):
    print(f"path through {name}  {s:5.2f} x {w:5.2f} = {s * w:5.2f}")
print(f"slope at h, both added:            {slope_s @ w_out:5.2f}")

X, y = data(5, seed=11)                    # 5 examples, 3 hidden neurons
p = start(hidden=3)
h = 1e-6
worst = 0.0
for numbers, slopes in zip(p, gradients(p, X, y)):
    for i in range(numbers.size):
        keep = numbers.flat[i]             # the i-th number of the table
        numbers.flat[i] = keep + h
        up = loss(p, X, y)
        numbers.flat[i] = keep - h
        down = loss(p, X, y)
        numbers.flat[i] = keep
        worst = max(worst, abs((up - down) / (2 * h) - slopes.flat[i]))
count = sum(numbers.size for numbers in p)
print(f"{count} slopes compared with nudging; all agree: {worst < 1e-6}")
