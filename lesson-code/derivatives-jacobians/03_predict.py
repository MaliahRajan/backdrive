"""How good is J times a step, and what happens when the arm is straight?"""
import numpy as np
from _arm import hand, jacobian

q = np.radians([30, 60])
for deg in [1, 5, 20, 45]:
    step = np.radians([deg, deg])
    guess = hand(q) + jacobian(q) @ step
    miss = np.linalg.norm(guess - hand(q + step))
    print(f"both joints +{deg:2d} deg: guess is {1000 * miss:6.1f} mm out")

straight = np.radians([30, 0])
J = jacobian(straight)
along = np.array([np.cos(straight[0]), np.sin(straight[0])])
print(f"straight arm, speed along the arm from joint 1: {abs(along @ J[:, 0]):.6f}")
print(f"straight arm, speed along the arm from joint 2: {abs(along @ J[:, 1]):.6f}")
