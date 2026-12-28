# Add up speed x time to get the distance back. The speed is 10 t cm/s.
def speed_cm_s(t_s):
    return 10 * t_s

for dt_s in [1, 0.5, 0.1, 0.01]:
    steps = round(4 / dt_s)
    left = 0.0    # use the speed at the start of each step
    right = 0.0   # use the speed at the end of each step
    for i in range(steps):
        left += speed_cm_s(i * dt_s) * dt_s
        right += speed_cm_s((i + 1) * dt_s) * dt_s
    print(f"dt = {dt_s:<4} s   start {left:.2f} cm   end {right:.2f} cm")
print("true distance 80 cm")
