# Balls in four worlds hit the floor at different times. No "if": a mask instead.
import numpy as np

DT = 0.01
height = np.array([0.05, 0.20, 0.50, 1.00])    # one ball in each world
speed = np.zeros(4)
bounces = np.zeros(4, dtype=int)

for step in range(60):
    speed -= 9.81 * DT
    height += speed * DT
    hit = (height < 0) & (speed < 0)           # True in the worlds that hit now
    height = np.where(hit, 0.0, height)
    speed = np.where(hit, -0.8 * speed, speed)
    bounces += hit
    if step % 20 == 19:
        print(f"t={(step + 1) * DT:.1f} s  heights {np.round(height, 3)}  bounces {bounces}")
