# Train the network with 8 hidden neurons on 200 examples.
from _net import accuracy, data, loss, start, step

X, y = data(200, seed=11)
X_test, y_test = data(400, seed=99)          # never used to change anything

p = start(hidden=8)
print(" steps   loss   train right   test right")
for n in range(601):
    if n in (0, 50, 100, 200, 400, 600):
        print(f"{n:6d}  {loss(p, X, y):.3f}   {accuracy(p, X, y):11.1%}   {accuracy(p, X_test, y_test):10.1%}")
    step(p, X, y, rate=2.0)
