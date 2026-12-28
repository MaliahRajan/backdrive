import numpy as np

# A second run, in which the sensor froze. The robot was still being told to move.
reading_cm = np.array([100, 98, 96, 94, 92, 90, 88, 86, 86, 86, 86, 86, 86, 86])
speed_cm_s = np.full(reading_cm.shape, 20)

change_cm = np.diff(reading_cm)
print("change from one reading to the next:", change_cm)

same = 0
for step in range(1, len(reading_cm)):
    if reading_cm[step] == reading_cm[step - 1] and speed_cm_s[step] > 0:
        same = same + 1
    else:
        same = 0
    if same == 5:
        print("stuck sensor suspected at step", step)
