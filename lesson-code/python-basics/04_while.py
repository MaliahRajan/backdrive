# Drive until the gap is 30 cm.
gap_cm = 100
speed_cm_s = 20
dt_s = 0.5
time_s = 0.0

while gap_cm > 30:
    gap_cm = gap_cm - speed_cm_s * dt_s
    time_s = time_s + dt_s
    print(f"t = {time_s:.1f} s   gap = {gap_cm:.0f} cm")

print("motors off")
