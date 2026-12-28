from math import atan, degrees

from _lip import H, W, move

print(f"omega = sqrt(9.81 / {H}) = {W:.3f} per second")
print("A lean of 1 cm, at rest, ankle relaxed so the push stays at p = 0:")
print(" time    ahead   speed     lean")
for t in (0.0, 0.1, 0.2, 0.3, 0.4, 0.5):
    x, v = move(0.01, 0.0, 0.0, t)
    print(f"{t:4.1f} s {100 * x:6.1f} cm {100 * v:5.1f} cm/s {degrees(atan(x / H)):5.1f} deg")

print("The same lean, with the push held at different places for 0.3 s:")
for p in (0.0, 0.005, 0.01, 0.02):
    x, v = move(0.01, 0.0, p, 0.3)
    print(f"  p = {100 * p:3.1f} cm -> x = {100 * x:5.2f} cm, speed {100 * v:6.2f} cm/s")
