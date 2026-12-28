"""Walk the hand to the cup in steps of 3 cm, using a unit vector."""
import numpy as np

hand = np.array([0.173, 0.250])
cup = np.array([0.093, 0.310])
STEP = 0.03

for i in range(1, 6):
    d = cup - hand
    distance = np.linalg.norm(d)
    if distance <= STEP:              # also avoids dividing by zero
        hand = cup.copy()
        print(f"step {i}: last {distance:.3f} m, hand on the cup")
        break
    unit = d / distance
    hand = hand + STEP * unit
    print(f"step {i}: unit ({unit[0]:+.2f}, {unit[1]:+.2f})  hand ({hand[0]:.3f}, {hand[1]:.3f})")
