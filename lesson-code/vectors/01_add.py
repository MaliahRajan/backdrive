"""Two link arrows added tip to tail give the hand. Lengths in metres."""
import numpy as np

link1 = np.array([0.173, 0.100])      # shoulder to elbow
link2 = np.array([0.000, 0.150])      # elbow to hand
hand = link1 + link2
cup = np.array([0.093, 0.310])

print(f"hand           ({hand[0]:.3f}, {hand[1]:.3f})")
d = cup - hand
print(f"hand to cup    ({d[0]:+.3f}, {d[1]:+.3f})")
half = hand + 0.5 * d
print(f"halfway there  ({half[0]:.3f}, {half[1]:.3f})")
wrong = hand + (hand - cup)
print(f"wrong order    ({wrong[0]:.3f}, {wrong[1]:.3f})")
