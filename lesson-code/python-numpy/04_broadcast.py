import numpy as np

table_cm = np.array([[80, 95, 90],
                     [70, 85, 88]])
offset_cm = np.array([2, -1, 0])     # how much each sensor over-reads

print(table_cm - offset_cm)          # the offsets are used on every row

try:
    table_cm - np.array([2, -1])
except ValueError:
    print("shapes (2, 3) and (2,) do not fit")
