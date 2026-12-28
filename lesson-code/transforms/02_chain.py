"""Chain the two links of the arm, then swap the order to see it matter."""
import numpy as np


def turn(deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]])


def shift(x, y):
    return np.array([[1.0, 0.0, x], [0.0, 1.0, y], [0.0, 0.0, 1.0]])


np.set_printoptions(precision=3, suppress=True)
T_table_elbow = turn(30) @ shift(0.20, 0.0)    # shoulder turns, then along link 1
T_elbow_hand = turn(60) @ shift(0.15, 0.0)     # elbow turns, then along link 2
T_table_hand = T_table_elbow @ T_elbow_hand
print(T_table_hand)

origin = np.array([0.0, 0.0, 1.0])
right = turn(30) @ shift(0.20, 0.0) @ origin
wrong = shift(0.20, 0.0) @ turn(30) @ origin
print("turn then along:", right[:2])
print("along then turn:", wrong[:2])
