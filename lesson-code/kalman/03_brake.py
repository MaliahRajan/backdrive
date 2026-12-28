import numpy as np

dt = 0.5
F = np.array([[1.0, dt], [0.0, 1.0]])
H = np.array([[1.0, 0.0]])


def run(accel_sd, seed):
    """20 s: cruise at 10 cm/s, stop dead at 10 s. Returns speed errors before and after."""
    rng = np.random.default_rng(seed)
    Q = accel_sd**2 * np.array([[dt**4 / 4, dt**3 / 2], [dt**3 / 2, dt**2]])
    x, P = np.array([0.0, 0.0]), np.diag([16.0, 100.0])
    truth, last_z = 0.0, 0.0
    errors, raw = [], []
    for i in range(1, 41):
        speed = 10.0 if i <= 20 else 0.0
        truth += speed * dt
        z = truth + rng.normal(0, 4.0)
        x, P = F @ x, F @ P @ F.T + Q
        K = P @ H.T / (H @ P @ H.T + 16.0)
        x = x + K[:, 0] * (z - x[0])
        P = (np.eye(2) - K @ H) @ P
        errors.append(x[1] - speed)
        raw.append((z - last_z) / dt - speed)
        last_z = z
    errors, raw = np.array(errors), np.array(raw)
    rms = lambda e: np.sqrt(np.mean(e**2))
    return rms(errors[9:20]), rms(errors[20:30]), rms(raw[9:20])


print("accel sd   cruising   first 5 s after the stop")
for accel_sd in [0.5, 2.0, 8.0, 32.0]:
    results = np.array([run(accel_sd, seed) for seed in range(200)])
    cruise, after, raw = results.mean(axis=0)
    print(f"{accel_sd:8.1f}   {cruise:8.2f}   {after:8.2f}")
print(f"speed from two readings, cruising: {raw:.2f}")
