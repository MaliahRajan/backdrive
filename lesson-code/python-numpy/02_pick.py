import numpy as np

readings_cm = np.array([92, 81, 67, 55, 0, 34, 28, 26])

print("first:", readings_cm[0], " last:", readings_cm[-1])
print("items 1 to 3:", readings_cm[1:4])
print("last three:  ", readings_cm[-3:])

valid = readings_cm > 0              # one True or False per item
print(valid)
print("kept:", readings_cm[valid])

recent = readings_cm[5:]             # a slice is a view, not a copy
recent[0] = 999
print("original now:", readings_cm)
