"""The same answer, written out link by link so the names can be checked."""
import numpy as np
from _tree import TREE

T_table_upper = TREE["upper"][1]
T_upper_fore = TREE["fore"][1]
T_table_camera = TREE["camera"][1]
T_camera_cup = TREE["cup"][1]

inv = np.linalg.inv
T_fore_cup = inv(T_upper_fore) @ inv(T_table_upper) @ T_table_camera @ T_camera_cup
x, y = T_fore_cup[:2, 2]
print(f"names join up:     ({x:.3f}, {y:.3f})")

mixed = inv(T_table_upper) @ inv(T_upper_fore) @ T_table_camera @ T_camera_cup
x, y = mixed[:2, 2]
print(f"two steps swapped: ({x:.3f}, {y:.3f})")
