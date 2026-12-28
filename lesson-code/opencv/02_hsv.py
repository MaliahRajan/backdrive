import cv2 as cv
import numpy as np

lamps = {"white": (1.0, 1.0, 1.0), "warm": (0.6, 0.8, 1.0), "cool": (1.0, 0.9, 0.7)}
things = {"ball": (30, 130, 230), "box": (70, 170, 190), "floor": (95, 95, 95)}

print("light        thing   B   G   R     H   S   V   in range")
for lamp, level in [("white", 1.0), ("white", 0.5), ("warm", 1.0), ("cool", 1.0)]:
    for name, colour in things.items():
        bgr = [int(c * level * f + 0.5) for c, f in zip(colour, lamps[lamp])]
        pixel = np.uint8([[bgr]])
        h, s, v = (int(n) for n in cv.cvtColor(pixel, cv.COLOR_BGR2HSV)[0, 0])
        inside = cv.inRange(cv.cvtColor(pixel, cv.COLOR_BGR2HSV), (5, 120, 120), (20, 255, 255))[0, 0] > 0
        print(f"{lamp:<5} {level:.1f}   {name:<5} {bgr[0]:>3} {bgr[1]:>3} {bgr[2]:>3}   {h:>3} {s:>3} {v:>3}   {'yes' if inside else 'no'}")
