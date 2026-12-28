import numpy as np

# 4 moments in time (rows), 3 distance sensors (columns), in cm
table_cm = np.array([[80, 95, 90],
                     [70, 85, 88],
                     [60, 75, 86],
                     [50, 65, 84]])

print("shape:", table_cm.shape)
print("row 1:        ", table_cm[1])
print("column 2:     ", table_cm[:, 2])
print("closest of all:     ", table_cm.min())
print("closest per sensor: ", table_cm.min(axis=0))
print("closest per moment: ", table_cm.min(axis=1))
print("mean per sensor:    ", table_cm.mean(axis=0))
