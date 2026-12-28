"""Search for the best controller inside each model, then try it on the real cart."""
from _world import best, drive, fit, model, real, record

for name, size in [("gentle data", 2), ("hard data", 8)]:
    imagined = model(fit(record(size)))
    kp, kd = best(imagined)
    for label, step in [("in the model", imagined), ("on the cart ", real)]:
        xs, cost = drive(step, kp, kd)
        print(f"{name:11s}  kp={kp:2d} kd={kd:2d}  {label}: average miss {100 * cost:4.1f} cm, "
              f"farthest {max(xs):.2f} m")
