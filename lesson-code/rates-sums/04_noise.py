# The same calculations when the data is imperfect.
import math

def reading_cm(t_s):
    return math.floor(5 * t_s * t_s + 0.5)    # the sensor gives whole cm

print("speed at 2 s from whole-cm readings (true value 20)")
for h_s in [2, 1, 0.5, 0.1, 0.01]:
    rate = (reading_cm(2 + h_s) - reading_cm(2)) / h_s
    print(f"  h = {h_s:<4} s   {rate:.1f} cm/s")

print("distance when the speed sensor reads 0.5 cm/s high")
for total_s in [4, 60, 600]:
    extra_cm = 0.0
    for i in range(total_s * 10):             # ten steps each second
        extra_cm += 0.5 * 0.1
    print(f"  after {total_s:>3} s the sum is {extra_cm:.0f} cm too big")
