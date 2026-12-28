readings_cm = [100, 90, 80, 70]

print("first:", readings_cm[0])
print("last: ", readings_cm[-1])
print("how many:", len(readings_cm))

readings_cm.append(60)          # add one to the end
print(readings_cm)

closest_cm = readings_cm[0]
for reading_cm in readings_cm:  # visit each value in turn
    if reading_cm < closest_cm:
        closest_cm = reading_cm
print("closest:", closest_cm)
