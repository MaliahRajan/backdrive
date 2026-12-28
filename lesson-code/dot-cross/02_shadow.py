"""Split the elbow-to-cup arrow into a part along the lower link and a part across it."""
import numpy as np

elbow = np.array([0.173, 0.100])
cup = np.array([0.093, 0.310])
link2 = np.array([0.000, 0.150])

to_cup = cup - elbow
u = link2 / np.linalg.norm(link2)     # unit vector along the link
along = np.dot(to_cup, u)             # a plain number: how far along
along_part = along * u                # the same thing as an arrow
across_part = to_cup - along_part     # what is left over

print(f"along the link   {along:.3f} m")
print(f"along part       ({along_part[0]:+.3f}, {along_part[1]:+.3f})")
print(f"across part      ({across_part[0]:+.3f}, {across_part[1]:+.3f})")
print(f"their dot        {abs(np.dot(along_part, across_part)):.3f}")
