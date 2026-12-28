# Adding up a gyro that is slightly wrong. The robot never actually turns.
import random

random.seed(3)
BIAS = 0.5      # deg/s: what this made-up gyro reads when still
NOISE = 0.3     # deg/s: standard deviation of each reading
DT = 0.01       # s between readings

still = [BIAS + random.gauss(0, NOISE) for _ in range(500)]   # 5 s sitting still
measured_bias = sum(still) / len(still)
print(f"bias measured while still: {measured_bias:.3f} deg/s\n")

print(" time    added up raw    bias taken off")
raw = corrected = 0.0
for step in range(1, 6001):
    reading = BIAS + random.gauss(0, NOISE)
    raw += reading * DT
    corrected += (reading - measured_bias) * DT
    if step in (100, 1000, 3000, 6000):
        print(f"{step * DT:4.0f} s   {raw:8.2f} deg   {corrected:10.2f} deg")
