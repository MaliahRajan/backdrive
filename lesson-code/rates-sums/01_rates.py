# Position of a robot that is speeding up, read once a second.
times_s = [0, 1, 2, 3, 4]
positions_cm = [0, 5, 20, 45, 80]

for i in range(1, len(times_s)):
    change_cm = positions_cm[i] - positions_cm[i - 1]
    change_s = times_s[i] - times_s[i - 1]
    rate = change_cm / change_s
    print(f"{times_s[i - 1]} s to {times_s[i]} s: {change_cm} cm in {change_s} s = {rate} cm/s")
