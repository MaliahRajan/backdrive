from importlib import import_module

noise = import_module("03_noise")
measures = import_module("01_damping").measures
INERTIA, FRICTION, DT = 0.02, 0.05, 0.0005
KP, KD, PERIOD = 2.0, 0.35, 0.001


def step_response(tau, seconds=3.0, target=0.5):
    """Derivative on measurement with a low-pass filter. No sensor noise, to isolate the delay."""
    angle, speed, torque, filtered, last = 0.0, 0.0, 0.0, 0.0, 0.0
    alpha = PERIOD / (tau + PERIOD)
    every = round(PERIOD / DT)
    trace = []
    for step in range(int(seconds / DT)):
        if step % every == 0:
            filtered += alpha * ((angle - last) / PERIOD - filtered)
            last = angle
            torque = KP * (target - angle) - KD * filtered
        speed += (torque - FRICTION * speed) / INERTIA * DT
        angle += speed * DT
        trace.append(((step + 1) * DT, angle))
    return trace


if __name__ == "__main__":
    readings = noise.readings(PERIOD, seconds=20.0)
    for tau in [0.0, 0.005, 0.02, 0.1, 0.2, 0.4]:
        jitter = noise.rms(noise.d_torque(readings, PERIOD, tau))
        over, settled = measures(step_response(tau))
        print(f"filter {tau * 1000:3.0f} ms: jitter {jitter:.3f} N·m rms, overshoot {over:2.0f}%, settled after {settled:.2f} s")
