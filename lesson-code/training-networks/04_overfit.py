# Few examples, one of them wrong: the network learns the mistake too.
from _net import accuracy, data, start, step

X, y = data(24, seed=5, wrong=0.15)
X_test, y_test = data(400, seed=99)

for hidden in (2, 4, 32):
    p = start(hidden)
    for n in range(2000):
        step(p, X, y, rate=0.5)
    print(f"{hidden:3d} hidden   train right {accuracy(p, X, y):6.1%}   test right {accuracy(p, X_test, y_test):6.1%}")
