import numpy as np

dt = 0.5
F = np.array([[1.0, dt],
              [0.0, 1.0]])      # position += speed * dt, speed stays
P = np.array([[16.0, 0.0],
              [0.0, 25.0]])     # doubts: 4 cm in position, 5 cm/s in speed

x = np.array([0.0, 10.0])       # position 0 cm, speed 10 cm/s
for step in range(1, 4):
    x = F @ x
    P = F @ P @ F.T             # no extra noise yet
    print(f"after step {step}: x = {x}")
    print(P)
