# How long until the robot reaches 30 cm?
start_cm = 100
stop_cm = 30
speed_cm_s = 20

time_s = (start_cm - stop_cm) / speed_cm_s
print(f"drive for {time_s} seconds")

print(f"7 / 2  gives {7 / 2}")     # divide
print(f"7 // 2 gives {7 // 2}")    # divide, keep the whole part
print(f"7 % 2  gives {7 % 2}")     # the remainder
print(f"2 ** 3 gives {2 ** 3}")    # 2 to the power 3

total = 0.1 + 0.2
print(f"0.1 + 0.2 gives {total}")
print(f"to two places: {total:.2f}")
print(f"is it exactly 0.3? {total == 0.3}")
