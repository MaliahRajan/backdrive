TIMEOUT_S = 0.5


def timed_out(now_s, last_reading_s):
    return now_s - last_reading_s > TIMEOUT_S


# Pretend times, in seconds. None means that no reading arrived at that moment.
inputs = [(0.0, 90), (0.2, 86), (0.4, 82), (0.6, None),
          (0.8, None), (1.0, None), (1.2, 70)]

state = "DRIVING"
last_reading_s = 0.0
for now_s, reading_cm in inputs:
    if reading_cm is not None:
        last_reading_s = now_s
    if state == "DRIVING" and timed_out(now_s, last_reading_s):
        state = "FAULT"
    motor_on = state == "DRIVING"
    print(f"t={now_s:.1f} reading={reading_cm} state={state} motor_on={motor_on}")
