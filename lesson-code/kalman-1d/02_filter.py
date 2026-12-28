MOVE = -5.0    # cm the robot should travel each step (towards the wall)
Q = 1.0        # variance added by one step of driving, cm^2
R = 16.0       # variance of one sensor reading, cm^2
READINGS = [96.2, 88.1, 86.5, 79.0, 76.4, 69.2]

x, p = 100.0, 25.0     # first guess and its variance
print("step  predicted   var    reading      K    estimate   var")
for step, z in enumerate(READINGS, start=1):
    # predict
    x = x + MOVE
    p = p + Q
    x_pred, p_pred = x, p
    # update
    k = p / (p + R)
    x = x + k * (z - x)
    p = (1 - k) * p
    print(f"{step:4d}  {x_pred:9.2f}  {p_pred:5.2f}  {z:7.1f}  {k:6.3f}  {x:9.2f}  {p:5.2f}")
