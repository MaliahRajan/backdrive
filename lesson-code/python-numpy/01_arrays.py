import numpy as np

readings_cm = np.array([100, 90, 80, 70])
print(readings_cm)
print("shape:", readings_cm.shape)
print("kind of number:", readings_cm.dtype.kind)   # i means whole numbers

readings_m = readings_cm / 100       # every item is divided
print(readings_m, readings_m.dtype)
print(readings_cm - 30)

pair = [1, 2]
print("list  * 2:", pair * 2)
print("array * 2:", np.array(pair) * 2)

whole = np.array([10, 20, 30])
whole[0] = 7.9                       # the array holds whole numbers only
print("after storing 7.9:", whole)
