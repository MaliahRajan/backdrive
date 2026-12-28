from _lip import HALF_FOOT, MASS, W, capture, move

v = 0.30                                   # speed given by a push, m/s
xi = capture(0.0, v)
print(f"Push: {v} m/s from standing. Capture point {100 * xi:.2f} cm ahead of the ankle.")

for name, p in [("p short of it, 3 cm", 0.03), ("p exactly on it", xi), ("p past it, 7 cm", 0.07)]:
    print(name)
    for t in (0.0, 0.2, 0.4, 0.8):
        x, s = move(0.0, v, p, t)
        print(f"  t = {t:.1f} s   x = {100 * x:6.2f} cm   speed = {100 * s:6.1f} cm/s")

fastest = HALF_FOOT * W
print(f"Largest speed the foot can stop: {fastest:.3f} m/s, "
      f"a push of {MASS * fastest:.2f} N·s")
