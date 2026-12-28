# Eight worlds with different rod lengths. A world that falls is reset on its own.
import numpy as np

rng = np.random.default_rng(1)           # seeded: the same numbers every run
N, DT = 8, 0.02
length = rng.uniform(0.15, 0.25, N)      # each world gets its own rod length, m
angle = rng.uniform(-0.05, 0.05, N)      # lean from upright, rad
speed = np.zeros(N)
falls = np.zeros(N, dtype=int)

for step in range(200):                  # 4 s with no controller: they all topple
    speed += 9.81 / length * np.sin(angle) * DT
    angle += speed * DT
    done = np.abs(angle) > 0.5
    falls += done
    angle = np.where(done, rng.uniform(-0.05, 0.05, N), angle)
    speed = np.where(done, 0.0, speed)

print("length (cm):", np.round(length * 100, 1))
print("falls in 4 s:", falls)
print("samples collected:", N * 200)
