ALPHA = 0.98     # share taken from the gyro side
DT = 0.01        # seconds between readings
RATE = 50.0      # gyro reading, degrees per second (nose rising)
ACC = [0.9, 0.4, 2.1, 1.2, 3.0]   # accelerometer angles, degrees (made up)

angle = 0.0
print("step  gyro side  accel  blended")
for step, acc in enumerate(ACC, start=1):
    gyro_side = angle + RATE * DT
    angle = ALPHA * gyro_side + (1 - ALPHA) * acc
    print(f"{step:4d}  {gyro_side:9.3f}  {acc:5.1f}  {angle:7.3f}")
