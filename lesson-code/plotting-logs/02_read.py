import numpy as np

# drive.csv is made by 01_record.py, so run that first.
data = np.loadtxt("drive.csv", delimiter=",", skiprows=1)
print("shape:", data.shape)

t_s = data[:, 0]
reading_cm = data[:, 1]
speed_cm_s = data[:, 2]

print("dropouts at t =", t_s[reading_cm == 0])
good = reading_cm[reading_cm > 0]
print("closest believable reading:", good.min())
print("first time stopped:", t_s[speed_cm_s == 0][0])
