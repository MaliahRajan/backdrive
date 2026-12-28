import numpy as np

dt = 0.5
accel_sd = 4.0                  # cm/s^2: how much the speed may change unplanned
F = np.array([[1.0, dt], [0.0, 1.0]])
Q = accel_sd**2 * np.array([[dt**4 / 4, dt**3 / 2], [dt**3 / 2, dt**2]])
H = np.array([[1.0, 0.0]])      # the sensor sees position only
R = np.array([[16.0]])
READINGS = [6.1, 8.7, 17.2, 18.9, 26.4, 28.8, 36.5, 39.6]

x = np.array([0.0, 0.0])        # we do not know the speed, so start at 0
P = np.array([[16.0, 0.0], [0.0, 100.0]])
print("step  reading   K pos   K speed   position   speed")
for step, z in enumerate(READINGS, start=1):
    x = F @ x                                    # 1 predict the state
    P = F @ P @ F.T + Q                          # 2 predict its doubt
    S = H @ P @ H.T + R                          # doubt of the surprise
    K = P @ H.T @ np.linalg.inv(S)               # 3 gain
    x = x + K @ (np.array([z]) - H @ x)          # 4 correct the state
    P = (np.eye(2) - K @ H) @ P                  # 5 shrink the doubt
    print(f"{step:4d}  {z:7.1f}  {K[0, 0]:6.3f}  {K[1, 0]:8.3f}  {x[0]:9.2f}  {x[1]:6.2f}")
