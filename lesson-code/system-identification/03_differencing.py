"""Speed and acceleration come from differences of encoder readings. How far apart?"""
from _data import DT, fit

print("half-width      J       b       c       g")
for w in (1, 2, 5, 10, 20):
    p = fit("rich", w=w)
    print(f"{w * DT * 1000:5.0f} ms  " + " ".join(f"{x:7.3f}" for x in p))
