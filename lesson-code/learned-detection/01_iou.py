# How much do two boxes overlap?  Boxes are (left, top, right, bottom) in pixels.
from _scene import iou

real = (10, 10, 20, 20)
for name, box in [("same box", (10, 10, 20, 20)), ("shifted 2", (12, 10, 22, 20)),
                  ("shifted 5", (15, 10, 25, 20)), ("twice as wide", (5, 10, 25, 20)),
                  ("no overlap", (30, 10, 40, 20))]:
    print(f"{name:14s} IoU {iou(real, box):.2f}")
