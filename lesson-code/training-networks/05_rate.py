# A step size that is too large destroys what was learned.
from _net import data, loss, start, step

X, y = data(200, seed=11)
p = start(hidden=8)
for n in range(200):
    step(p, X, y, rate=2.0)
print(f"after 200 steps at rate 2    loss {loss(p, X, y):.3f}")
for n in range(1, 4):
    step(p, X, y, rate=20.0)
    print(f"then {n} step(s) at rate 20    loss {loss(p, X, y):.3f}")
